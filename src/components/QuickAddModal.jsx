import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, AlertCircle } from 'lucide-react';
import { api, formatINR } from '../services/api';
import { useCart } from '../context/CartContext';

export default function QuickAddModal({ productSlug, productSummary, onClose }) {
  const { cart, addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState('');
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.products
      .detail(productSlug)
      .then((res) => {
        if (!active) return;
        const p = res.product;
        setProduct(p);
        const firstAvail = p.variants.find((v) => v.stock > 0) || p.variants[0];
        if (firstAvail) setSelectedColor(firstAvail.color_name);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load sizes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productSlug]);

  const colors = useMemo(() => {
    if (!product) return [];
    const map = new Map();
    for (const v of product.variants) {
      if (!map.has(v.color_name)) {
        map.set(v.color_name, {
          color_name: v.color_name,
          color_hex: v.color_hex,
          total_stock: v.stock,
        });
      } else {
        map.get(v.color_name).total_stock += v.stock;
      }
    }
    return Array.from(map.values());
  }, [product]);

  const variantsForColor = useMemo(() => {
    if (!product) return [];
    return product.variants.filter((v) => v.color_name === selectedColor);
  }, [product, selectedColor]);

  const handleQuickAdd = async (variant) => {
    if (!product || variant.stock <= 0) return;
    setError('');
    setAddingId(variant.id);
    try {
      await addItem({
        productId: product.id,
        variantId: variant.id,
        quantity: 1,
        openDrawer: true,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not add item to bag.');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-black/50 animate-fade-in" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose your size"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-sm bg-white border border-black/15 shadow-2xl animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E5E5]">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-black">
            Choose Your Size
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick add"
            className="p-1 text-black/60 hover:text-black transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mini Product Preview */}
        {productSummary && (
          <div className="px-5 py-3 bg-[#FAFAFA] border-b border-[#E5E5E5] flex items-center gap-3">
            <img
              src={productSummary.image_url}
              alt={productSummary.name}
              className="w-12 h-14 object-cover bg-[#F3F3F3] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-light text-black truncate">{productSummary.name}</p>
              <p className="text-xs font-bold text-[#D33C3A] mt-0.5">
                {formatINR(productSummary.price)}
              </p>
            </div>
          </div>
        )}

        <div className="p-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 text-xs text-[#D33C3A]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-10 bg-[#EDEDED] animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* Colour Swatches */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-black/60 mb-2">
                  Colour: <strong className="text-black">{selectedColor}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => {
                    const active = c.color_name === selectedColor;
                    return (
                      <button
                        key={c.color_name}
                        type="button"
                        onClick={() => {
                          setError('');
                          setSelectedColor(c.color_name);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-xs transition cursor-pointer ${
                          active
                            ? 'border-black bg-black text-white font-semibold'
                            : 'border-[#E5E5E5] bg-white text-black hover:border-black'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 border border-black/25"
                          style={{ backgroundColor: c.color_hex }}
                        />
                        {c.color_name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Snitch-style full-width 1px divided size list */}
              <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5]">
                {variantsForColor.map((variant) => {
                  const inBag =
                    cart.items.find((i) => i.variant_id === variant.id)?.quantity || 0;
                  const remaining = Math.max(0, variant.stock - inBag);
                  const isOOS = variant.stock <= 0 || remaining <= 0;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={isOOS || addingId === variant.id}
                      onClick={() => handleQuickAdd(variant)}
                      className={`w-full flex items-center justify-between py-3 px-2 text-left text-xs transition ${
                        isOOS
                          ? 'text-black/35 cursor-not-allowed'
                          : 'text-black hover:bg-[#FAF5F2] cursor-pointer'
                      }`}
                    >
                      <span className="font-semibold uppercase tracking-wider">
                        {variant.size}
                      </span>
                      <span>
                        {addingId === variant.id ? (
                          'Adding...'
                        ) : variant.stock <= 0 ? (
                          'Out of Stock'
                        ) : remaining <= 0 ? (
                          'Max in Bag'
                        ) : variant.stock <= 3 ? (
                          <span className="text-[#C65336] font-medium">
                            Only {variant.stock} left · Add
                          </span>
                        ) : (
                          <span className="text-black/70">Add to Bag</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <Link
                to={`/product/${productSlug}`}
                onClick={onClose}
                className="block text-center text-xs font-medium underline underline-offset-4 text-black/75 hover:text-black pt-1"
              >
                View Full Product Details
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
