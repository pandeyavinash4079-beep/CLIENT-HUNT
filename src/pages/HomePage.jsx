import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Instagram } from 'lucide-react';
import { api, formatINR } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('All');

  const fetchCatalog = useCallback(() => {
    setLoadError('');
    Promise.all([api.products.list(), api.products.categories()])
      .then(([prodRes, catRes]) => {
        setAllProducts(prodRes.products || []);
        setCategories(catRes.categories || []);
      })
      .catch((err) => {
        setLoadError(err.message || 'Unable to load products right now.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchCatalog();
    window.addEventListener('modave:catalog-updated', fetchCatalog);
    return () => window.removeEventListener('modave:catalog-updated', fetchCatalog);
  }, [fetchCatalog]);

  // Dynamic Hero Carousel generated from live featured products in DB
  const heroSlides = useMemo(() => {
    const featured = allProducts.filter((p) => p.is_featured === 1);
    const source = featured.length >= 3 ? featured.slice(0, 4) : allProducts.slice(0, 4);
    if (source.length === 0) return [];
    return source.map((item) => ({
      kicker: `${item.category.toUpperCase()} · ${item.badge || 'FEATURED'}`,
      title: item.name,
      subtitle: item.short_description,
      price: item.price,
      compareAtPrice: item.compare_at_price,
      image: item.image_url,
      ctaLabel: 'SHOP THIS PIECE',
      ctaTo: `/product/${item.slug}`,
      categoryTo: `/shop?category=${encodeURIComponent(item.category)}`,
    }));
  }, [allProducts]);

  // Keep slide index bounded when catalog changes dynamically
  useEffect(() => {
    if (heroSlides.length === 0) return undefined;
    if (slideIdx >= heroSlides.length) setSlideIdx(0);
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSlides.length, slideIdx]);

  // Dynamic Trending Tab list driven by DB categories
  const dynamicTabs = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories]
  );

  const filteredTrending = useMemo(() => {
    if (activeTab === 'All') return allProducts.slice(0, 8);
    return allProducts.filter((p) => p.category === activeTab);
  }, [allProducts, activeTab]);

  // Dynamic 3-Up Editorial Triptych from diverse categories
  const lookbookPanels = useMemo(() => {
    return categories.slice(0, 3).map((cat) => ({
      title: cat.name.toUpperCase(),
      subtitle: `${cat.product_count} Styles · ${cat.total_stock} Units Ready`,
      image: cat.preview_image,
      to: `/shop?category=${encodeURIComponent(cat.name)}`,
    }));
  }, [categories]);

  // Dynamic Social Showcase driven by newest / featured catalog items
  const socialItems = useMemo(() => {
    return allProducts.slice(0, 4).map((p) => ({
      handle: '@modave.in',
      label: p.name,
      image: p.image_url,
      to: `/product/${p.slug}`,
    }));
  }, [allProducts]);

  const currentSlide = heroSlides[slideIdx] || null;

  return (
    <div className="bg-white">
      {/* 1. Dynamic Hero Carousel driven directly from Featured Products */}
      <section className="relative bg-[#FAF5F2] border-b border-[#E5E5E5] overflow-hidden">
        {loading || !currentSlide ? (
          <div className="max-w-[1440px] mx-auto h-[460px] lg:h-[540px] bg-[#EDEDED] animate-pulse" />
        ) : (
          <>
            <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 items-stretch min-h-[460px] lg:min-h-[540px]">
              <div
                key={`hero-copy-${slideIdx}`}
                className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 flex flex-col justify-center space-y-5 animate-hero-up z-10"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C65336]">
                  {currentSlide.kicker}
                </p>
                <h1 className="text-3xl sm:text-5xl font-light uppercase tracking-[0.04em] leading-[1.08] text-black">
                  {currentSlide.title}
                </h1>
                <p className="text-sm font-light text-black/75 max-w-md leading-relaxed">
                  {currentSlide.subtitle}
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-xl font-bold text-[#D33C3A]">
                    {formatINR(currentSlide.price)}
                  </span>
                  {currentSlide.compareAtPrice &&
                    currentSlide.compareAtPrice > currentSlide.price && (
                      <span className="text-sm text-black/45 line-through">
                        {formatINR(currentSlide.compareAtPrice)}
                      </span>
                    )}
                </div>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={currentSlide.ctaTo}
                    className="px-7 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#C65336] transition"
                  >
                    {currentSlide.ctaLabel}
                  </Link>
                  <Link
                    to="/shop"
                    className="px-6 py-3.5 border border-black text-black text-xs font-bold uppercase tracking-[0.16em] hover:bg-black hover:text-white transition"
                  >
                    Explore All ({allProducts.length})
                  </Link>
                </div>
              </div>

              <div
                key={`hero-img-${slideIdx}`}
                className="lg:col-span-6 relative h-80 sm:h-[440px] lg:h-[540px] bg-[#F8F8F8] overflow-hidden animate-fade-in"
              >
                <img
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)
                  }
                  aria-label="Previous slide"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-black hover:text-white border border-black/15 flex items-center justify-center transition cursor-pointer z-20"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % heroSlides.length)}
                  aria-label="Next slide"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-black hover:text-white border border-black/15 flex items-center justify-center transition cursor-pointer z-20"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                  {heroSlides.map((s, idx) => (
                    <button
                      key={s.ctaTo}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1 transition-all cursor-pointer ${
                        idx === slideIdx ? 'w-10 bg-black' : 'w-5 bg-black/25 hover:bg-black/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>

      {/* 2. Dynamic SHOP BY CATEGORY Hairline Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="mb-5">
          <h2 className="text-xl sm:text-2xl uppercase tracking-[0.14em] text-black inline-block pb-1 border-b-2 border-[#C65336]">
            <span className="font-light">Shop By </span>
            <span className="font-bold">Category</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E5E5E5]">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative border-r border-b border-[#E5E5E5] bg-white overflow-hidden"
            >
              <div className="aspect-[3/4] bg-[#F8F8F8] overflow-hidden">
                <img
                  src={cat.preview_image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
              </div>
              <div className="px-3.5 py-3 flex items-center justify-between gap-2 bg-white border-t border-[#E5E5E5]">
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm font-bold uppercase tracking-[0.1em] text-black group-hover:text-[#C65336] transition truncate">
                    {cat.name}
                  </span>
                  <span className="block text-[11px] font-light text-black/55">
                    {cat.product_count} {cat.product_count === 1 ? 'Style' : 'Styles'}
                  </span>
                </div>
                {cat.highlight_badge && (
                  <span className="border border-[#C65336] text-[#C65336] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest shrink-0">
                    {cat.highlight_badge}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-5 text-center">
          <Link
            to="/shop"
            className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-black border-b border-black pb-0.5 hover:text-[#C65336] hover:border-[#C65336] transition"
          >
            Shop All {allProducts.length} Styles
          </Link>
        </div>
      </section>

      {/* 3. Dynamic 3-Up Editorial Lookbook Spread */}
      {lookbookPanels.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-white border border-[#E5E5E5]">
            {lookbookPanels.map((panel) => (
              <Link
                key={panel.title}
                to={panel.to}
                className="group relative aspect-[4/5] bg-[#F8F8F8] overflow-hidden"
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex flex-col justify-end p-6 text-white">
                  <p className="text-lg sm:text-xl font-bold uppercase tracking-[0.14em]">
                    {panel.title}
                  </p>
                  <p className="text-xs font-light text-white/85 mt-1">{panel.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Dynamic TRENDING NOW — Live Database Tabbed Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-light uppercase tracking-[0.16em] text-black">
            Trending <strong className="font-bold">Now</strong>
          </h2>

          <div className="flex flex-wrap items-center gap-5 border-b border-[#E5E5E5]">
            {dynamicTabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-xs uppercase tracking-[0.12em] border-b-2 transition cursor-pointer ${
                    active
                      ? 'border-black font-bold text-black'
                      : 'border-transparent font-light text-black/60 hover:text-black'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-2">
                <div className="aspect-[3/4] bg-[#EDEDED] animate-pulse" />
                <div className="h-3.5 w-3/4 bg-[#EDEDED] animate-pulse" />
                <div className="h-3.5 w-1/3 bg-[#EDEDED] animate-pulse" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="p-6 bg-[#FAF5F2] border border-[#E5E5E5] text-sm text-black/75">
            {loadError}
          </div>
        ) : (
          <div
            key={activeTab}
            className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 animate-fade-in"
          >
            {filteredTrending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Dynamic Community Lookbook (@modave.in) */}
      {socialItems.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div className="flex items-end justify-between gap-4 border-b border-[#E5E5E5] pb-3 mb-6">
            <h2 className="text-lg sm:text-xl uppercase tracking-[0.16em] text-black">
              <span className="font-light">Styled On </span>
              <span className="font-bold">@modave.in</span>
            </h2>
            <a
              href="https://instagram.com/modave.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-[#C65336] transition"
            >
              <Instagram className="w-3.5 h-3.5" /> Follow
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {socialItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group relative aspect-[3/4] bg-[#F8F8F8] overflow-hidden"
              >
                <img
                  src={item.image}
                  alt={item.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 text-white">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/80">
                    {item.handle}
                  </p>
                  <p className="text-sm font-medium mt-0.5 truncate">{item.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
