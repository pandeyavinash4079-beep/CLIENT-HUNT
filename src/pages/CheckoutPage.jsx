import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Banknote, CreditCard, Lock, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api, formatINR } from '../services/api';

const PAYMENT_OPTIONS = [
  {
    id: 'UPI',
    label: 'UPI Instant Pay',
    desc: 'GPay, PhonePe, or BHIM (demo authorization)',
    icon: Smartphone,
  },
  {
    id: 'CARD',
    label: 'Credit / Debit Card',
    desc: 'Visa, Mastercard, or RuPay (demo authorization)',
    icon: CreditCard,
  },
  {
    id: 'COD',
    label: 'Cash on Delivery',
    desc: 'Pay by cash or UPI on delivery',
    icon: Banknote,
  },
];

export default function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { cart, cartLoading, refreshCart, showToast } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: '',
    shipping_email: '',
    shipping_phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    payment_method: 'UPI',
    save_address: true,
    agree_terms: true,
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        shipping_name: prev.shipping_name || user.name || '',
        shipping_email: prev.shipping_email || user.email || '',
        shipping_phone: prev.shipping_phone || user.phone || '',
        address_line1: prev.address_line1 || user.address_line1 || '',
        address_line2: prev.address_line2 || user.address_line2 || '',
        city: prev.city || user.city || '',
        state: prev.state || user.state || '',
        pincode: prev.pincode || user.pincode || '',
      }));
    }
  }, [user]);

  const validate = () => {
    const errors = {};
    if (form.shipping_name.trim().length < 2) errors.shipping_name = 'Recipient name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.shipping_email.trim())) {
      errors.shipping_email = 'Valid email is required.';
    }
    if (!/^[6-9]\d{9}$/.test(form.shipping_phone.trim())) {
      errors.shipping_phone = 'Valid 10-digit Indian mobile number is required.';
    }
    if (form.address_line1.trim().length < 5) {
      errors.address_line1 = 'Enter complete street address (min 5 chars).';
    }
    if (form.city.trim().length < 2) errors.city = 'City is required.';
    if (form.state.trim().length < 2) errors.state = 'State is required.';
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      errors.pincode = 'Valid 6-digit PIN code is required.';
    }
    if (!form.agree_terms) {
      errors.agree_terms = 'Please accept the Terms & Conditions to place your order.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setFieldErrors({});

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setPlacing(true);
    try {
      const res = await api.orders.create(form);
      await Promise.all([refreshCart(), refreshUser()]);
      showToast(`Order ${res.order.order_number} confirmed.`);
      navigate(`/orders/${res.order.order_number}?new=1`, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Unable to place order.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setPlacing(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-80 bg-[#F5F4F0] animate-pulse" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-medium text-[#111111] mb-3">
          Your Bag Is Empty
        </h1>
        <p className="text-sm text-[#666666] mb-6">
          Add items to your bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] transition"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="border-b border-[#E5E3DD] pb-6 mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
          Checkout
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
          Shipping &amp; Payment
        </h1>
      </div>

      {submitError && (
        <div className="mb-6 flex items-start gap-2.5 p-4 bg-red-50 border border-red-200 text-sm text-[#A62626]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{submitError}</p>
            <Link to="/cart" className="text-xs underline mt-1 inline-block">
              Review your bag
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E5E3DD] p-6 sm:p-8 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              1. Shipping Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  value={form.shipping_name}
                  onChange={(e) => setForm({ ...form, shipping_name: e.target.value })}
                  className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
                {fieldErrors.shipping_name && (
                  <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.shipping_name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  Email for Receipt *
                </label>
                <input
                  type="email"
                  value={form.shipping_email}
                  onChange={(e) => setForm({ ...form, shipping_email: e.target.value })}
                  className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
                {fieldErrors.shipping_email && (
                  <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.shipping_email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                10-Digit Mobile Number *
              </label>
              <input
                type="tel"
                value={form.shipping_phone}
                onChange={(e) => setForm({ ...form, shipping_phone: e.target.value })}
                placeholder="9876543210"
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
              {fieldErrors.shipping_phone && (
                <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.shipping_phone}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Address Line 1 *
              </label>
              <input
                type="text"
                value={form.address_line1}
                onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
                placeholder="House / Flat No., Building, Street"
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
              {fieldErrors.address_line1 && (
                <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.address_line1}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Address Line 2 / Landmark (Optional)
              </label>
              <input
                type="text"
                value={form.address_line2}
                onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
                placeholder="Apartment, Floor, Landmark"
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">State *</label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
                {fieldErrors.state && (
                  <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="560038"
                  className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
                {fieldErrors.pincode && (
                  <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.pincode}</p>
                )}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#555555] cursor-pointer">
              <input
                type="checkbox"
                checked={form.save_address}
                onChange={(e) => setForm({ ...form, save_address: e.target.checked })}
                className="accent-[#111111]"
              />
              Save this address to my profile
            </label>
          </div>

          <div className="bg-white border border-[#E5E3DD] p-6 sm:p-8 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              2. Payment Method
            </h2>
            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = form.payment_method === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3.5 p-4 border cursor-pointer transition ${
                      active
                        ? 'border-[#111111] bg-[#F5F4F0]'
                        : 'border-[#E5E3DD] hover:border-[#111111]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={opt.id}
                      checked={active}
                      onChange={() => setForm({ ...form, payment_method: opt.id })}
                      className="mt-1 accent-[#111111]"
                    />
                    <Icon className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{opt.label}</p>
                      <p className="text-xs text-[#666666] mt-0.5">{opt.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5 bg-[#FAFAFA] border border-[#E5E3DD] p-6 sm:p-8 space-y-5 sticky top-28">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              Order Summary ({cart.item_count})
            </h2>
            <Link to="/cart" className="text-xs font-medium text-[#111111] underline">
              Edit Bag
            </Link>
          </div>

          <div className="divide-y divide-[#E5E3DD] max-h-80 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.cart_item_id} className="py-3 flex gap-3 items-center">
                <img
                  src={item.image_url}
                  alt={item.product_name}
                  className="w-14 h-16 object-cover bg-[#F5F4F0] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#111111] truncate">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {item.color_name} · {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#111111] shrink-0">
                  {formatINR(item.line_total)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-t border-[#E5E3DD] pt-4">
            <div className="flex justify-between text-[#666666]">
              <span>Subtotal</span>
              <span>{formatINR(cart.subtotal)}</span>
            </div>
            {cart.discount_amount > 0 && (
              <div className="flex justify-between text-[#1F5138] font-medium">
                <span>Promo ({cart.applied_promo?.code})</span>
                <span>−{formatINR(cart.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#666666]">
              <span>Shipping</span>
              <span>{cart.shipping_fee === 0 ? 'FREE' : formatINR(cart.shipping_fee)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#111111] pt-3 border-t border-[#E5E3DD]">
              <span>Final Payable</span>
              <span>{formatINR(cart.total_amount)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-start gap-2 text-xs text-[#555555] cursor-pointer">
              <input
                type="checkbox"
                checked={form.agree_terms}
                onChange={(e) => setForm({ ...form, agree_terms: e.target.checked })}
                className="mt-0.5 accent-[#111111]"
              />
              <span>
                I agree to MODAVÉ&apos;s{' '}
                <Link to="/terms" className="text-[#111111] underline font-medium">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/terms#shipping" className="text-[#111111] underline font-medium">
                  14-Day Exchange Policy
                </Link>
                .
              </span>
            </label>
            {fieldErrors.agree_terms && (
              <p className="text-xs text-[#A62626]">{fieldErrors.agree_terms}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={placing || cart.has_stock_issue}
            className="w-full flex items-center justify-center gap-2 py-4 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] disabled:opacity-45 transition cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            {placing ? 'Confirming Order...' : `Place Order · ${formatINR(cart.total_amount)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
