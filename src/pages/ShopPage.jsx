import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'All';
  const activeSearch = searchParams.get('search') || '';
  const activeSize = searchParams.get('size') || 'All';
  const activeSort = searchParams.get('sort') || 'featured';
  const inStockOnly = searchParams.get('inStock') === 'true';

  const [searchInput, setSearchInput] = useState(activeSearch);
  const [categories, setCategories] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  const loadCategories = useCallback(() => {
    api.products
      .categories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCategories();
    window.addEventListener('modave:catalog-updated', loadCategories);
    return () => window.removeEventListener('modave:catalog-updated', loadCategories);
  }, [loadCategories]);

  // Debounced live search syncing to URL
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== activeSearch) {
        const next = new URLSearchParams(searchParams);
        if (searchInput.trim()) next.set('search', searchInput.trim());
        else next.delete('search');
        setSearchParams(next, { replace: true });
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, activeSearch, searchParams, setSearchParams]);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    setError('');
    api.products
      .list({
        category: activeCategory,
        search: activeSearch,
        size: activeSize,
        sort: activeSort,
        inStock: inStockOnly,
      })
      .then((res) => {
        setProducts(res.products || []);
        if (res.filters?.sizes) setAvailableSizes(res.filters.sizes);
      })
      .catch((err) => {
        setError(err.message || 'Unable to load products.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeCategory, activeSearch, activeSize, activeSort, inStockOnly]);

  useEffect(() => {
    fetchProducts();
    window.addEventListener('modave:catalog-updated', fetchProducts);
    return () => window.removeEventListener('modave:catalog-updated', fetchProducts);
  }, [fetchProducts]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (
        value === null ||
        value === undefined ||
        value === '' ||
        value === false ||
        value === 'All'
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const activeCategoryMeta = categories.find(
    (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
  );

  const tabList = ['All', ...categories.map((c) => c.name)];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Dynamic Department Visual Banner */}
      {activeCategory !== 'All' && activeCategoryMeta && (
        <div className="mb-8 grid md:grid-cols-12 bg-[#FAF5F2] border border-[#E5E5E5] overflow-hidden animate-fade-in">
          <div className="md:col-span-8 p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C65336]">
              MODAVÉ Department · {activeCategoryMeta.product_count} Styles
            </p>
            <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-[0.12em] text-black mt-1">
              {activeCategoryMeta.name}
            </h1>
            <p className="text-sm font-light text-black/75 mt-2 max-w-xl leading-relaxed">
              Live curated stock ({activeCategoryMeta.total_stock} units available across variants).
            </p>
          </div>
          {activeCategoryMeta.preview_image && (
            <div className="md:col-span-4 h-44 md:h-52 overflow-hidden bg-[#F8F8F8]">
              <img
                src={activeCategoryMeta.preview_image}
                alt={activeCategoryMeta.name}
                className="w-full h-full object-cover object-center"
              />
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <div className="border-b border-[#E5E5E5] pb-5 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/55">
            Dynamic Catalogue
          </p>
          {activeCategory === 'All' || !activeCategoryMeta ? (
            <h1 className="text-2xl sm:text-4xl font-light uppercase tracking-[0.14em] text-black mt-1">
              All <strong className="font-bold">Collections</strong>
            </h1>
          ) : (
            <h2 className="text-xl sm:text-2xl font-light uppercase tracking-[0.14em] text-black mt-1">
              Explore <strong className="font-bold">{activeCategory}</strong>
            </h2>
          )}
        </div>

        <span className="text-xs uppercase tracking-widest text-black/60">
          {loading
            ? 'Loading...'
            : `${products.length} ${products.length === 1 ? 'style' : 'styles'}`}
        </span>
      </div>

      {/* Dynamic Quick-Filter Tabs & Faceted Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7">
        <div className="flex flex-wrap items-center gap-5 border-b border-[#E5E5E5]">
          {tabList.map((cat) => {
            const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateParams({ category: cat })}
                className={`pb-2.5 text-xs uppercase tracking-[0.12em] border-b-2 transition cursor-pointer ${
                  isActive
                    ? 'border-black font-bold text-black'
                    : 'border-transparent font-light text-black/60 hover:text-black'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-white border border-black/25 px-3 py-2 focus-within:border-black w-full sm:w-60"
          >
            <Search className="w-4 h-4 text-black/55 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Live search outfits..."
              aria-label="Filter catalogue by keyword"
              className="bg-transparent border-none outline-none text-xs ml-2 flex-1 text-black"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ search: '' });
                }}
                aria-label="Clear search"
                className="text-black/55 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          <select
            value={activeSize}
            onChange={(e) => updateParams({ size: e.target.value })}
            aria-label="Filter by size"
            className="bg-white border border-black/20 px-3 py-2 text-xs font-medium text-black outline-none cursor-pointer focus:border-black"
          >
            <option value="All">All Sizes</option>
            {availableSizes.map((s) => (
              <option key={s} value={s}>
                Size: {s}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-black/20 text-xs font-medium text-black cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => updateParams({ inStock: e.target.checked })}
              className="accent-black"
            />
            In Stock
          </label>

          <select
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            aria-label="Sort products"
            className="bg-white border border-black/20 px-3 py-2 text-xs font-medium text-black outline-none cursor-pointer focus:border-black"
          >
            <option value="featured">Featured</option>
            <option value="discount_desc">Biggest Discount</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      {(activeSearch || activeSize !== 'All' || inStockOnly) && (
        <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-black/65">
          {activeSearch && (
            <span>
              Search: <strong className="text-black">&ldquo;{activeSearch}&rdquo;</strong>
            </span>
          )}
          {activeSize !== 'All' && (
            <span>
              Size: <strong className="text-black">{activeSize}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-bold text-[#C65336] underline cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-sm text-[#D33C3A] mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-[3/4] bg-[#EDEDED] animate-pulse" />
              <div className="h-3.5 w-3/4 bg-[#EDEDED] animate-pulse" />
              <div className="h-3.5 w-1/3 bg-[#EDEDED] animate-pulse" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 px-4 bg-[#FAF5F2] border border-[#E5E5E5]">
          <h2 className="text-2xl font-light uppercase tracking-[0.14em] text-black mb-2">
            No matching pieces found
          </h2>
          <p className="text-xs text-black/65 max-w-md mx-auto mb-6">
            Try clearing your filters or searching another keyword.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-7 py-3 bg-black text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#C65336] transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 animate-fade-in">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
