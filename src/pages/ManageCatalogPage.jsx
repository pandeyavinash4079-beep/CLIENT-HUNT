import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, AlertCircle, Star, ExternalLink } from 'lucide-react';
import { api, formatINR } from '../services/api';
import { useCart } from '../context/CartContext';

const PRESET_CATEGORIES = [
  'Shirts & Overshirts',
  'Jackets & Polos',
  'Jeans & Bottomwear',
  'Footwear & Accessories',
  'Women',
  'Kids',
];

const LOCAL_IMAGES = [
  { label: 'Box Fit Cotton Shirt', url: '/images/snitch/box-fit-cotton-shirt.jpg' },
  { label: 'Lining Maroon Shirt', url: '/images/snitch/lining-maroon-shirt.jpg' },
  { label: 'Magnetic Ambition Overshirt', url: '/images/snitch/magnetic-ambition-overshirt.jpg' },
  { label: 'Corduroy Overshirt', url: '/images/snitch/double-pocket-corduroy-overshirt.jpg' },
  { label: 'Black Zipper Knit Polo', url: '/images/snitch/black-zipper-knit-polo.jpg' },
  { label: 'Northside Varsity Jacket', url: '/images/snitch/northside-varsity-jacket.jpg' },
  { label: 'Contrast Piping Hoodie', url: '/images/snitch/off-season-piping-hoodie.jpg' },
  { label: 'Washed Baggy Jeans', url: '/images/snitch/washed-baggy-jeans.jpg' },
  { label: 'Rogue Colorblock Sneakers', url: '/images/snitch/rogue-colorblock-sneakers.jpg' },
];

