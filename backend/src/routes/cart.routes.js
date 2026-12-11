const express = require('express');
const { queryOne, run } = require('../db/database');
const { optionalAuth, getCartOwnerKey } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const { buildCartSnapshot, setCartPromo } = require('../services/cart.service');

const router = express.Router();

router.use(optionalAuth);

router.get('/', (req, res, next) => {
  try {
    const ownerKey = getCartOwnerKey(req);
    const cart = buildCartSnapshot(ownerKey);
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
});

router.post('/items', (req, res, next) => {
  try {
    const productId = Number(req.body?.productId);
    const variantId = Number(req.body?.variantId);
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(variantId) || variantId <= 0) {
      throw new AppError(400, 'Please select a valid product and size/colour variant.');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new AppError(400, 'Quantity must be a whole number between 1 and 20.');
    }

    const variant = queryOne(
      `SELECT pv.*, p.name AS product_name
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       WHERE pv.id = ? AND pv.product_id = ?`,
      [variantId, productId]
    );

    if (!variant) {
      throw new AppError(404, 'Selected product variant does not exist.');
    }

    if (variant.stock <= 0) {
      throw new AppError(
        409,
        `${variant.product_name} (${variant.color_name}, ${variant.size}) is currently out of stock.`
      );
    }

    const ownerKey = getCartOwnerKey(req);
    const existing = queryOne(
      'SELECT id, quantity FROM cart_items WHERE owner_key = ? AND variant_id = ?',
      [ownerKey, variantId]
    );

    const existingQty = existing ? existing.quantity : 0;
    const desiredQty = existingQty + quantity;

    if (desiredQty > variant.stock) {
      const remaining = Math.max(0, variant.stock - existingQty);
      throw new AppError(
        409,
        remaining > 0
          ? `Only ${variant.stock} unit(s) available for ${variant.product_name} (${variant.color_name}, ${variant.size}). You already have ${existingQty} in your bag.`
          : `Maximum available stock (${variant.stock}) for ${variant.product_name} (${variant.color_name}, ${variant.size}) is already in your bag.`
      );
    }

    if (existing) {
      run("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?", [
        desiredQty,
        existing.id,
      ]);
    } else {
      run(
        'INSERT INTO cart_items (owner_key, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
        [ownerKey, productId, variantId, quantity]
      );
    }

    const cart = buildCartSnapshot(ownerKey);
    res.status(201).json({
      success: true,
      message: `Added ${variant.product_name} (${variant.color_name} · ${variant.size}) to your bag.`,
      cart,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/items/:itemId', (req, res, next) => {
  try {
    const itemId = Number(req.params.itemId);
    const quantity = Number(req.body?.quantity);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError(400, 'Invalid cart item reference.');
    }
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
      throw new AppError(400, 'Quantity must be between 0 and 20.');
    }

    const ownerKey = getCartOwnerKey(req);
    const cartRow = queryOne(
      `SELECT ci.id, ci.variant_id, p.name AS product_name, pv.color_name, pv.size, pv.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN product_variants pv ON pv.id = ci.variant_id
       WHERE ci.id = ? AND ci.owner_key = ?`,
      [itemId, ownerKey]
    );

    if (!cartRow) {
      throw new AppError(404, 'Cart item not found.');
    }

    if (quantity === 0) {
      run('DELETE FROM cart_items WHERE id = ? AND owner_key = ?', [itemId, ownerKey]);
      const cart = buildCartSnapshot(ownerKey);
      return res.json({ success: true, message: 'Item removed from bag.', cart });
    }

    if (quantity > cartRow.stock) {
      throw new AppError(
        409,
        cartRow.stock <= 0
          ? `${cartRow.product_name} (${cartRow.color_name}, ${cartRow.size}) is now out of stock.`
          : `Only ${cartRow.stock} unit(s) available for ${cartRow.product_name} (${cartRow.color_name}, ${cartRow.size}).`
      );
    }

    run("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ? AND owner_key = ?", [
      quantity,
      itemId,
      ownerKey,
    ]);

    const cart = buildCartSnapshot(ownerKey);
    return res.json({ success: true, message: 'Cart updated.', cart });
  } catch (err) {
    return next(err);
  }
});

router.delete('/items/:itemId', (req, res, next) => {
  try {
    const itemId = Number(req.params.itemId);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError(400, 'Invalid cart item reference.');
    }

    const ownerKey = getCartOwnerKey(req);
    const deleted = run('DELETE FROM cart_items WHERE id = ? AND owner_key = ?', [itemId, ownerKey]);
    if (deleted.changes === 0) {
      throw new AppError(404, 'Cart item not found.');
    }

    const cart = buildCartSnapshot(ownerKey);
    res.json({ success: true, message: 'Item removed from bag.', cart });
  } catch (err) {
    next(err);
  }
});

router.delete('/', (req, res, next) => {
  try {
    const ownerKey = getCartOwnerKey(req);
    run('DELETE FROM cart_items WHERE owner_key = ?', [ownerKey]);
    setCartPromo(ownerKey, null);
    const cart = buildCartSnapshot(ownerKey);
    res.json({ success: true, message: 'Shopping bag cleared.', cart });
  } catch (err) {
    next(err);
  }
});

router.post('/promo', (req, res, next) => {
  try {
    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    if (!rawCode) {
      throw new AppError(400, 'Please enter a promo code.');
    }

    const promo = queryOne('SELECT * FROM promo_codes WHERE code = ? AND is_active = 1', [rawCode]);
    if (!promo) {
      throw new AppError(400, `Promo code "${rawCode}" is invalid or expired. Try MODAVE20.`);
    }

    const ownerKey = getCartOwnerKey(req);
    const currentCart = buildCartSnapshot(ownerKey);
    if (currentCart.items.length === 0) {
      throw new AppError(400, 'Add items to your bag before applying a promo code.');
    }
    if (currentCart.subtotal < promo.min_order_amount) {
      throw new AppError(
        400,
        `${promo.code} requires a minimum subtotal of ₹${promo.min_order_amount.toLocaleString('en-IN')}.`
      );
    }

    setCartPromo(ownerKey, promo.code);
    const updatedCart = buildCartSnapshot(ownerKey);
    res.json({
      success: true,
      message: `Promo code ${promo.code} applied — ${promo.description}`,
      cart: updatedCart,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/promo', (req, res, next) => {
  try {
    const ownerKey = getCartOwnerKey(req);
    setCartPromo(ownerKey, null);
    const cart = buildCartSnapshot(ownerKey);
    res.json({ success: true, message: 'Promo code removed.', cart });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
