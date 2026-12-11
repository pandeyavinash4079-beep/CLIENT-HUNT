import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#E5E3DD] pb-6 mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
          Data Protection
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#666666] mt-2">
          Last Updated: December 11, 2026 · MODAVÉ Retail India
        </p>
      </div>

      <div className="space-y-8 text-sm text-[#444444] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            1. Information We Collect
          </h2>
          <p>
            When you register, save an address, or place an order on MODAVÉ, we collect only the
            details necessary to fulfill your shopping experience: full name, email address, mobile
            number, delivery address, and itemized order history.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            2. How We Protect Your Credentials
          </h2>
          <p>
            Customer passwords are never stored in plain text. All passwords are salted and hashed
            using <code>bcryptjs</code> before persistence, and authentication sessions rely on
            signed HTTP-only cookies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            3. Session Cookies &amp; Shopping Bag Continuity
          </h2>
          <p>
            MODAVÉ uses essential first-party session cookies to retain items in your shopping bag
            across page reloads and seamlessly merge guest bags into your customer account when you
            sign in.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            4. Managing Your Data
          </h2>
          <p>
            You can review or update your personal details and saved shipping address anytime from
            your{' '}
            <Link to="/profile" className="text-[#111111] underline font-medium">
              Profile &amp; Preferences
            </Link>{' '}
            page, or contact us at{' '}
            <a href="mailto:care@modave.in" className="text-[#111111] underline font-medium">
              care@modave.in
            </a>
            . Also review our{' '}
            <Link to="/terms" className="text-[#111111] underline font-medium">
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
