import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../services/api';

export default function CartPage() {
  const {
    cart,
    cartLoading,
    updateItemQuantity,
    removeItem,
    clearCart,
    applyPromo,
    removePromo,
    showToast,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');

  const handleQty = async (item, nextQty) => {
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

  const handleApplyPromo = async (codeOverride = null) => {
    const code = (codeOverride ?? promoCode).trim().toUpperCase();
    setPromoError('');
    if (!code) return;
    try {
      await applyPromo(code);
      setPromoCode('');
    } catch (err) {
      setPromoError(err.message);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      showToast('Sign in to complete your order — your bag stays saved.', 'info');
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (cartLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-64 bg-[#F5F4F0] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DD] pb-6 mb-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
            Your Bag
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
            Shopping Bag ({cart.item_count})
          </h1>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-[#666666] hover:text-[#A62626] underline cursor-pointer self-start sm:self-auto"
          >
            Clear Bag
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="text-center py-20 px-4 bg-[#F5F4F0] border border-[#E5E3DD]">
          <ShoppingBag className="w-8 h-8 text-[#888888] mx-auto mb-4" />
          <h2 className="font-display text-3xl font-medium text-[#111111] mb-2">
            Your shopping bag is empty
          </h2>
          <p className="text-sm text-[#666666] max-w-md mx-auto mb-6">
            Add tailored shirts, silk dresses, kidswear, or leather accessories to begin checkout.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] transition"
          >
            Shop Collection <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 divide-y divide-[#E5E3DD] border-t border-b border-[#E5E3DD]">
            {cart.items.map((item) => (
              <div key={item.cart_item_id} className="py-5 flex flex-col sm:flex-row gap-5">
                <Link
                  to={`/product/${item.product_slug}`}
                  className="w-full sm:w-28 h-48 sm:h-36 bg-[#F5F4F0] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#666666]">
                        {item.category}
                      </span>
                      <Link
                        to={`/product/${item.product_slug}`}
                        className="block text-lg font-medium text-[#111111] hover:underline"
                      >
                        {item.product_name}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-[#666666]">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 border border-black/20"
                            style={{ backgroundColor: item.color_hex }}
                          />
                          {item.color_name}
                        </span>
                        <span>·</span>
                        <span>Size {item.size}</span>
                        <span>·</span>
                        <span className="font-mono">{item.sku}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#666666]">
                        {formatINR(item.unit_price)} each · {item.available_stock} in stock
                      </p>
                      {item.stock_issue && (
                        <p className="mt-1.5 text-xs font-semibold text-[#A62626]">
                          {item.stock_issue}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={busyId === item.cart_item_id}
                      onClick={() => handleRemove(item.cart_item_id)}
                      className="p-2 text-[#888888] hover:text-[#A62626] transition cursor-pointer"
                      aria-label={`Remove ${item.product_name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#D6D3CB]">
                      <button
                        type="button"
                        disabled={busyId === item.cart_item_id}
                        onClick={() => handleQty(item, item.quantity - 1)}
                        className="p-2 hover:bg-[#F5F4F0] disabled:opacity-35 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={
                          busyId === item.cart_item_id || item.quantity >= item.available_stock
                        }
                        onClick={() => handleQty(item, item.quantity + 1)}
                        className="p-2 hover:bg-[#F5F4F0] disabled:opacity-35 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-semibold text-[#111111]">
                      {formatINR(item.line_total)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4 bg-[#FAFAFA] p-6 border border-[#E5E3DD] space-y-5 sticky top-28">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Order Summary
            </h2>

            {cart.applied_promo ? (
              <div className="flex items-center justify-between bg-[#F0F5F1] border border-[#1F5138]/20 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#1F5138]">
                  <Tag className="w-3.5 h-3.5" />
                  {cart.applied_promo.code} (−{formatINR(cart.discount_amount)})
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  className="font-semibold text-[#666666] hover:text-[#A62626] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplyPromo();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Promo code"
                    className="flex-1 bg-white border border-[#D6D3CB] px-3.5 py-2 text-sm uppercase tracking-wider focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#333333] transition cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p className="text-xs text-[#A62626]">{promoError}</p>}
                {cart.subtotal >= 1500 && (
                  <button
                    type="button"
                    onClick={() => handleApplyPromo('MODAVE20')}
                    className="text-xs font-medium text-[#6B4C3B] hover:underline cursor-pointer"
                  >
                    Apply launch code MODAVE20 (20% off)
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5 text-sm border-t border-[#E5E3DD] pt-4">
              <div className="flex justify-between text-[#666666]">
                <span>Subtotal</span>
                <span>{formatINR(cart.subtotal)}</span>
              </div>
              {cart.discount_amount > 0 && (
                <div className="flex justify-between text-[#1F5138] font-medium">
                  <span>Discount</span>
                  <span>−{formatINR(cart.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#666666]">
                <span>Shipping</span>
                <span>{cart.shipping_fee === 0 ? 'FREE' : formatINR(cart.shipping_fee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#111111] pt-3 border-t border-[#E5E3DD]">
                <span>Total</span>
                <span>{formatINR(cart.total_amount)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.has_stock_issue}
              onClick={handleCheckout}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] disabled:opacity-45 transition cursor-pointer"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/shop"
              className="block text-center text-xs font-medium text-[#666666] hover:text-[#111111]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
