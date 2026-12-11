const crypto = require('crypto');
const express = require('express');
const { queryAll, queryOne, run, transaction } = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function attachVariantSummary(products) {
  if (products.length === 0) return [];
  const allVariants = queryAll(
    'SELECT id, product_id, sku, size, color_name, color_hex, stock FROM product_variants ORDER BY id ASC'
  );
  const byProduct = new Map();
  for (const v of allVariants) {
    if (!byProduct.has(v.product_id)) byProduct.set(v.product_id, []);
    byProduct.get(v.product_id).push(v);
  }

  return products.map((product) => {
    const variants = byProduct.get(product.id) || [];
    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
    const availability =
      totalStock <= 0 ? 'out_of_stock' : totalStock <= 6 ? 'low_stock' : 'in_stock';

    const colorMap = new Map();
    const sizeSet = new Set();
    for (const v of variants) {
      sizeSet.add(v.size);
      const existingColor = colorMap.get(v.color_name);
      if (!existingColor) {
        colorMap.set(v.color_name, {
          color_name: v.color_name,
          color_hex: v.color_hex,
          has_stock: v.stock > 0,
        });
      } else if (v.stock > 0) {
        existingColor.has_stock = true;
      }
    }

    return {
      ...product,
      total_stock: totalStock,
      availability,
      colors: Array.from(colorMap.values()),
      sizes: Array.from(sizeSet),
      variants,
      variant_count: variants.length,
    };
  });
}

// Dynamic Category Directory derived directly from database products
router.get('/categories', (req, res, next) => {
  try {
    const rows = queryAll(
      `SELECT
         p.category AS name,
         COUNT(DISTINCT p.id) AS product_count,
         COALESCE(SUM(pv.stock), 0) AS total_stock,
         (
           SELECT p2.image_url FROM products p2
           WHERE p2.category = p.category
           ORDER BY p2.is_featured DESC, p2.id ASC
           LIMIT 1
         ) AS preview_image,
         (
           SELECT p2.badge FROM products p2
           WHERE p2.category = p.category AND p2.badge != ''
           ORDER BY p2.is_featured DESC, p2.id ASC
           LIMIT 1
         ) AS highlight_badge
       FROM products p
       LEFT JOIN product_variants pv ON pv.product_id = p.id
       GROUP BY p.category
       ORDER BY MIN(p.id) ASC`
    );

    res.json({ success: true, categories: rows });
  } catch (err) {
    next(err);
  }
});

