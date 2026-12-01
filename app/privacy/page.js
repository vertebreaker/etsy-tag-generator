import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | Etsy SEO Suite',
  description: 'Privacy Policy detailing our stateless, zero-tracking architecture.',
};

export default function PrivacyPage() {
  return (
    <main id="main-workspace" className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-terracotta-700 hover:text-terracotta-600 py-2 min-h-[44px]"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to Etsy SEO Suite</span>
      </Link>

      <h1 className="text-3xl font-extrabold text-ink tracking-tight mt-2 mb-1.5">Privacy Policy</h1>
      <p className="text-xs font-mono text-muted mb-8">Effective Date: November 2026</p>

      <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6 text-sm text-ink leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">1. Stateless Architecture & Data Minimization</h2>
          <p className="text-muted">
            Etsy SEO Suite operates on a stateless architecture. We do not require user accounts, passwords, or Etsy shop OAuth logins, and we do not maintain a user database of your listing titles or tags.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">2. Local Browser Storage</h2>
          <p className="text-muted">
            When you run a listing audit, your browser temporarily stores your last audited title and tags in your own device&apos;s <code className="font-mono text-xs bg-canvas px-1.5 py-0.5 rounded border border-border">localStorage</code> solely so your listing context is preserved if you choose to unlock a Full Listing Rewrite Pass. You can clear this data at any time in your browser settings.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">3. Payment Processing (Dodo Payments)</h2>
          <p className="text-muted">
            All paid transactions are processed securely by Dodo Payments acting as Merchant of Record. We never receive, view, or store your credit card, debit card, or banking credentials on our servers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">4. Contact</h2>
          <p className="text-muted">
            For any privacy questions, email{' '}
            <a href="mailto:creatiwitty086@gmail.com" className="text-terracotta-700 font-semibold underline">
              creatiwitty086@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}