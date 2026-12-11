import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../services/api';

export default function CartDrawer() {
  const {
    cart,
    drawerOpen,
    setDrawerOpen,
    updateItemQuantity,
    removeItem,
    applyPromo,
    removePromo,
    showToast,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');

  if (!drawerOpen) return null;

  const handleQtyChange = async (item, nextQty) => {
    setBusyId(item.cart_item_id);
    try {
      await updateItemQuantity(item.cart_item_id, nextQty);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setBusyId(itemId);
    try {
      await removeItem(itemId);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    setPromoError('');
    if (!promoCode.trim()) return;
    try {
      await applyPromo(promoCode);
      setPromoCode('');
    } catch (err) {
      setPromoError(err.message);
    }
  };

  const handleCheckout = () => {
    setDrawerOpen(false);
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const shippingProgress = Math.min(
    100,
    Math.round(
      ((cart.free_shipping_threshold - cart.amount_to_free_shipping) /
        cart.free_shipping_threshold) *
        100
    )
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-black/45 animate-fade-in"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E5E5] animate-slide-in-right">
        {/* Snitch-style Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-black">
              Shopping Bag ({cart.item_count})
            </h2>
            {cart.items.length > 0 && (
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="text-xs underline underline-offset-4 text-black/70 hover:text-black"
              >
                View bag
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="p-1.5 text-black/60 hover:text-black transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.items.length > 0 && (
          <div className="px-6 py-3 bg-[#FAF5F2] border-b border-[#E5E5E5]">
            <p className="text-xs text-black mb-1.5">
              {cart.amount_to_free_shipping === 0
                ? 'You unlocked FREE express delivery.'
                : `Add ${formatINR(cart.amount_to_free_shipping)} more for FREE delivery.`}
            </p>
            <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
              <div
                className="h-full bg-[#C65336] transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E5E5]">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-black/35 mb-3" strokeWidth={1.25} />
              <h3 className="text-base font-light uppercase tracking-[0.14em] text-black mb-2">
                Your Bag is Empty
              </h3>
              <p className="text-xs text-black/60 max-w-xs mb-6">
                Explore Men, Women, Kids, and Accessories to add pieces to your bag.
              </p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="px-7 py-3 bg-black text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#C65336] transition"
              >
                Shop Now
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.cart_item_id} className="py-4 first:pt-0 flex gap-4">
                <Link
                  to={`/product/${item.product_slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="w-20 h-24 bg-[#F8F8F8] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.product_slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="text-sm font-light text-black hover:underline line-clamp-2 leading-snug"
                      >
                        {item.product_name}
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === item.cart_item_id}
                        onClick={() => handleRemove(item.cart_item_id)}
                        aria-label={`Remove ${item.product_name}`}
                        className="text-black/45 hover:text-[#D33C3A] p-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-black/65">
                      <span
                        className="w-2.5 h-2.5 border border-black/20 inline-block"
                        style={{ backgroundColor: item.color_hex }}
                      />
                      <span>{item.color_name}</span>
                      <span>·</span>
                      <span>Size: {item.size}</span>
                    </div>

                    {item.stock_issue && (
                      <p className="mt-1 text-xs font-medium text-[#D33C3A]">{item.stock_issue}</p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D4D4D4]">
                      <button
                        type="button"
                        disabled={busyId === item.cart_item_id}
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                        className="p-1.5 hover:bg-[#F3F3F3] disabled:opacity-40 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={
                          busyId === item.cart_item_id || item.quantity >= item.available_stock
                        }
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                        className="p-1.5 hover:bg-[#F3F3F3] disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-black">
                      {formatINR(item.line_total)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Actions */}
        {cart.items.length > 0 && (
          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-6 py-4 space-y-3">
            {cart.applied_promo ? (
              <div className="flex items-center justify-between bg-[#F0F5F1] border border-[#1F5138]/25 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#1F5138]">
                  <Tag className="w-3.5 h-3.5" />
                  <strong>{cart.applied_promo.code}</strong> (−{formatINR(cart.discount_amount)})
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  className="text-black/60 hover:text-[#D33C3A] font-medium cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handlePromoSubmit} className="space-y-1">
                <div className="flex gap-0">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="COUPON CODE (MODAVE20)"
                    className="flex-1 bg-white border border-black/25 px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-black"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C65336] transition cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-xs text-[#D33C3A]">{promoError}</p>}
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-black/65 text-xs">
                <span>Subtotal</span>
                <span>{formatINR(cart.subtotal)}</span>
              </div>
              {cart.discount_amount > 0 && (
                <div className="flex justify-between text-[#1F5138] text-xs font-semibold">
                  <span>Discount</span>
                  <span>−{formatINR(cart.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-black/65 text-xs">
                <span>Shipping</span>
                <span className={cart.shipping_fee === 0 ? 'text-[#1F5138] font-semibold' : ''}>
                  {cart.shipping_fee === 0 ? 'FREE' : formatINR(cart.shipping_fee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-black pt-2 border-t border-[#E5E5E5]">
                <span>TOTAL</span>
                <span>{formatINR(cart.total_amount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="text-center py-3 border border-black text-xs uppercase tracking-[0.14em] font-semibold text-black hover:bg-[#F3F3F3] transition"
              >
                View Bag
              </Link>
              <button
                type="button"
                disabled={cart.has_stock_issue}
                onClick={handleCheckout}
                className="flex items-center justify-center gap-1.5 py-3 bg-black text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#C65336] disabled:opacity-45 transition cursor-pointer"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
