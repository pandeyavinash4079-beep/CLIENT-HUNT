import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Youtube, Share2 } from 'lucide-react';
import { api } from '../services/api';

export default function Footer() {
  const [categories, setCategories] = useState([]);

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

  return (
    <footer className="bg-[#FAF5F2] text-black border-t border-[#E5E5E5] mt-16 no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <span className="text-2xl font-bold tracking-[0.24em] text-black">MODAVÉ</span>
            <p className="text-[11px] tracking-[0.2em] uppercase text-black/60 mt-1">
              Wear Your Style. Define Your Identity.
            </p>
          </div>
          <p className="text-sm font-light text-black/75 max-w-md leading-relaxed">
            Contemporary street-tailored apparel, oversized silhouettes, denim, footwear, and
            everyday essentials curated dynamically.
          </p>

          <div className="pt-2 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/60">
              Follow MODAVÉ
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://instagram.com/modave.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MODAVÉ Instagram @modave.in"
                className="inline-flex items-center gap-2 text-xs font-medium text-black hover:text-[#C65336] transition"
              >
                <span className="w-8 h-8 rounded-full bg-[#C65336] text-white flex items-center justify-center">
                  <Instagram className="w-4 h-4" />
                </span>
                @modave.in
              </a>
              <a
                href="https://x.com/modaveofficial"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MODAVÉ X @modaveofficial"
                className="inline-flex items-center gap-2 text-xs font-medium text-black hover:text-[#C65336] transition"
              >
                <span className="w-8 h-8 rounded-full bg-[#C65336] text-white flex items-center justify-center">
                  <Share2 className="w-4 h-4" />
                </span>
                @modaveofficial
              </a>
              <a
                href="https://youtube.com/@modaveatelier"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MODAVÉ YouTube @modaveatelier"
                className="inline-flex items-center gap-2 text-xs font-medium text-black hover:text-[#C65336] transition"
              >
                <span className="w-8 h-8 rounded-full bg-[#C65336] text-white flex items-center justify-center">
                  <Youtube className="w-4 h-4" />
                </span>
                @modaveatelier
              </a>
              <a
                href="mailto:care@modave.in"
                className="inline-flex items-center gap-2 text-xs font-medium text-black hover:text-[#C65336] transition"
              >
                <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </span>
                care@modave.in
              </a>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-black mb-4">
            Categories
          </h4>
          <ul className="space-y-2.5 text-sm font-light text-black/80">
            <li>
              <Link to="/shop" className="hover:text-black hover:underline underline-offset-4">
                Shop All
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat.name}>
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="hover:text-black hover:underline underline-offset-4"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-black mb-4">
            Customer Account
          </h4>
          <ul className="space-y-2.5 text-sm font-light text-black/80">
            <li>
              <Link to="/cart" className="hover:text-black hover:underline underline-offset-4">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-black hover:underline underline-offset-4">
                Profile &amp; Address
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-black hover:underline underline-offset-4">
                Order History
              </Link>
            </li>
            <li>
              <Link to="/manage" className="hover:text-black hover:underline underline-offset-4">
                Catalog Studio
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-black hover:underline underline-offset-4">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-black mb-4">
            Policies
          </h4>
          <ul className="space-y-2.5 text-sm font-light text-black/80">
            <li>
              <Link to="/terms" className="hover:text-black hover:underline underline-offset-4">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-black hover:underline underline-offset-4">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                to="/terms#shipping"
                className="hover:text-black hover:underline underline-offset-4"
              >
                Shipping &amp; 14-Day Exchanges
              </Link>
            </li>
          </ul>
          <p className="mt-5 text-xs text-black/70 leading-relaxed">
            Launch Offer: <strong className="font-bold text-black">MODAVE20</strong> (20% off
            orders ₹1,500+)
          </p>
        </div>
      </div>

      <div className="border-t border-[#E5E5E5] py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-light text-black/60">
          <span>© {new Date().getFullYear()} MODAVÉ Retail India. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/terms" className="hover:text-black transition">
              Terms &amp; Conditions
            </Link>
            <span>·</span>
            <Link to="/privacy" className="hover:text-black transition">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
