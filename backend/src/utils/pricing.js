const FREE_SHIPPING_THRESHOLD = 1999;
const STANDARD_SHIPPING_FEE = 99;

function calculateOrderTotals(items, promo = null) {
  const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  let discountAmount = 0;
  let appliedPromo = null;
  let promoMessage = null;

  if (promo && promo.is_active) {
    if (subtotal >= promo.min_order_amount) {
      if (promo.discount_type === 'percent') {
        const rawDiscount = Math.round((subtotal * promo.discount_value) / 100);
        discountAmount = promo.max_discount
          ? Math.min(rawDiscount, promo.max_discount)
          : rawDiscount;
      } else {
        discountAmount = Math.min(promo.discount_value, subtotal);
      }
      appliedPromo = {
        code: promo.code,
        description: promo.description,
      };
    } else if (subtotal > 0) {
      promoMessage = `Add ₹${(promo.min_order_amount - subtotal).toLocaleString('en-IN')} more to unlock ${promo.code}.`;
    }
  }

  const netMerchandise = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    subtotal === 0 ? 0 : netMerchandise >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = netMerchandise + shippingFee;

  return {
    subtotal,
    discount_amount: discountAmount,
    shipping_fee: shippingFee,
    total_amount: totalAmount,
    free_shipping_threshold: FREE_SHIPPING_THRESHOLD,
    amount_to_free_shipping:
      subtotal === 0 ? FREE_SHIPPING_THRESHOLD : Math.max(0, FREE_SHIPPING_THRESHOLD - netMerchandise),
    applied_promo: appliedPromo,
    promo_message: promoMessage,
  };
}

module.exports = {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateOrderTotals,
};
