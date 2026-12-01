import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service | Etsy SEO Suite',
  description: 'Terms of Service for Etsy Tag Generator & SEO Listing Audit Tool.',
};

export default function TermsPage() {
  return (
    <main id="main-workspace" className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-terracotta-700 hover:text-terracotta-600 py-2 min-h-[44px]"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to Etsy SEO Suite</span>
      </Link>

      <h1 className="text-3xl font-extrabold text-ink tracking-tight mt-2 mb-1.5">Terms of Service</h1>
      <p className="text-xs font-mono text-muted mb-8">Effective Date: November 2026</p>

      <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6 text-sm text-ink leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">1. Service Scope</h2>
          <p className="text-muted">
            Etsy SEO Suite provides automated listing formatting, tag character validation (up to 13 tags at 20 characters each), and copy generation utilities for independent e-commerce sellers. We are an independent software utility and are not affiliated with, endorsed by, or sponsored by Etsy, Inc.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">2. Free & One-Time Paid Passes</h2>
          <p className="text-muted">
            The baseline tag generator, category tag banks, and listing character diagnostic are provided free of charge. The <strong className="text-ink">Full Listing Rewrite Pass ($9.99 USD)</strong> is a single, one-time digital utility purchase processed via our Merchant of Record, Dodo Payments, with no recurring subscription fees.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">3. Permissible Use & Seller Responsibility</h2>
          <p className="text-muted">
            You agree to use generated titles, tags, and descriptions solely for lawful, permissible products that comply with Etsy&apos;s Seller Policy and intellectual property laws. You remain responsible for reviewing all generated text before publishing to your shop.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">4. No Search Ranking Guarantees</h2>
          <p className="text-muted">
            Search placement and buyer conversion on third-party marketplaces depend on numerous external factors including photography, pricing, shop history, and buyer demand. While our tool formats listings according to published character and keyword guidelines, specific search rankings or sales volume cannot be guaranteed.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">5. Support & Contact</h2>
          <p className="text-muted">
            For order assistance or technical inquiries, contact us at{' '}
            <a href="mailto:creatiwitty086@gmail.com" className="text-terracotta-700 font-semibold underline">
              creatiwitty086@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}