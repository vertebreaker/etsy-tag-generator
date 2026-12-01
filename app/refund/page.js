import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Refund Policy | Etsy SEO Suite',
  description: 'Clear, fair refund policy for the Etsy SEO Full Listing Rewrite Pass.',
};

export default function RefundPage() {
  return (
    <main id="main-workspace" className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-terracotta-700 hover:text-terracotta-600 py-2 min-h-[44px]"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to Etsy SEO Suite</span>
      </Link>

      <h1 className="text-3xl font-extrabold text-ink tracking-tight mt-2 mb-1.5">Refund Policy</h1>
      <p className="text-xs font-mono text-muted mb-8">Effective Date: November 2026</p>

      <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6 text-sm text-ink leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">1. Transparent Digital Delivery</h2>
          <p className="text-muted">
            We provide a free Tag Generator, 25 free category tag banks, and a free Listing Audit tool so you can evaluate output quality before purchasing. The <strong className="text-ink">Full Listing Rewrite Pass ($9.99 USD)</strong> delivers your custom 140-character title, 13 compliant tags, and plain-text description immediately upon payment verification.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">2. When Refunds Are Issued</h2>
          <p className="text-muted">
            If a technical error prevents your paid rewrite from generating, if you were accidentally charged twice for the same session, or if the delivered output fails to meet the stated character specifications (140-character title limit and 20-character tag limit) and we cannot resolve it promptly, we will issue a full refund within 7 days of purchase.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ink mb-1.5">3. How to Request a Refund</h2>
          <p className="text-muted">
            Email your Dodo Payments receipt or Payment ID (<code className="font-mono text-xs bg-canvas px-1.5 py-0.5 rounded border border-border">pay_...</code>) within 7 days of purchase to{' '}
            <a href="mailto:creatiwitty086@gmail.com" className="text-terracotta-700 font-semibold underline">
              creatiwitty086@gmail.com
            </a>{' '}
            and we will process your request promptly.
          </p>
        </section>
      </div>
    </main>
  );
}