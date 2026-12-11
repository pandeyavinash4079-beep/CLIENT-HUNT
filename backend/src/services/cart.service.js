const { queryAll, queryOne, run } = require('../db/database');
const { calculateOrderTotals } = require('../utils/pricing');

function buildCartSnapshot(ownerKey) {
  const rows = queryAll(
    `SELECT
       ci.id AS cart_item_id,
       ci.quantity,
       p.id AS product_id,
       p.slug AS product_slug,
       p.name AS product_name,
       p.category,
       p.price AS unit_price,
       p.compare_at_price,
       p.image_url,
       pv.id AS variant_id,
       pv.sku,
       pv.size,
       pv.color_name,
       pv.color_hex,
       pv.stock AS available_stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN product_variants pv ON pv.id = ci.variant_id
     WHERE ci.owner_key = ?
     ORDER BY ci.created_at ASC, ci.id ASC`,
    [ownerKey]
  );

  const items = rows.map((row) => ({
    ...row,
    line_total: row.unit_price * row.quantity,
    stock_issue:
      row.available_stock <= 0
        ? 'Out of stock'
        : row.quantity > row.available_stock
          ? `Only ${row.available_stock} available`
          : null,
  }));

  const sessionRow = queryOne('SELECT promo_code FROM cart_sessions WHERE session_key = ?', [
    ownerKey,
  ]);
  let promo = null;
  if (sessionRow && sessionRow.promo_code) {
    promo = queryOne('SELECT * FROM promo_codes WHERE code = ? AND is_active = 1', [
      sessionRow.promo_code,
    ]);
  }

  const summary = calculateOrderTotals(items, promo);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const hasStockIssue = items.some((item) => Boolean(item.stock_issue));

  return {
    items,
    item_count: itemCount,
    has_stock_issue: hasStockIssue,
    ...summary,
  };
}

function setCartPromo(ownerKey, promoCode) {
  if (!promoCode) {
    run('DELETE FROM cart_sessions WHERE session_key = ?', [ownerKey]);
    return;
  }
  run(
    `INSERT INTO cart_sessions (session_key, promo_code, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(session_key) DO UPDATE SET promo_code = excluded.promo_code, updated_at = datetime('now')`,
    [ownerKey, promoCode]
  );
}

module.exports = {
  buildCartSnapshot,
  setCartPromo,
};
