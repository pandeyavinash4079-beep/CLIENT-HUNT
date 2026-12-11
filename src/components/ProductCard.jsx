import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { formatINR } from '../services/api';
import QuickAddModal from './QuickAddModal';

export default function ProductCard({ product }) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  const isSoldOut = product.availability === 'out_of_stock';

  return (
    <>
      <div className="group flex flex-col bg-white">
        <Link to={`/product/${product.slug}`} className="block relative aspect-[3/4] bg-[#F8F8F8] overflow-hidden">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />

          {isSoldOut && (
            <div className="absolute inset-0 bg-white/55 flex items-end p-2.5">
              <span className="bg-black text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                Sold Out
              </span>
            </div>
          )}

          {!isSoldOut && product.availability === 'low_stock' && (
            <span className="absolute top-2 left-2 bg-white/95 border border-[#C65336] text-[#C65336] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
              Few Left
            </span>
          )}
        </Link>

        {/* Snitch-style Crisp Typographic Metadata Block */}
        <div className="px-1.5 pt-2 pb-1 flex flex-col gap-1">
          <Link
            to={`/product/${product.slug}`}
            className="text-[13px] sm:text-[14px] font-light text-black truncate hover:underline underline-offset-4"
          >
            {product.name}
          </Link>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className={`text-[13px] sm:text-[14px] font-bold ${
                  hasDiscount ? 'text-[#D33C3A]' : 'text-black'
                }`}
              >
                {formatINR(product.price)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-[11px] sm:text-[12px] font-normal text-black/45 line-through">
                    {formatINR(product.compare_at_price)}
                  </span>
                  <span className="bg-[#F3F3F3] px-1.5 py-0.5 text-[11px] font-normal text-black/75">
                    {discountPct}% off
                  </span>
                </>
              )}
            </div>

            {!isSoldOut && (
              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                aria-label={`Quick add ${product.name} to bag`}
                title="Quick Add Size"
                className="p-1 text-[#0B0B0B] hover:bg-[#F3F3F3] transition cursor-pointer shrink-0"
              >
                <Plus className="w-5 h-5" strokeWidth={2.25} />
              </button>
            )}
          </div>

          {/* Sharp 8x8px Swatches Row */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 pt-0.5">
              {product.colors.slice(0, 4).map((c) => (
                <span
                  key={c.color_name}
                  title={`${c.color_name}${c.has_stock ? '' : ' (Sold Out)'}`}
                  className={`w-2.5 h-2.5 border border-black/20 ${c.has_stock ? '' : 'opacity-30'}`}
                  style={{ backgroundColor: c.color_hex }}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-[10px] font-light text-black/60">
                  +{product.colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {quickAddOpen && (
        <QuickAddModal
          productSlug={product.slug}
          productSummary={product}
          onClose={() => setQuickAddOpen(false)}
        />
      )}
    </>
  );
}
