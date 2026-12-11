import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Printer, ArrowRight, Package } from 'lucide-react';
import { api, formatINR } from '../services/api';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const isNew = searchParams.get('new') === '1';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.orders
      .detail(orderNumber)
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Order receipt could not be found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-96 bg-[#F5F4F0] animate-pulse" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-medium text-[#111111] mb-3">
          Order Not Found
        </h1>
        <p className="text-sm text-[#666666] mb-6">{error}</p>
        <Link
          to="/orders"
          className="px-6 py-3 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold"
        >
          Back to Order History
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="bg-white border border-[#E5E3DD]">
        <div className="bg-[#111111] text-white p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                <CheckCircle2 className="w-4 h-4 text-[#73C696]" />
                {isNew ? 'Order Confirmed' : 'Order Receipt'}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-medium">
                {order.order_number}
              </h1>
              <p className="text-xs text-white/70">
                Placed on{' '}
                {new Date(`${order.created_at}Z`).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 px-5 py-2.5 border border-white/35 text-xs uppercase tracking-wider font-semibold hover:bg-white hover:text-[#111111] transition cursor-pointer self-start"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#F5F4F0] p-5 border border-[#E5E3DD] text-sm">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#666666] mb-1.5">
                Shipping Destination
              </p>
              <p className="font-semibold text-[#111111]">{order.shipping_name}</p>
              <p className="text-[#555555]">{order.address_line1}</p>
              {order.address_line2 && <p className="text-[#555555]">{order.address_line2}</p>}
              <p className="text-[#555555]">
                {order.city}, {order.state} — {order.pincode}
              </p>
              <p className="text-[#555555] mt-1">
                Phone: {order.shipping_phone} · {order.shipping_email}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#666666] mb-1.5">
                Payment &amp; Status
              </p>
              <p className="font-semibold text-[#111111]">Status: {order.status}</p>
              <p className="text-[#555555] mt-0.5">
                Method: {order.payment_method} (
                {order.payment_status === 'PAID' ? 'Payment Verified' : 'Cash on Delivery'})
              </p>
              {order.promo_code && (
                <p className="text-[#1F5138] font-medium mt-1">
                  Promo Applied: {order.promo_code}
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] mb-4">
              Items Ordered ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <div className="divide-y divide-[#E5E3DD] border-t border-b border-[#E5E3DD]">
              {order.items.map((item) => (
                <div key={item.id} className="py-4 flex items-center gap-4">
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="w-16 h-20 object-cover bg-[#F5F4F0] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-[#111111]">{item.product_name}</p>
                    <p className="text-xs text-[#666666]">
                      {item.color_name} · Size {item.size} · SKU {item.sku}
                    </p>
                    <p className="text-xs text-[#666666] mt-0.5">
                      {formatINR(item.unit_price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#111111]">
                    {formatINR(item.line_total)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-sm ml-auto space-y-2 text-sm">
            <div className="flex justify-between text-[#666666]">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-[#1F5138] font-medium">
                <span>Discount ({order.promo_code})</span>
                <span>−{formatINR(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#666666]">
              <span>Shipping</span>
              <span>{order.shipping_fee === 0 ? 'FREE' : formatINR(order.shipping_fee)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#111111] pt-2 border-t border-[#E5E3DD]">
              <span>Total Paid</span>
              <span>{formatINR(order.total_amount)}</span>
            </div>
          </div>

          <div className="no-print pt-4 border-t border-[#E5E3DD] flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#111111] text-xs uppercase tracking-[0.12em] font-semibold text-[#111111] hover:bg-[#F5F4F0] transition"
            >
              <Package className="w-4 h-4" /> All Orders
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.12em] font-semibold hover:bg-[#333333] transition"
            >
              Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
