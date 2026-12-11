import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { api, formatINR } from '../services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.orders
      .list()
      .then((res) => {
        if (!active) return;
        setOrders(res.orders || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Could not load orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-44 bg-[#F5F4F0] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DD] pb-6 mb-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
            Your Purchases
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
            Order History
          </h1>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-semibold text-[#111111] hover:underline"
        >
          Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-sm text-[#A62626] mb-6">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 px-4 bg-[#F5F4F0] border border-[#E5E3DD]">
          <Package className="w-8 h-8 text-[#888888] mx-auto mb-4" />
          <h2 className="font-display text-3xl font-medium text-[#111111] mb-2">
            No orders placed yet
          </h2>
          <p className="text-sm text-[#666666] mb-6">
            Your placed orders and receipts will appear here.
          </p>
          <Link
            to="/shop"
            className="px-7 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] transition"
          >
            Shop Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-[#E5E3DD]">
              <div className="bg-[#F5F4F0] px-5 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DD]">
                <div className="flex flex-wrap gap-6 text-xs">
                  <div>
                    <p className="uppercase tracking-wider text-[#666666]">Order</p>
                    <p className="font-mono font-semibold text-[#111111] mt-0.5">
                      {order.order_number}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-[#666666]">Date</p>
                    <p className="font-medium text-[#111111] mt-0.5">
                      {new Date(`${order.created_at}Z`).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-[#666666]">Payment</p>
                    <p className="font-medium text-[#111111] mt-0.5">
                      {order.payment_method} ({order.payment_status === 'PAID' ? 'Paid' : 'COD'})
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-[#666666]">Total</p>
                    <p className="font-semibold text-[#111111] mt-0.5">
                      {formatINR(order.total_amount)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 bg-[#F0F5F1] border border-[#1F5138]/20 text-[#1F5138] text-[11px] font-semibold uppercase tracking-wider">
                    {order.status}
                  </span>
                  <Link
                    to={`/orders/${order.order_number}`}
                    className="px-4 py-1.5 border border-[#111111] text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition"
                  >
                    Receipt
                  </Link>
                </div>
              </div>

              <div className="p-5 divide-y divide-[#E5E3DD]">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-4">
                    <Link
                      to={`/product/${item.product_slug}`}
                      className="w-16 h-20 bg-[#F5F4F0] shrink-0 overflow-hidden"
                    >
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${item.product_slug}`}
                        className="text-base font-medium text-[#111111] hover:underline"
                      >
                        {item.product_name}
                      </Link>
                      <p className="text-xs text-[#666666] mt-0.5">
                        {item.color_name} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#111111]">
                      {formatINR(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
