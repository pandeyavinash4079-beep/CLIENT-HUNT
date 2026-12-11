const crypto = require('crypto');
const express = require('express');
const { queryAll, queryOne, run, transaction } = require('../db/database');
const { requireAuth, getCartOwnerKey } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const { validateShippingOrderInput } = require('../utils/validators');
const { buildCartSnapshot, setCartPromo } = require('../services/cart.service');

const router = express.Router();

router.use(requireAuth);

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `MDV-${y}${m}${d}-${rand}`;
}

function attachOrderItems(orders) {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(',');
  const items = queryAll(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`,
    orderIds
  );

  const grouped = new Map();
  for (const item of items) {
    if (!grouped.has(item.order_id)) grouped.set(item.order_id, []);
    grouped.get(item.order_id).push(item);
  }

  return orders.map((order) => ({
    ...order,
    items: grouped.get(order.id) || [],
  }));
}

router.post('/', (req, res, next) => {
  try {
    const { isValid, errors, data } = validateShippingOrderInput(req.body);
    if (!isValid) {
      throw new AppError(400, 'Please complete all required shipping & payment fields.', errors);
    }

    const ownerKey = getCartOwnerKey(req);

    const createdOrder = transaction(() => {
      const cart = buildCartSnapshot(ownerKey);

      if (cart.items.length === 0) {
        throw new AppError(400, 'Your shopping bag is empty. Add items before checking out.');
      }

      for (const item of cart.items) {
        const latestVariant = queryOne(
          'SELECT stock FROM product_variants WHERE id = ?',
          [item.variant_id]
        );
        if (!latestVariant || latestVariant.stock < item.quantity) {
          const avail = latestVariant ? latestVariant.stock : 0;
          throw new AppError(
            409,
            avail === 0
              ? `${item.product_name} (${item.color_name}, ${item.size}) is now out of stock.`
              : `Only ${avail} unit(s) remaining for ${item.product_name} (${item.color_name}, ${item.size}). Please update your bag.`
          );
        }
      }

      const orderNumber = generateOrderNumber();
      const paymentStatus = data.payment_method === 'COD' ? 'PENDING_COD' : 'PAID';

      const orderRes = run(
        `INSERT INTO orders (
          order_number, user_id, status, payment_method, payment_status, promo_code,
          subtotal, discount_amount, shipping_fee, total_amount,
          shipping_name, shipping_email, shipping_phone,
          address_line1, address_line2, city, state, pincode
        ) VALUES (?, ?, 'CONFIRMED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderNumber,
          req.user.id,
          data.payment_method,
          paymentStatus,
          cart.applied_promo ? cart.applied_promo.code : null,
          cart.subtotal,
          cart.discount_amount,
          cart.shipping_fee,
          cart.total_amount,
          data.shipping_name,
          data.shipping_email,
          data.shipping_phone,
          data.address_line1,
          data.address_line2,
          data.city,
          data.state,
          data.pincode,
        ]
      );

      for (const item of cart.items) {
        run(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, product_name, product_slug, product_image,
            sku, size, color_name, color_hex, unit_price, quantity, line_total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderRes.lastInsertRowid,
            item.product_id,
            item.variant_id,
            item.product_name,
            item.product_slug,
            item.image_url,
            item.sku,
            item.size,
            item.color_name,
            item.color_hex,
            item.unit_price,
            item.quantity,
            item.line_total,
          ]
        );

        const decRes = run(
          'UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?',
          [item.quantity, item.variant_id, item.quantity]
        );
        if (decRes.changes === 0) {
          throw new AppError(409, `Insufficient stock for ${item.product_name}.`);
        }
      }

      if (data.save_address) {
        run(
          `UPDATE users
           SET phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, pincode = ?, updated_at = datetime('now')
           WHERE id = ?`,
          [
            data.shipping_phone,
            data.address_line1,
            data.address_line2,
            data.city,
            data.state,
            data.pincode,
            req.user.id,
          ]
        );
      }

      run('DELETE FROM cart_items WHERE owner_key = ?', [ownerKey]);
      setCartPromo(ownerKey, null);

      const savedOrder = queryOne('SELECT * FROM orders WHERE id = ?', [orderRes.lastInsertRowid]);
      return attachOrderItems([savedOrder])[0];
    });

    res.status(201).json({
      success: true,
      message: `Order ${createdOrder.order_number} confirmed!`,
      order: createdOrder,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res, next) => {
  try {
    const orders = queryAll(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY datetime(created_at) DESC, id DESC',
      [req.user.id]
    );
    res.json({
      success: true,
      orders: attachOrderItems(orders),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:orderNumber', (req, res, next) => {
  try {
    const order = queryOne(
      'SELECT * FROM orders WHERE order_number = ? AND user_id = ?',
      [req.params.orderNumber, req.user.id]
    );

    if (!order) {
      throw new AppError(404, 'Order not found.');
    }

    res.json({
      success: true,
      order: attachOrderItems([order])[0],
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
