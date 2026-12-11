import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  LogOut,
  Package,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, setDrawerOpen, showToast } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const loadCategories = useCallback(() => {
    api.products
      .categories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCategories();
    const handler = () => loadCategories();
    window.addEventListener('modave:catalog-updated', handler);
    return () => window.removeEventListener('modave:catalog-updated', handler);
  }, [loadCategories]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    setSearchOpen(false);
    if (q) {
      navigate(`/shop?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText('MODAVE20');
      setCopiedCode(true);
      showToast('Code MODAVE20 copied — apply in bag for 20% off.');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      showToast('Use code MODAVE20 at checkout for 20% off.');
    }
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    showToast('Signed out.', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 no-print bg-white">
      {/* Crisp Top Promo Strip */}
      <div className="bg-black text-white text-[11px] py-2 px-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center tracking-[0.06em]">
          <span className="font-light">
            FLAT <strong className="font-bold">20% OFF</strong> ORDERS ₹1,500+ · CODE:{' '}
            <strong className="font-bold tracking-widest">MODAVE20</strong> · FREE DELIVERY OVER
            ₹1,999
          </span>
          <button
            type="button"
            onClick={handleCopyPromo}
            className="inline-flex items-center gap-1 border border-white/40 px-2 py-0.5 text-[10px] uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition cursor-pointer"
          >
            {copiedCode ? (
              <>
                <Check className="w-3 h-3" /> Copied
              </>
            ) : (
              'Copy'
            )}
          </button>
        </div>
      </div>

      {/* Main 3-Zone Editorial Bar */}
      <nav className="border-b border-[#E5E5E5] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          {/* Left: Hamburger + Dynamic Categories */}
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1 -ml-1 text-black cursor-pointer shrink-0"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="hidden xl:flex items-center gap-5 text-[11px] uppercase tracking-[0.12em]">
              <NavLink
                to="/shop"
                end
                className={({ isActive }) =>
                  `py-1 border-b whitespace-nowrap transition ${
                    isActive
                      ? 'border-black font-bold text-black'
                      : 'border-transparent font-light text-black/75 hover:text-black'
                  }`
                }
              >
                Shop All
              </NavLink>
              {categories.slice(0, 4).map((cat) => (
                <Link
                  key={cat.name}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="py-1 font-light text-black/75 hover:text-black whitespace-nowrap transition"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Center: Bold Geometric Wordmark */}
          <div className="flex justify-center shrink-0">
            <Link to="/" className="text-center">
              <span className="block text-xl sm:text-2xl font-bold tracking-[0.26em] text-black">
                MODAVÉ
              </span>
            </Link>
          </div>

          {/* Right: Search, Catalog Studio (if signed in), Account, Bag */}
          <div className="flex items-center justify-end gap-3 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Toggle product search"
              className="p-1 text-black hover:text-[#C65336] transition cursor-pointer"
            >
              {searchOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Search className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 p-1 text-black hover:text-[#C65336] transition cursor-pointer"
                >
                  <User className="w-5 h-5" strokeWidth={1.5} />
                  <span className="hidden sm:inline text-xs font-medium uppercase tracking-wider max-w-[80px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-3 w-56 bg-white shadow-xl border border-[#E5E5E5] py-1.5 z-20 animate-slide-down">
                      <div className="px-4 py-2.5 border-b border-[#E5E5E5]">
                        <p className="text-xs font-bold uppercase tracking-wider text-black truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-black/60 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-wider text-black hover:bg-[#FAF5F2]"
                      >
                        <User className="w-4 h-4 text-black/60" />
                        Profile &amp; Address
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-wider text-black hover:bg-[#FAF5F2]"
                      >
                        <Package className="w-4 h-4 text-black/60" />
                        Order History
                      </Link>
                      <Link
                        to="/manage"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-wider text-[#C65336] font-semibold hover:bg-[#FAF5F2]"
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                        Catalog Studio
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-wider text-[#D33C3A] hover:bg-[#FAF5F2] transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                aria-label="Sign In"
                className="flex items-center gap-1.5 p-1 text-black hover:text-[#C65336] transition"
              >
                <User className="w-5 h-5" strokeWidth={1.5} />
                <span className="hidden sm:inline text-xs font-medium uppercase tracking-wider">
                  Sign In
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open shopping bag"
              className="relative p-1 text-black hover:text-[#C65336] transition cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              <span
                data-testid="cart-badge"
                className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C65336] text-white text-[10px] font-bold flex items-center justify-center"
              >
                {cart.item_count}
              </span>
            </button>
          </div>
        </div>

        {/* Slide-Down Search Panel */}
        {searchOpen && (
          <div className="border-t border-[#E5E5E5] bg-white px-4 sm:px-6 lg:px-8 py-4 animate-slide-down">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center border border-black"
            >
              <Search className="w-4 h-4 text-black/60 ml-3.5 shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="SEARCH SHIRTS, OVERSHIRTS, VARSITY, CARGO, SNEAKERS..."
                aria-label="Search products"
                className="flex-1 bg-transparent border-none outline-none px-3 py-3 text-xs tracking-wider text-black placeholder:text-black/45"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-black text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#C65336] transition cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-[#E5E5E5] bg-white px-4 py-4 space-y-4 animate-slide-down">
            <form onSubmit={handleSearchSubmit} className="flex items-center border border-black">
              <Search className="w-4 h-4 text-black/60 ml-3" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="bg-transparent border-none outline-none text-sm px-3 py-2.5 w-full"
              />
            </form>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 border border-[#E5E5E5] text-xs uppercase tracking-wider font-semibold text-black"
              >
                Shop All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 border border-[#E5E5E5] text-xs uppercase tracking-wider font-medium text-black truncate"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
            {user && (
              <div className="pt-2 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-4 text-xs uppercase tracking-wider font-semibold">
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                    Profile
                  </Link>
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>
                    Orders
                  </Link>
                  <Link to="/manage" onClick={() => setMobileMenuOpen(false)} className="text-[#C65336]">
                    Catalog Studio
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs uppercase tracking-wider text-[#D33C3A] font-semibold"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
