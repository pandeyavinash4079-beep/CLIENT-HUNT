import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, Check, ChevronRight, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { api, formatINR } from '../services/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { cart, addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Interactive Pincode Check & Accordions
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState({ type: '', text: '' });
  const [openAccordion, setOpenAccordion] = useState('description');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActionError('');
    setQuantity(1);
    api.products
      .detail(idOrSlug)
      .then((res) => {
        if (!active) return;
        const p = res.product;
        setProduct(p);
        setRelated(res.related || []);
        const firstInStock = p.variants.find((v) => v.stock > 0) || p.variants[0];
        if (firstInStock) {
          setSelectedColor(firstInStock.color_name);
          setSelectedSize(firstInStock.size);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Product could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idOrSlug]);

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

  const sizesForColor = useMemo(() => {
    if (!product) return [];
    const allSizes = [];
    const seen = new Set();
    for (const v of product.variants) {
      if (!seen.has(v.size)) {
        seen.add(v.size);
        const match = product.variants.find(
          (item) => item.color_name === selectedColor && item.size === v.size
        );
        allSizes.push({
          size: v.size,
          existsForColor: Boolean(match),
          stock: match ? match.stock : 0,
          variant: match || null,
        });
      }
    }
    return allSizes;
  }, [product, selectedColor]);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.color_name === selectedColor && v.size === selectedSize
      ) || null
    );
  }, [product, selectedColor, selectedSize]);

  const qtyAlreadyInBag = useMemo(() => {
    if (!activeVariant) return 0;
    const found = cart.items.find((i) => i.variant_id === activeVariant.id);
    return found ? found.quantity : 0;
  }, [cart.items, activeVariant]);

  const remainingAddable = activeVariant
    ? Math.max(0, activeVariant.stock - qtyAlreadyInBag)
    : 0;

  const handleSelectColor = (colorName) => {
    setActionError('');
    setSelectedColor(colorName);
    if (!product) return;
    const exactMatch = product.variants.find(
      (v) => v.color_name === colorName && v.size === selectedSize
    );
    if (!exactMatch || exactMatch.stock <= 0) {
      const firstAvail = product.variants.find(
        (v) => v.color_name === colorName && v.stock > 0
      );
      const fallback = product.variants.find((v) => v.color_name === colorName);
      if (firstAvail) setSelectedSize(firstAvail.size);
      else if (fallback) setSelectedSize(fallback.size);
    }
    setQuantity(1);
  };

  const handleSelectSize = (sizeObj) => {
    if (!sizeObj.existsForColor) return;
    setActionError('');
    setSelectedSize(sizeObj.size);
    setQuantity(1);
  };

  const handleAddToCart = async () => {
    setActionError('');
    if (!activeVariant) {
      setActionError('Please select a valid colour and size.');
      return;
    }
    if (activeVariant.stock <= 0) {
      setActionError('This size and colour combination is currently out of stock.');
      return;
    }
    if (quantity > remainingAddable) {
      setActionError(
        remainingAddable === 0
          ? `Maximum available stock (${activeVariant.stock}) is already in your bag.`
          : `You can only add ${remainingAddable} more unit(s).`
      );
      return;
    }

    setAdding(true);
    try {
      await addItem({
        productId: product.id,
        variantId: activeVariant.id,
        quantity,
        openDrawer: true,
      });
      setAddedSuccess(true);
      setQuantity(1);
      setTimeout(() => setAddedSuccess(false), 2000);
    } catch (err) {
      setActionError(err.message || 'Could not add item to bag.');
    } finally {
      setAdding(false);
    }
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9]\d{5}$/.test(cleaned)) {
      setPincodeResult({
        type: 'error',
        text: 'Enter a valid 6-digit Indian PIN code (e.g. 560038).',
      });
      return;
    }
    const metroPrefix = ['1', '4', '5', '6'].includes(cleaned[0]);
    setPincodeResult({
      type: 'ok',
      text: metroPrefix
        ? `Express delivery in 1–3 business days to ${cleaned} · COD & UPI available.`
        : `Standard delivery in 3–5 business days to ${cleaned} · COD & UPI available.`,
    });
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid md:grid-cols-2 gap-10">
        <div className="aspect-[3/4] bg-[#EDEDED] animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 bg-[#EDEDED] animate-pulse" />
          <div className="h-6 w-1/3 bg-[#EDEDED] animate-pulse" />
          <div className="h-32 bg-[#EDEDED] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.14em] text-black mb-3">
          Piece Not Found
        </h1>
        <p className="text-sm text-black/60 mb-6">{error}</p>
        <Link
          to="/shop"
          className="px-7 py-3 bg-black text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#C65336] transition"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-black/55 mb-6 uppercase tracking-wider">
        <Link to="/" className="hover:text-black">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${product.category}`} className="hover:text-black">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-black font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Asymmetric Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6 bg-[#F8F8F8]">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full aspect-[3/4] object-cover object-center"
          />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-black/55">
              <span className="uppercase tracking-[0.16em]">{product.category}</span>
              {activeVariant && <span className="font-mono">SKU: {activeVariant.sku}</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-light text-black mt-2 leading-snug">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span
                className={`text-xl font-bold ${hasDiscount ? 'text-[#D33C3A]' : 'text-black'}`}
              >
                {formatINR(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-black/45 line-through">
                    {formatINR(product.compare_at_price)}
                  </span>
                  <span className="bg-[#F3F3F3] px-2 py-0.5 text-xs font-medium text-black">
                    {discountPct}% off
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-black/55 mt-1">Inclusive of all taxes</p>
          </div>

          {/* Colour Selection */}
          <div className="space-y-2.5 pt-4 border-t border-[#E5E5E5]">
            <div className="text-xs uppercase tracking-[0.14em] font-semibold text-black">
              Colour: <span className="font-normal text-black/70">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => {
                const isSelected = c.color_name === selectedColor;
                const isSoldOut = c.total_stock <= 0;
                return (
                  <button
                    key={c.color_name}
                    type="button"
                    onClick={() => handleSelectColor(c.color_name)}
                    className={`flex items-center gap-2 px-3 py-2 border text-xs transition cursor-pointer ${
                      isSelected
                        ? 'border-black bg-black text-white font-semibold'
                        : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                    } ${isSoldOut ? 'opacity-50' : ''}`}
                  >
                    <span
                      className="w-3 h-3 border border-black/25"
                      style={{ backgroundColor: c.color_hex }}
                    />
                    <span>
                      {c.color_name}
                      {isSoldOut ? ' (Out of Stock)' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Snitch-style Connected 1px Bordered Size Matrix */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] font-semibold text-black">
                Select Size: <span className="font-normal text-black/70">{selectedSize}</span>
              </span>
              <span className="text-black/60">{product.fit}</span>
            </div>
            <div className="inline-flex flex-wrap">
              {sizesForColor.map((s) => {
                const isSelected = s.size === selectedSize;
                const disabled = !s.existsForColor || s.stock <= 0;
                return (
                  <button
                    key={s.size}
                    type="button"
                    disabled={!s.existsForColor}
                    onClick={() => handleSelectSize(s)}
                    title={
                      !s.existsForColor
                        ? `Not offered in ${selectedColor}`
                        : s.stock <= 0
                          ? 'Out of stock'
                          : `${s.stock} in stock`
                    }
                    className={`relative h-[44px] min-w-[54px] px-4 -ml-px first:ml-0 text-xs font-semibold transition ${
                      !s.existsForColor
                        ? 'border border-dashed border-[#E5E5E5] text-black/25 bg-[#FAFAFA] cursor-not-allowed'
                        : isSelected
                          ? 'border-[1.5px] border-black bg-black text-white z-10 cursor-pointer'
                          : disabled
                            ? 'border border-[#E5E5E5] bg-[#F5F5F5] text-black/40 line-through cursor-pointer'
                            : 'border border-[#D4D4D4] bg-white text-black hover:bg-gray-50 cursor-pointer'
                    }`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Stock Availability */}
          {activeVariant && (
            <div className="text-xs font-medium">
              {activeVariant.stock === 0 ? (
                <span className="text-[#D33C3A]">
                  Out of Stock in {selectedColor} · {selectedSize}
                </span>
              ) : activeVariant.stock <= 4 ? (
                <span className="text-[#C65336]">
                  Low Stock — Only {activeVariant.stock} left in {selectedColor} ({selectedSize})
                </span>
              ) : (
                <span className="text-[#1F5138]">
                  In Stock · {activeVariant.stock} units ready to ship
                </span>
              )}
              {qtyAlreadyInBag > 0 && (
                <span className="ml-2 text-black/55">({qtyAlreadyInBag} already in bag)</span>
              )}
            </div>
          )}

          {/* Blush Free Delivery Callout Strip */}
          <div className="bg-[#FAF5F2] border border-[#E5E5E5] px-4 py-2.5 flex items-center gap-2.5 text-xs text-black">
            <Truck className="w-4 h-4 text-[#C65336] shrink-0" />
            <span>FREE 1–3 day express delivery on orders above ₹1,999</span>
          </div>

          {actionError && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-xs text-[#D33C3A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Quantity + Full-Width Black CTA */}
          <div className="flex gap-2">
            <div className="inline-flex items-center border border-black/30 bg-white">
              <button
                type="button"
                disabled={quantity <= 1 || !activeVariant || activeVariant.stock === 0}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-3.5 hover:bg-[#F3F3F3] disabled:opacity-35 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center text-xs font-bold">{quantity}</span>
              <button
                type="button"
                disabled={!activeVariant || quantity >= remainingAddable}
                onClick={() => setQuantity((q) => Math.min(remainingAddable, q + 1))}
                className="px-3 py-3.5 hover:bg-[#F3F3F3] disabled:opacity-35 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={adding || !activeVariant || activeVariant.stock === 0 || remainingAddable === 0}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 bg-black text-white text-xs uppercase tracking-[0.16em] font-bold hover:bg-[#C65336] disabled:bg-[#CCCCCC] disabled:text-black/50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {addedSuccess ? (
                <>
                  <Check className="w-4 h-4" /> Added to Bag
                </>
              ) : !activeVariant || activeVariant.stock === 0 ? (
                'Out of Stock — Select Another Variant'
              ) : remainingAddable === 0 ? (
                'Max Stock Already in Bag'
              ) : adding ? (
                'Adding...'
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" /> Add to Bag ·{' '}
                  {formatINR(product.price * quantity)}
                </>
              )}
            </button>
          </div>

          {/* Interactive Pincode Delivery Checker */}
          <div className="pt-2 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">
              Check Delivery Availability
            </p>
            <form onSubmit={handlePincodeCheck} className="flex border border-black/25">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code"
                className="flex-1 px-3.5 py-2.5 text-xs outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#C65336] hover:bg-[#FAF5F2] transition cursor-pointer"
              >
                Check
              </button>
            </form>
            {pincodeResult.text && (
              <p
                className={`text-xs ${
                  pincodeResult.type === 'error' ? 'text-[#D33C3A]' : 'text-[#1F5138]'
                }`}
              >
                {pincodeResult.text}
              </p>
            )}
          </div>

          {/* Snitch-style Minimalist +/- Accordions */}
          <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
            {[
              {
                key: 'description',
                title: 'DESCRIPTION & FIT',
                content: `${product.description} Fit: ${product.fit}.`,
              },
              {
                key: 'fabric',
                title: 'MATERIAL & CARE',
                content: `${product.fabric}. Care: ${product.care}`,
              },
              {
                key: 'returns',
                title: 'SHIPPING & 14-DAY RETURNS',
                content:
                  'Complimentary express dispatch above ₹1,999. Easy 14-day size exchange or return on unworn items with tags.',
              },
            ].map((section) => {
              const isOpen = openAccordion === section.key;
              return (
                <div key={section.key}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? '' : section.key)}
                    className="w-full py-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-black cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <span className="text-base font-light">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-xs font-light text-black/75 leading-relaxed animate-fade-in">
                      {section.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E5E5E5]">
          <h2 className="text-lg sm:text-xl font-light uppercase tracking-[0.16em] text-black mb-6">
            You May Also <strong className="font-bold">Like</strong>
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
