import { Link } from 'react-router-dom';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#E5E3DD] pb-6 mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
          Legal &amp; Store Policies
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-[#666666] mt-2">
          Effective Date: December 11, 2026 · MODAVÉ Retail India
        </p>
      </div>

      <div className="space-y-8 text-sm text-[#444444] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            1. Overview &amp; Acceptance
          </h2>
          <p>
            Welcome to <strong>MODAVÉ</strong> (&ldquo;Wear Your Style. Define Your Identity.&rdquo;).
            By creating an account, browsing our collections, or placing an order on this
            platform, you agree to these Terms &amp; Conditions and our{' '}
            <Link to="/privacy" className="text-[#111111] underline font-medium">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            2. Account Security &amp; Eligibility
          </h2>
          <p>
            Customers must provide accurate contact, billing, and shipping details. You are
            responsible for safeguarding your password and all activity under your account.
            Passwords are stored using salted cryptographic hashing, and session cookies are
            protected via HTTP-only flags.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            3. Pricing, Taxes &amp; Promotional Offers
          </h2>
          <p>
            All product prices are listed in Indian Rupees (INR ₹) inclusive of applicable taxes.
            Promotional codes such as <strong>MODAVE20</strong> (20% off orders ₹1,500+, capped at
            ₹2,000) and <strong>STYLE10</strong> (10% off orders ₹999+) are validated server-side at
            checkout and cannot be combined unless explicitly stated.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            4. Inventory Accuracy &amp; Order Confirmation
          </h2>
          <p>
            Variant availability (colour and size) is verified in real time at both bag addition and
            order placement. Upon order confirmation, inventory is reserved atomically and a
            unique receipt reference (<code>MDV-YYYYMMDD-XXXX</code>) is recorded in your{' '}
            <Link to="/orders" className="text-[#111111] underline font-medium">
              Order History
            </Link>
            .
          </p>
        </section>

        <section id="shipping" className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            5. Shipping, Delivery &amp; 14-Day Exchanges
          </h2>
          <p>
            Orders above <strong>₹1,999</strong> (after promo discounts) qualify for complimentary
            express shipping across India; standard shipping below ₹1,999 is billed at a flat ₹99.
            Unworn garments with original tags may be exchanged within 14 days of delivery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            6. Payment Methods
          </h2>
          <p>
            MODAVÉ supports UPI, Credit/Debit Cards, and Cash on Delivery (COD). Note that online
            payment options in this storefront operate as simulated authorizations for project
            demonstration and evaluation.
          </p>
        </section>

        <section className="space-y-2 pt-4 border-t border-[#E5E3DD]">
          <h2 className="text-base font-semibold uppercase tracking-[0.1em] text-[#111111]">
            7. Contact Us
          </h2>
          <p>
            For order support or policy questions, reach our care desk at{' '}
            <a href="mailto:care@modave.in" className="text-[#111111] underline font-medium">
              care@modave.in
            </a>{' '}
            or connect with us on Instagram at{' '}
            <a
              href="https://instagram.com/modave.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#111111] underline font-medium"
            >
              @modave.in
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