export default function ManageCatalogPage() {
  const { showToast } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Shirts & Overshirts',
    badge: 'NEW IN',
    price: '',
    compare_at_price: '',
    short_description: '',
    fabric: '100% Combed Cotton',
    fit: 'Relaxed Fit',
    image_url: '/images/snitch/box-fit-cotton-shirt.jpg',
    is_featured: true,
    variants: [
      { size: 'S', color_name: 'Black', color_hex: '#141414', stock: 6 },
      { size: 'M', color_name: 'Black', color_hex: '#141414', stock: 10 },
      { size: 'L', color_name: 'Black', color_hex: '#141414', stock: 8 },
    ],
  });

  const loadProducts = useCallback(() => {
    setLoading(true);
    api.products
      .list()
      .then((res) => setProducts(res.products || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const notifyCatalogChange = () => {
    window.dispatchEvent(new Event('modave:catalog-updated'));
  };

  const handleVariantField = (idx, field, val) => {
    setNewProduct((prev) => {
      const next = [...prev.variants];
      next[idx] = { ...next[idx], [field]: field === 'stock' ? Number(val) : val };
      return { ...prev, variants: next };
    });
  };

  const handleAddVariantRow = () => {
    setNewProduct((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size: 'XL', color_name: 'Black', color_hex: '#141414', stock: 5 },
      ],
    }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await api.products.create({
        ...newProduct,
        price: Number(newProduct.price),
        compare_at_price: newProduct.compare_at_price
          ? Number(newProduct.compare_at_price)
          : null,
      });
      showToast(res.message);
      setFormOpen(false);
      setNewProduct((prev) => ({
        ...prev,
        name: '',
        price: '',
        compare_at_price: '',
        short_description: '',
      }));
      loadProducts();
      notifyCatalogChange();
    } catch (err) {
      setFormError(err.message || 'Could not create product.');
    } finally {
      setSaving(false);
    }
  };

  const handleStockAdjust = async (variantId, nextStock) => {
    const clamped = Math.max(0, Math.min(999, Number(nextStock)));
    try {
      await api.products.updateVariantStock(variantId, clamped);
      loadProducts();
      notifyCatalogChange();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleFeatured = async (product) => {
    try {
      await api.products.update(product.id, { is_featured: !product.is_featured });
      loadProducts();
      notifyCatalogChange();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (product) => {
    try {
      await api.products.remove(product.id);
      showToast(`Removed "${product.name}"`, 'info');
      loadProducts();
      notifyCatalogChange();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E5E5E5] pb-5 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C65336]">
            Dynamic Storefront Engine
          </p>
          <h1 className="text-2xl sm:text-4xl font-light uppercase tracking-[0.14em] text-black mt-1">
            Catalog <strong className="font-bold">Studio</strong>
          </h1>
          <p className="text-xs text-black/65 mt-1">
            Add new outfits, adjust live variant stock, or feature items — updates Home, Shop, and
            Cart immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((o) => !o)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#C65336] transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          {formOpen ? 'Close Form' : 'Add New Outfit'}
        </button>
      </div>

      {/* Create Dynamic Product Panel */}
      {formOpen && (
        <form
          onSubmit={handleCreateProduct}
          className="mb-10 bg-[#FAF5F2] border border-[#E5E5E5] p-6 sm:p-8 space-y-5 animate-slide-down"
        >
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-black">
            Create Dynamic Product &amp; Variants
          </h2>

          {formError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-xs text-[#D33C3A]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="e.g. Oversized Textured Resort Shirt"
                className="w-full bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Category *
              </label>
              <input
                list="category-presets"
                required
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                className="w-full bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
              />
              <datalist id="category-presets">
                {PRESET_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Badge
              </label>
              <input
                type="text"
                value={newProduct.badge}
                onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                placeholder="NEW IN"
                className="w-full bg-white border border-black/25 px-3 py-2 text-xs uppercase focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                placeholder="1499"
                className="w-full bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Original MRP (₹)
              </label>
              <input
                type="number"
                min={1}
                value={newProduct.compare_at_price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, compare_at_price: e.target.value })
                }
                placeholder="2499"
                className="w-full bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Image URL or Preset *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                  className="flex-1 bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
                />
                <select
                  onChange={(e) => {
                    if (e.target.value)
                      setNewProduct({ ...newProduct, image_url: e.target.value });
                  }}
                  className="bg-white border border-black/25 px-2 py-2 text-xs"
                >
                  <option value="">Pick preset...</option>
                  {LOCAL_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
              Short Description *
            </label>
            <input
              type="text"
              required
              value={newProduct.short_description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, short_description: e.target.value })
              }
              placeholder="Breathable 100% cotton resort shirt in relaxed fit."
              className="w-full bg-white border border-black/25 px-3 py-2 text-xs focus:outline-none focus:border-black"
            />
          </div>

          {/* Dynamic Variant Rows */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Variants (Size · Colour · Hex · Stock)
              </span>
              <button
                type="button"
                onClick={handleAddVariantRow}
                className="text-xs font-bold text-[#C65336] underline cursor-pointer"
              >
                + Add Variant Row
              </button>
            </div>
            <div className="space-y-2">
              {newProduct.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={v.size}
                    onChange={(e) => handleVariantField(idx, 'size', e.target.value)}
                    placeholder="Size (M)"
                    className="bg-white border border-black/20 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={v.color_name}
                    onChange={(e) => handleVariantField(idx, 'color_name', e.target.value)}
                    placeholder="Colour (Black)"
                    className="bg-white border border-black/20 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="color"
                    value={v.color_hex}
                    onChange={(e) => handleVariantField(idx, 'color_hex', e.target.value)}
                    className="w-full h-8 bg-white border border-black/20 px-1 cursor-pointer"
                  />
                  <input
                    type="number"
                    min={0}
                    value={v.stock}
                    onChange={(e) => handleVariantField(idx, 'stock', e.target.value)}
                    placeholder="Stock"
                    className="bg-white border border-black/20 px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 bg-black text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#C65336] disabled:opacity-50 transition cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Publish to Live Store'}
          </button>
        </form>
      )}

      {/* Live Inventory Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-20 bg-[#EDEDED] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5]">
          {products.map((product) => (
            <div
              key={product.id}
              className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-14 h-18 object-cover bg-[#F8F8F8] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C65336]">
                      {product.category}
                    </span>
                    {product.badge && (
                      <span className="bg-[#F3F3F3] px-1.5 py-0.5 text-[10px] font-semibold">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-black hover:underline truncate"
                  >
                    {product.name} <ExternalLink className="w-3 h-3" />
                  </Link>
                  <p className="text-xs text-black/65 mt-0.5">
                    {formatINR(product.price)} · Total Stock: <strong>{product.total_stock}</strong>
                  </p>
                </div>
              </div>

              {/* Quick Variant Stock Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {product.variants.slice(0, 5).map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-1.5 border border-[#E5E5E5] px-2 py-1 text-[11px]"
                  >
                    <span className="font-semibold">{v.size}</span>
                    <button
                      type="button"
                      onClick={() => handleStockAdjust(v.id, v.stock - 1)}
                      className="px-1 hover:bg-[#F3F3F3] cursor-pointer"
                    >
                      −
                    </button>
                    <span className={v.stock === 0 ? 'text-[#D33C3A] font-bold' : ''}>
                      {v.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStockAdjust(v.id, v.stock + 1)}
                      className="px-1 hover:bg-[#F3F3F3] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleToggleFeatured(product)}
                  title="Toggle Featured Hero/Home"
                  className={`p-2 border transition cursor-pointer ${
                    product.is_featured
                      ? 'border-black bg-black text-white'
                      : 'border-[#E5E5E5] text-black/45 hover:text-black'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  title="Delete Product"
                  className="p-2 border border-[#E5E5E5] text-black/45 hover:text-[#D33C3A] hover:border-[#D33C3A] transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