// Dynamic Catalogue Query + Filter Metadata
router.get('/', (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const size = typeof req.query.size === 'string' ? req.query.size.trim() : '';
    const color = typeof req.query.color === 'string' ? req.query.color.trim() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
    const featured = req.query.featured === 'true';
    const inStockOnly = req.query.inStock === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

    const conditions = [];
    const params = [];

    if (category && category !== 'All') {
      conditions.push('LOWER(p.category) = LOWER(?)');
      params.push(category);
    }

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        '(p.name LIKE ? OR p.short_description LIKE ? OR p.description LIKE ? OR p.category LIKE ? OR p.subcategory LIKE ? OR p.fabric LIKE ?)'
      );
      params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    }

    if (featured) {
      conditions.push('p.is_featured = 1');
    }
    if (Number.isFinite(minPrice) && minPrice >= 0) {
      conditions.push('p.price >= ?');
      params.push(minPrice);
    }
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      conditions.push('p.price <= ?');
      params.push(maxPrice);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    let orderBy = 'ORDER BY p.is_featured DESC, p.id ASC';
    if (sort === 'price_asc') orderBy = 'ORDER BY p.price ASC, p.id ASC';
    else if (sort === 'price_desc') orderBy = 'ORDER BY p.price DESC, p.id ASC';
    else if (sort === 'discount_desc')
      orderBy =
        'ORDER BY CASE WHEN p.compare_at_price > p.price THEN ((p.compare_at_price - p.price) * 1.0 / p.compare_at_price) ELSE 0 END DESC, p.id ASC';
    else if (sort === 'newest') orderBy = 'ORDER BY p.id DESC';

    const rows = queryAll(`SELECT p.* FROM products p ${whereClause} ${orderBy}`, params);
    let enriched = attachVariantSummary(rows);

    if (inStockOnly) {
      enriched = enriched.filter((p) => p.total_stock > 0);
    }
    if (size && size !== 'All') {
      enriched = enriched.filter((p) =>
        p.variants.some((v) => v.size.toLowerCase() === size.toLowerCase() && v.stock > 0)
      );
    }
    if (color && color !== 'All') {
      enriched = enriched.filter((p) =>
        p.variants.some(
          (v) => v.color_name.toLowerCase() === color.toLowerCase() && v.stock > 0
        )
      );
    }

    // Dynamic facet options computed from full catalog
    const allSizes = queryAll('SELECT DISTINCT size FROM product_variants ORDER BY size ASC').map(
      (r) => r.size
    );
    const priceStats = queryOne(
      'SELECT COALESCE(MIN(price), 0) AS min_price, COALESCE(MAX(price), 5000) AS max_price FROM products'
    );

    res.json({
      success: true,
      count: enriched.length,
      products: enriched,
      filters: {
        sizes: allSizes,
        price_range: priceStats,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Single Product Details + Variants
router.get('/:idOrSlug', (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const isNumeric = /^\d+$/.test(param);
    const product = queryOne(
      isNumeric ? 'SELECT * FROM products WHERE id = ?' : 'SELECT * FROM products WHERE slug = ?',
      [isNumeric ? Number(param) : param]
    );

    if (!product) {
      throw new AppError(404, 'Product not found.');
    }

    const variants = queryAll(
      'SELECT id, product_id, sku, size, color_name, color_hex, stock FROM product_variants WHERE product_id = ? ORDER BY id ASC',
      [product.id]
    );

    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
    const availability =
      totalStock <= 0 ? 'out_of_stock' : totalStock <= 6 ? 'low_stock' : 'in_stock';

    const relatedRows = queryAll(
      'SELECT * FROM products WHERE category = ? AND id != ? ORDER BY is_featured DESC, id ASC LIMIT 4',
      [product.category, product.id]
    );

    res.json({
      success: true,
      product: {
        ...product,
        total_stock: totalStock,
        availability,
        variants,
      },
      related: attachVariantSummary(relatedRows),
    });
  } catch (err) {
    next(err);
  }
});

// Dynamic Catalog CRUD: Create new product + variants
router.post('/', requireAuth, (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const subcategory =
      typeof req.body?.subcategory === 'string' ? req.body.subcategory.trim() : '';
    const badge = typeof req.body?.badge === 'string' ? req.body.badge.trim().toUpperCase() : 'NEW IN';
    const price = Number(req.body?.price);
    const compareAtRaw = req.body?.compare_at_price;
    const compareAtPrice =
      compareAtRaw !== undefined && compareAtRaw !== null && compareAtRaw !== ''
        ? Number(compareAtRaw)
        : null;
    const shortDescription =
      typeof req.body?.short_description === 'string' ? req.body.short_description.trim() : '';
    const description =
      typeof req.body?.description === 'string' && req.body.description.trim()
        ? req.body.description.trim()
        : shortDescription;
    const fabric =
      typeof req.body?.fabric === 'string' && req.body.fabric.trim()
        ? req.body.fabric.trim()
        : '100% Cotton Blend';
    const care =
      typeof req.body?.care === 'string' && req.body.care.trim()
        ? req.body.care.trim()
        : 'Cold machine wash inside out.';
    const fit =
      typeof req.body?.fit === 'string' && req.body.fit.trim()
        ? req.body.fit.trim()
        : 'Relaxed Fit';
    const imageUrl =
      typeof req.body?.image_url === 'string' ? req.body.image_url.trim() : '';
    const isFeatured = req.body?.is_featured ? 1 : 0;
    const variantsInput = Array.isArray(req.body?.variants) ? req.body.variants : [];

    const errors = {};
    if (!name || name.length < 2) errors.name = 'Product name is required (min 2 chars).';
    if (!category || category.length < 2) errors.category = 'Category is required.';
    if (!Number.isInteger(price) || price <= 0) errors.price = 'Price must be a positive integer.';
    if (compareAtPrice !== null && (!Number.isInteger(compareAtPrice) || compareAtPrice < price)) {
      errors.compare_at_price = 'Compare-at MRP must be greater than or equal to price.';
    }
    if (!shortDescription) errors.short_description = 'Short description is required.';
    if (!imageUrl || (!imageUrl.startsWith('/') && !imageUrl.startsWith('http'))) {
      errors.image_url = 'Provide a valid local path (/images/...) or https:// image URL.';
    }
    if (variantsInput.length === 0) {
      errors.variants = 'Add at least one size/colour variant.';
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(400, 'Please correct the product fields.', errors);
    }

    const baseSlug = slugify(name) || `item-${Date.now()}`;
    const existingSlug = queryOne('SELECT id FROM products WHERE slug = ?', [baseSlug]);
    const finalSlug = existingSlug
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const created = transaction(() => {
      const pRes = run(
        `INSERT INTO products
          (slug, name, category, subcategory, badge, price, compare_at_price, short_description, description, fabric, care, fit, image_url, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          finalSlug,
          name,
          category,
          subcategory,
          badge,
          price,
          compareAtPrice,
          shortDescription,
          description,
          fabric,
          care,
          fit,
          imageUrl,
          isFeatured,
        ]
      );

      for (const v of variantsInput) {
        const vSize = typeof v.size === 'string' ? v.size.trim() : '';
        const vColorName = typeof v.color_name === 'string' ? v.color_name.trim() : '';
        const vColorHex =
          typeof v.color_hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v.color_hex.trim())
            ? v.color_hex.trim()
            : '#111111';
        const vStock = Number(v.stock);

        if (!vSize || !vColorName || !Number.isInteger(vStock) || vStock < 0) {
          throw new AppError(400, 'Each variant requires size, colour name, and stock >= 0.');
        }

        const sku =
          typeof v.sku === 'string' && v.sku.trim()
            ? v.sku.trim().toUpperCase()
            : `MDV-${pRes.lastInsertRowid}-${slugify(vColorName).slice(0, 3).toUpperCase()}-${slugify(vSize).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

        run(
          'INSERT INTO product_variants (product_id, sku, size, color_name, color_hex, stock) VALUES (?, ?, ?, ?, ?, ?)',
          [pRes.lastInsertRowid, sku, vSize, vColorName, vColorHex, vStock]
        );
      }

      const row = queryOne('SELECT * FROM products WHERE id = ?', [pRes.lastInsertRowid]);
      return attachVariantSummary([row])[0];
    });

    res.status(201).json({
      success: true,
      message: `Added "${created.name}" to ${created.category}.`,
      product: created,
    });
  } catch (err) {
    next(err);
  }
});

// Dynamic Product Update (price, title, category, badge, featured, image)
router.patch('/:id', requireAuth, (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new AppError(400, 'Invalid product ID.');
    }

    const existing = queryOne('SELECT * FROM products WHERE id = ?', [productId]);
    if (!existing) {
      throw new AppError(404, 'Product not found.');
    }

    const name =
      typeof req.body?.name === 'string' && req.body.name.trim()
        ? req.body.name.trim()
        : existing.name;
    const category =
      typeof req.body?.category === 'string' && req.body.category.trim()
        ? req.body.category.trim()
        : existing.category;
    const price = req.body?.price !== undefined ? Number(req.body.price) : existing.price;
    const compareAtPrice =
      req.body?.compare_at_price !== undefined
        ? req.body.compare_at_price === null || req.body.compare_at_price === ''
          ? null
          : Number(req.body.compare_at_price)
        : existing.compare_at_price;
    const badge =
      typeof req.body?.badge === 'string' ? req.body.badge.trim().toUpperCase() : existing.badge;
    const isFeatured =
      req.body?.is_featured !== undefined ? (req.body.is_featured ? 1 : 0) : existing.is_featured;
    const imageUrl =
      typeof req.body?.image_url === 'string' && req.body.image_url.trim()
        ? req.body.image_url.trim()
        : existing.image_url;

    if (!Number.isInteger(price) || price <= 0) {
      throw new AppError(400, 'Price must be a positive integer.');
    }

    run(
      `UPDATE products
       SET name = ?, category = ?, price = ?, compare_at_price = ?, badge = ?, is_featured = ?, image_url = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [name, category, price, compareAtPrice, badge, isFeatured, imageUrl, productId]
    );

    const updated = queryOne('SELECT * FROM products WHERE id = ?', [productId]);
    res.json({
      success: true,
      message: `Updated "${updated.name}".`,
      product: attachVariantSummary([updated])[0],
    });
  } catch (err) {
    next(err);
  }
});

// Dynamic Live Variant Stock Adjustment
router.patch('/variants/:variantId/stock', requireAuth, (req, res, next) => {
  try {
    const variantId = Number(req.params.variantId);
    const stock = Number(req.body?.stock);
    if (!Number.isInteger(variantId) || variantId <= 0) {
      throw new AppError(400, 'Invalid variant ID.');
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 999) {
      throw new AppError(400, 'Stock must be a whole number between 0 and 999.');
    }

    const updated = run('UPDATE product_variants SET stock = ? WHERE id = ?', [stock, variantId]);
    if (updated.changes === 0) {
      throw new AppError(404, 'Product variant not found.');
    }

    const variant = queryOne('SELECT * FROM product_variants WHERE id = ?', [variantId]);
    res.json({
      success: true,
      message: `Stock updated to ${stock} for ${variant.sku}.`,
      variant,
    });
  } catch (err) {
    next(err);
  }
});

// Delete Product Dynamically
router.delete('/:id', requireAuth, (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new AppError(400, 'Invalid product ID.');
    }

    const deleted = run('DELETE FROM products WHERE id = ?', [productId]);
    if (deleted.changes === 0) {
      throw new AppError(404, 'Product not found.');
    }

    res.json({
      success: true,
      message: 'Product removed from live catalog.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
