'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { DodoPayments } from 'dodopayments-checkout';
import {
  Sparkles,
  Copy,
  Check,
  Search,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Zap,
  ShieldAlert,
  RefreshCw,
  Tag,
  CheckCircle,
  ChevronDown,
} from 'lucide-react';
import niches from '../data/niches.json';

export default function EtsySeoSuite({ nicheData = null }) {
  const searchParams = useSearchParams();

  // Tab State: 'generate' or 'audit'
  const [activeTab, setActiveTab] = useState('generate');

  // Generator State (pre-filled if viewing a niche page)
  const [productTitle, setProductTitle] = useState(nicheData?.sampleProduct || '');
  const [features, setFeatures] = useState(nicheData?.sampleFeatures || '');
  const [tone, setTone] = useState('Warm & Aesthetic');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [generateError, setGenerateError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Audit State
  const [auditTitle, setAuditTitle] = useState('');
  const [auditTagsInput, setAuditTagsInput] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [auditError, setAuditError] = useState('');

  // Dodo Payments Checkout & Paid Unlock State
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [paidLoading, setPaidLoading] = useState(false);
  const [paidResult, setPaidResult] = useState(null);
  const [paidError, setPaidError] = useState('');
  const [isPaidSession, setIsPaidSession] = useState(false);
  const [verifiedPaymentId, setVerifiedPaymentId] = useState('');
  const [manualPaidTitle, setManualPaidTitle] = useState('');
  const [manualPaidTags, setManualPaidTags] = useState('');

  // Initialize Dodo Payments Overlay SDK
  useEffect(() => {
    const mode = process.env.NEXT_PUBLIC_DODO_MODE === 'live' ? 'live' : 'test';
    try {
      DodoPayments.Initialize({
        mode,
        displayType: 'overlay',
        onEvent: (event) => {
          if (event?.event_type === 'checkout.closed') {
            setCheckoutLoading(false);
          }
          if (event?.event_type === 'checkout.error') {
            setCheckoutLoading(false);
          }
        },
      });
    } catch (err) {
      console.error('DodoPayments SDK init error:', err);
    }
  }, []);

  // Trigger server-verified paid rewrite engine
  const runVerifiedPaidRewrite = async (paymentId, targetTitle, targetTags) => {
    if (!paymentId || !targetTitle || !targetTitle.trim()) return;

    setPaidLoading(true);
    setPaidError('');
    try {
      const res = await fetch('/api/unlock-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId,
          productTitle: targetTitle.trim(),
          existingTags: targetTags ? targetTags.trim() : '',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPaidResult(data);
      } else {
        setPaidError(data.error || 'Could not verify payment session.');
      }
    } catch (err) {
      console.error('Verified rewrite failed:', err);
      setPaidError('Network error while unlocking your rewrite. Please try again.');
    } finally {
      setPaidLoading(false);
    }
  };

  // Detect post-payment redirect (?payment_id=...&status=succeeded)
  useEffect(() => {
    const paymentId = searchParams.get('payment_id');
    const status = searchParams.get('status');

    if (paymentId && (!status || status === 'succeeded')) {
      setIsPaidSession(true);
      setVerifiedPaymentId(paymentId);

      const storedTitle =
        typeof window !== 'undefined' ? localStorage.getItem('last_audited_title') : null;
      const storedTags =
        typeof window !== 'undefined' ? localStorage.getItem('last_audited_tags') : null;

      if (storedTitle && storedTitle.trim()) {
        setManualPaidTitle(storedTitle.trim());
        setManualPaidTags(storedTags || '');
        runVerifiedPaidRewrite(paymentId, storedTitle, storedTags);
      }
    }
  }, [searchParams]);

  // Open Dodo Payments Overlay Modal ($9.99 One-Time Pass)
  const handleOpenDodoCheckout = async () => {
    const activeTitle = auditTitle.trim() || productTitle.trim() || nicheData?.sampleProduct || '';
    const activeTags = auditTagsInput.trim() || (nicheData?.tags ? nicheData.tags.join(', ') : '');

    if (typeof window !== 'undefined' && activeTitle) {
      localStorage.setItem('last_audited_title', activeTitle);
      localStorage.setItem('last_audited_tags', activeTags);
    }

    setCheckoutLoading(true);
    setCheckoutError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productTitle: activeTitle,
          returnPath: typeof window !== 'undefined' ? window.location.pathname : '/',
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.checkoutUrl) {
        setCheckoutError(data.error || 'Unable to start checkout. Please try again.');
        setCheckoutLoading(false);
        return;
      }

      DodoPayments.Checkout.open({
        checkoutUrl: data.checkoutUrl,
      });
    } catch (err) {
      console.error('Checkout error:', err);
      setCheckoutError('Network error starting checkout. Please try again.');
      setCheckoutLoading(false);
    }
  };

  // Handler: Free Tag Generator
  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!productTitle.trim()) return;

    setLoading(true);
    setResult(null);
    setGenerateError('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productTitle, features, tone }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.title && data.title.length > 140) {
          data.title = data.title.slice(0, 140).trim();
          if (data.title.endsWith('|') || data.title.endsWith('-') || data.title.endsWith(',')) {
            data.title = data.title.slice(0, -1).trim();
          }
        }
        if (Array.isArray(data.tags)) {
          data.tags = data.tags.map((t) => t.trim()).slice(0, 13);
        }
        setResult(data);
      } else {
        setGenerateError(data.error || 'Generation failed. Please check your input and try again.');
      }
    } catch (err) {
      setGenerateError('Network error while generating tags. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Free SEO Audit
  const handleAudit = async (e) => {
    if (e) e.preventDefault();
    if (!auditTitle.trim()) return;

    setAuditLoading(true);
    setAuditResult(null);
    setAuditError('');

    if (typeof window !== 'undefined') {
      localStorage.setItem('last_audited_title', auditTitle.trim());
      localStorage.setItem('last_audited_tags', auditTagsInput.trim());
    }

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: auditTitle,
          tags: auditTagsInput,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAuditResult(data);
      } else {
        setAuditError(data.error || 'Audit analysis failed. Please try again.');
      }
    } catch (err) {
      setAuditError('Network error during audit. Please try again.');
    } finally {
      setAuditLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const fillSampleListing = () => {
    setProductTitle('Handmade Lavender Soy Candle in Amber Glass Jar');
    setFeatures('100% natural soy wax, braided cotton wick, 40hr burn time, housewarming gift');
    setTone('Warm & Aesthetic');
  };

  return (
    <main id="main-workspace" className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
      {/* Screen-reader live region for copy feedback */}
      <div className="sr-only" aria-live="polite">
        {copiedKey ? 'Copied to clipboard.' : ''}
      </div>

      {/* Breadcrumb on Niche Pages */}
      {nicheData && (
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-terracotta-600 font-medium transition-colors py-1">
            Etsy SEO Suite
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink font-semibold">{nicheData.nicheName} Tags</span>
        </nav>
      )}

      {/* Hero Header */}
      <header className="mb-8 sm:mb-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-terracotta-700 bg-terracotta-50 border border-terracotta-200 px-3 py-1 rounded-md mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta-600" aria-hidden="true" />
          <span>{nicheData ? `${nicheData.nicheName} tag bank` : 'Free seller utility — no account required'}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight leading-[1.12]">
          {nicheData ? nicheData.title : 'Etsy SEO Listing & Tag Suite'}
        </h1>

        <p className="text-muted text-base sm:text-lg mt-3.5 leading-relaxed max-w-2xl">
          {nicheData
            ? nicheData.introText
            : 'Build 13 algorithm-compliant Etsy tags under 20 characters or audit your live listing to catch character overages and repeated root words.'}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-muted">
          <span>Max 13 tag slots</span>
          <span>Strict ≤ 20 chars/tag</span>
          <span>140-char title limit</span>
        </div>
      </header>

      {/* Pre-Verified Niche Tag Bank (Shown on /tags/[slug] pages) */}
      {nicheData && (
        <section
          aria-labelledby="niche-bank-heading"
          className="bg-surface border border-border rounded-xl p-5 sm:p-7 mb-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-terracotta-600 shrink-0" aria-hidden="true" />
                <h2 id="niche-bank-heading" className="text-base sm:text-lg font-bold text-ink">
                  13 Pre-Verified Etsy Tags for {nicheData.nicheName}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted mt-1">
                Every phrase is strictly 20 characters or fewer and formatted for direct pasting into Etsy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(nicheData.tags.join(', '), 'niche_bank')}
              className="bg-terracotta-600 hover:bg-terracotta-700 active:translate-y-px text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg inline-flex items-center justify-center gap-2 transition-all min-h-[44px] shrink-0"
            >
              {copiedKey === 'niche_bank' ? <Check size={16} /> : <Copy size={16} />}
              {copiedKey === 'niche_bank' ? 'Copied all 13 tags' : 'Copy all 13 tags (,)'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 my-5">
            {nicheData.tags.map((tag, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => copyToClipboard(tag, `niche_tag_${idx}`)}
                aria-label={`Copy tag ${tag}, ${tag.length} of 20 characters`}
                className="bg-canvas hover:bg-terracotta-50 text-ink border border-border hover:border-terracotta-200 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg inline-flex items-center gap-2 transition-colors min-h-[40px]"
              >
                <span>{tag}</span>
                <span className="text-xs font-mono tabular-nums text-muted">
                  {tag.length}/20
                </span>
                {copiedKey === `niche_tag_${idx}` && (
                  <Check size={14} className="text-emerald-700 shrink-0" />
                )}
              </button>
            ))}
          </div>

          <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-lg flex items-start gap-3 text-xs sm:text-sm text-amber-950">
            <AlertTriangle size={16} className="text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <span className="font-bold">Common {nicheData.nicheName} SEO mistake: </span>
              {nicheData.commonMistake}
            </p>
          </div>
        </section>
      )}

      {/* Paid Auto-Delivery Screen */}
      {isPaidSession && (
        <section
          aria-labelledby="paid-pass-heading"
          className="bg-emerald-50/90 border-2 border-emerald-600 rounded-xl p-5 sm:p-7 mb-10"
        >
          <div className="flex items-start gap-3.5 mb-5">
            <span className="p-2.5 bg-emerald-700 text-white rounded-lg shrink-0">
              <Zap size={20} />
            </span>
            <div>
              <h2 id="paid-pass-heading" className="text-lg sm:text-xl font-bold text-emerald-950">
                Full Listing Rewrite Pass Active
              </h2>
              <p className="text-xs sm:text-sm text-emerald-900 mt-0.5 font-mono">
                Payment verified: {verifiedPaymentId}
              </p>
            </div>
          </div>

          {paidError && (
            <div role="alert" className="mb-4 p-3.5 bg-red-50 border border-red-300 rounded-lg text-xs sm:text-sm text-red-900 flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-red-700 shrink-0 mt-0.5" />
              <span>{paidError}</span>
            </div>
          )}

          {paidLoading ? (
            <div className="py-8 text-center text-emerald-950 font-semibold text-sm flex items-center justify-center gap-2.5">
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-emerald-700 border-t-transparent" />
              Building your 140-character title, 13 compliant tags, and plain-text description...
            </div>
          ) : paidResult ? (
            <div className="space-y-4">
              <div className="bg-surface p-4 rounded-lg border border-emerald-200">
                <div className="flex justify-between items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-semibold text-muted">
                    Optimized title ({paidResult.title?.length}/140 chars)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(paidResult.title, 'paid_title')}
                    className="text-emerald-800 hover:text-emerald-950 text-xs font-semibold inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded min-h-[36px]"
                  >
                    {copiedKey === 'paid_title' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'paid_title' ? 'Copied' : 'Copy title'}
                  </button>
                </div>
                <p className="text-ink font-medium text-sm sm:text-base">{paidResult.title}</p>
              </div>

              <div className="bg-surface p-4 rounded-lg border border-emerald-200">
                <div className="flex justify-between items-center gap-2 mb-2.5">
                  <span className="text-xs font-mono font-semibold text-muted">
                    13 high-intent tags (≤ 20 chars)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(paidResult.tags?.join(', '), 'paid_tags')}
                    className="text-emerald-800 hover:text-emerald-950 text-xs font-semibold inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded min-h-[36px]"
                  >
                    {copiedKey === 'paid_tags' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'paid_tags' ? 'Copied all' : 'Copy all (,)'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {paidResult.tags?.map((t, idx) => (
                    <span
                      key={idx}
                      className="bg-emerald-50 text-emerald-950 text-xs font-medium px-2.5 py-1 rounded border border-emerald-200 font-mono"
                    >
                      {t} ({t.length}/20)
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-surface p-4 rounded-lg border border-emerald-200">
                <div className="flex justify-between items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-semibold text-muted">Plain-text description</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(paidResult.description, 'paid_desc')}
                    className="text-emerald-800 hover:text-emerald-950 text-xs font-semibold inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded min-h-[36px]"
                  >
                    {copiedKey === 'paid_desc' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'paid_desc' ? 'Copied' : 'Copy description'}
                  </button>
                </div>
                <pre className="text-ink text-xs sm:text-sm font-sans whitespace-pre-wrap leading-relaxed">
                  {paidResult.description}
                </pre>
              </div>
            </div>
          ) : (
            <div className="bg-surface p-5 rounded-lg border border-emerald-200 space-y-3">
              <p className="text-sm font-semibold text-ink">
                Enter your item title and optional existing tags to generate your paid rewrite:
              </p>
              <div className="space-y-3">
                <div>
                  <label htmlFor="manual-paid-title" className="block text-xs font-semibold text-ink mb-1">
                    Product Title *
                  </label>
                  <input
                    id="manual-paid-title"
                    type="text"
                    placeholder="e.g. Handmade Sterling Silver Stacking Ring"
                    value={manualPaidTitle}
                    onChange={(e) => setManualPaidTitle(e.target.value)}
                    className="w-full border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink bg-canvas focus:bg-surface"
                  />
                </div>
                <div>
                  <label htmlFor="manual-paid-tags" className="block text-xs font-semibold text-ink mb-1">
                    Existing Tags or Materials (Optional)
                  </label>
                  <input
                    id="manual-paid-tags"
                    type="text"
                    placeholder="e.g. dainty silver ring, minimalist band, gift for her"
                    value={manualPaidTags}
                    onChange={(e) => setManualPaidTags(e.target.value)}
                    className="w-full border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink bg-canvas focus:bg-surface"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => runVerifiedPaidRewrite(verifiedPaymentId, manualPaidTitle, manualPaidTags)}
                  disabled={!manualPaidTitle.trim()}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
                >
                  <RefreshCw size={15} />
                  Generate full rewrite
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Primary Operate Workbench */}
      <section id="workspace" aria-label="Etsy SEO Workspace" className="bg-surface border border-border rounded-xl overflow-hidden">
        {/* Accessible Tab Switcher */}
        <div role="tablist" aria-label="Workspace mode" className="grid grid-cols-2 border-b border-border bg-canvas/60">
          <button
            type="button"
            role="tab"
            id="tab-generate"
            aria-selected={activeTab === 'generate'}
            aria-controls="panel-generate"
            onClick={() => setActiveTab('generate')}
            className={`py-3.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors min-h-[48px] ${
              activeTab === 'generate'
                ? 'bg-surface text-ink border-terracotta-600'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <Sparkles size={16} className={activeTab === 'generate' ? 'text-terracotta-600' : ''} aria-hidden="true" />
            <span>Tag Generator</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-audit"
            aria-selected={activeTab === 'audit'}
            aria-controls="panel-audit"
            onClick={() => setActiveTab('audit')}
            className={`py-3.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors min-h-[48px] ${
              activeTab === 'audit'
                ? 'bg-surface text-ink border-terracotta-600'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <Search size={16} className={activeTab === 'audit' ? 'text-terracotta-600' : ''} aria-hidden="true" />
            <span>Audit Listing</span>
          </button>
        </div>

        {/* TAB 1: TAG GENERATOR PANEL */}
        {activeTab === 'generate' && (
          <div id="panel-generate" role="tabpanel" aria-labelledby="tab-generate" className="p-5 sm:p-8">
            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="gen-product-title" className="block text-sm font-semibold text-ink">
                    Product name or core item <span className="text-terracotta-600">*</span>
                  </label>
                  {!productTitle && (
                    <button
                      type="button"
                      onClick={fillSampleListing}
                      className="text-xs font-semibold text-terracotta-700 hover:text-terracotta-600 underline underline-offset-2"
                    >
                      Fill sample item
                    </button>
                  )}
                </div>
                <input
                  id="gen-product-title"
                  type="text"
                  required
                  placeholder="e.g. Handmade Lavender Soy Candle in Amber Jar"
                  value={productTitle}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setProductTitle(e.target.value)}
                  className="w-full border border-border rounded-lg px-4 py-3 text-ink bg-canvas focus:bg-surface text-sm sm:text-base transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gen-features" className="block text-sm font-semibold text-ink mb-1.5">
                    Key features or materials
                  </label>
                  <input
                    id="gen-features"
                    type="text"
                    placeholder="e.g. 100% soy wax, cotton wick, 40hr burn"
                    value={features}
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setFeatures(e.target.value)}
                    className="w-full border border-border rounded-lg px-4 py-3 text-ink bg-canvas focus:bg-surface text-sm transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="gen-tone" className="block text-sm font-semibold text-ink mb-1.5">
                    Listing tone
                  </label>
                  <div className="relative">
                    <select
                      id="gen-tone"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="w-full appearance-none border border-border rounded-lg px-4 py-3 pr-10 text-ink bg-canvas focus:bg-surface text-sm cursor-pointer transition-colors"
                    >
                      <option>Warm & Aesthetic</option>
                      <option>Minimalist & Modern</option>
                      <option>Luxury & Artisanal</option>
                      <option>Gift & Holiday Focused</option>
                    </select>
                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                  </div>
                </div>
              </div>

              {generateError && (
                <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs sm:text-sm text-red-900 flex items-start gap-2.5">
                  <AlertTriangle size={16} className="text-red-700 shrink-0 mt-0.5" />
                  <span>{generateError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-terracotta-600 hover:bg-terracotta-700 active:translate-y-px text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px] text-sm sm:text-base"
              >
                {loading ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Generating 13 compliant tags...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={17} aria-hidden="true" />
                    <span>Generate Etsy listing & 13 tags</span>
                  </>
                )}
              </button>
            </form>

            {/* Generator Output */}
            {result && (
              <div className="mt-8 pt-8 border-t border-border space-y-6">
                <div>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <span className="text-xs font-mono font-semibold text-muted">
                      Optimized title ({result.title?.length || 0} / 140 chars)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(result.title, 'title')}
                      className="text-terracotta-700 hover:text-terracotta-600 text-xs font-semibold inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-terracotta-50 transition-colors min-h-[36px]"
                    >
                      {copiedKey === 'title' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedKey === 'title' ? 'Copied title' : 'Copy title'}
                    </button>
                  </div>
                  <p className="text-ink font-medium text-sm sm:text-base bg-canvas p-4 rounded-lg border border-border leading-relaxed">
                    {result.title}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2.5">
                    <span className="text-xs font-mono font-semibold text-muted">
                      13 Etsy SEO tags ({result.tags?.length || 0} / 13 slots)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(result.tags?.join(', '), 'tags')}
                      className="bg-terracotta-50 hover:bg-terracotta-100 text-terracotta-700 text-xs font-semibold px-3 py-2 rounded-lg inline-flex items-center gap-1.5 border border-terracotta-200 transition-colors min-h-[40px]"
                    >
                      {copiedKey === 'tags' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedKey === 'tags' ? 'Copied with commas' : 'Copy all with commas (,)'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.tags?.map((tag, idx) => {
                      const isOverLimit = tag.length > 20;
                      return (
                        <span
                          key={idx}
                          className={`border text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg inline-flex items-center gap-2 ${
                            isOverLimit
                              ? 'bg-red-50 text-red-900 border-red-300'
                              : 'bg-canvas text-ink border-border'
                          }`}
                        >
                          <span>{tag}</span>
                          <span
                            className={`text-xs font-mono tabular-nums ${
                              isOverLimit ? 'text-red-700 font-bold' : 'text-muted'
                            }`}
                          >
                            {tag.length}/20
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <span className="text-xs font-mono font-semibold text-muted">Plain-text description</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(result.description, 'desc')}
                      className="text-terracotta-700 hover:text-terracotta-600 text-xs font-semibold inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-terracotta-50 transition-colors min-h-[36px]"
                    >
                      {copiedKey === 'desc' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedKey === 'desc' ? 'Copied description' : 'Copy description'}
                    </button>
                  </div>
                  <pre className="text-ink text-xs sm:text-sm font-sans whitespace-pre-wrap bg-canvas p-4 rounded-lg border border-border leading-relaxed">
                    {result.description}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AUDIT LISTING PANEL */}
        {activeTab === 'audit' && (
          <div id="panel-audit" role="tabpanel" aria-labelledby="tab-audit" className="p-5 sm:p-8">
            <form onSubmit={handleAudit} className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="audit-title" className="block text-sm font-semibold text-ink">
                    Current Etsy listing title <span className="text-terracotta-600">*</span>
                  </label>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      auditTitle.length > 140 ? 'text-red-700 font-bold' : 'text-muted'
                    }`}
                  >
                    {auditTitle.length} / 140 chars
                  </span>
                </div>
                <input
                  id="audit-title"
                  type="text"
                  required
                  placeholder="Paste your active listing title (up to 140 characters)..."
                  value={auditTitle}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setAuditTitle(e.target.value)}
                  className="w-full border border-border rounded-lg px-4 py-3 text-ink bg-canvas focus:bg-surface text-sm sm:text-base transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="audit-tags" className="block text-sm font-semibold text-ink">
                    Listing tags (separated by commas)
                  </label>
                  <span className="text-xs font-mono text-muted">13 slots • ≤ 20 chars each</span>
                </div>
                <textarea
                  id="audit-tags"
                  rows={3}
                  placeholder="e.g. handmade candle, soy wax, lavender gift, cozy decor..."
                  value={auditTagsInput}
                  onChange={(e) => setAuditTagsInput(e.target.value)}
                  className="w-full border border-border rounded-lg px-4 py-3 text-ink bg-canvas focus:bg-surface text-sm transition-colors"
                />
              </div>

              {auditError && (
                <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs sm:text-sm text-red-900 flex items-start gap-2.5">
                  <AlertTriangle size={16} className="text-red-700 shrink-0 mt-0.5" />
                  <span>{auditError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={auditLoading}
                className="w-full sm:w-auto bg-ink hover:bg-zinc-800 active:translate-y-px text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px] text-sm sm:text-base"
              >
                {auditLoading ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Running diagnostic...</span>
                  </>
                ) : (
                  <>
                    <Search size={17} aria-hidden="true" />
                    <span>Run free Etsy SEO audit</span>
                  </>
                )}
              </button>
            </form>

            {/* Audit Results */}
            {auditResult && (
              <div className="mt-8 pt-8 border-t border-border space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-ink">Etsy SEO Health Report</h2>
                    <p className="text-xs sm:text-sm text-muted mt-0.5">
                      Deterministic check against Etsy character limits and slot rules
                    </p>
                  </div>
                  <div className="flex items-center gap-3.5">
                    <div className="sm:text-right">
                      <div className="text-xs font-mono text-muted">Health score</div>
                      <div className="text-xs font-semibold text-ink">
                        {auditResult.healthScore >= 80
                          ? 'Good standing'
                          : auditResult.healthScore >= 50
                          ? 'Needs attention'
                          : 'Critical issues'}
                      </div>
                    </div>
                    <div
                      className={`h-14 w-14 rounded-xl flex items-center justify-center text-xl font-extrabold font-mono tabular-nums border-2 ${
                        auditResult.healthScore >= 80
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                          : auditResult.healthScore >= 50
                          ? 'bg-amber-50 text-amber-900 border-amber-500'
                          : 'bg-red-50 text-red-800 border-red-500'
                      }`}
                    >
                      {auditResult.healthScore}
                    </div>
                  </div>
                </div>

                {/* Critical Red Flags */}
                <div>
                  <h3 className="text-sm font-bold text-ink flex items-center gap-2 mb-3">
                    <ShieldAlert size={16} className="text-red-700" aria-hidden="true" />
                    <span>Critical issues detected ({auditResult.criticalFlags?.length || 0})</span>
                  </h3>

                  {auditResult.criticalFlags?.length === 0 ? (
                    <div className="p-4 bg-emerald-50 text-emerald-950 rounded-lg text-xs sm:text-sm border border-emerald-200">
                      No critical character or slot violations detected.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {auditResult.criticalFlags?.map((flag, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3.5 bg-red-50/80 border border-red-200 rounded-lg text-xs sm:text-sm text-red-950"
                        >
                          <AlertTriangle size={16} className="text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <p className="leading-relaxed">{flag.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Passed Checks */}
                {auditResult.passedChecks?.length > 0 && (
                  <div className="pt-5 border-t border-border">
                    <h3 className="text-sm font-bold text-ink flex items-center gap-2 mb-3">
                      <CheckCircle2 size={16} className="text-emerald-700" aria-hidden="true" />
                      <span>Passed checks</span>
                    </h3>
                    <ul className="space-y-2">
                      {auditResult.passedChecks.map((check, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink">
                          <span className="text-emerald-700 font-bold" aria-hidden="true">✓</span>
                          <span>{check}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Paid Rewrite Callout */}
                {auditResult.healthScore < 95 && (
                  <div className="p-5 sm:p-6 bg-ink rounded-xl text-white">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="inline-block bg-terracotta-600/30 text-orange-200 text-xs font-semibold px-2.5 py-0.5 rounded">
                          One-time pass — instant delivery
                        </span>
                        <h4 className="text-lg font-bold mt-2 text-white">
                          Full Listing Rewrite & Violation Fix
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-300 mt-1 max-w-lg leading-relaxed">
                          Get a front-loaded 140-character title, 13 compliant long-tail tags (≤20 chars), and a plain-text listing description tailored to your item.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenDodoCheckout}
                        disabled={checkoutLoading}
                        className="inline-flex items-center justify-center gap-2 bg-terracotta-600 hover:bg-terracotta-700 text-white px-5 py-3 rounded-lg font-semibold text-sm transition-colors shrink-0 disabled:opacity-50 min-h-[48px]"
                      >
                        <Zap size={16} aria-hidden="true" />
                        <span>{checkoutLoading ? 'Opening checkout...' : 'Unlock full rewrite ($9.99)'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* External Keyword Data Utility */}
                <div className="bg-canvas border border-border rounded-xl p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-mono font-semibold text-muted">External keyword data</span>
                      <h4 className="text-base font-bold text-ink mt-1">
                        Need historical search volume and competitor click data?
                      </h4>
                      <p className="text-xs sm:text-sm text-muted mt-1 max-w-xl leading-relaxed">
                        This audit verifies character limits and tag structure. For third-party monthly Etsy search volume estimates, inspect your tags on eRank.
                      </p>
                    </div>
                    <a
                      href="https://erank.com?fpr=etsyseo"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface hover:bg-zinc-100 border border-border text-ink text-xs sm:text-sm font-semibold rounded-lg transition-colors shrink-0 min-h-[44px]"
                    >
                      <span>Inspect on eRank</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Checkout Error Notice */}
      {checkoutError && (
        <div role="alert" className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-sm text-red-900 flex items-start gap-2.5">
          <AlertTriangle size={16} className="text-red-700 shrink-0 mt-0.5" />
          <span>{checkoutError}</span>
        </div>
      )}

      {/* Pricing Section */}
      <section id="pricing" aria-labelledby="pricing-heading" className="mt-16 pt-12 border-t border-border">
        <div className="max-w-2xl mb-8">
          <h2 id="pricing-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Simple, Transparent Pricing
          </h2>
          <p className="text-muted text-sm sm:text-base mt-1.5 leading-relaxed">
            Run the tag generator and listing diagnostic free as often as you need, or unlock a complete listing rewrite with a single one-time payment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Tier */}
          <div className="bg-surface p-6 sm:p-7 rounded-xl border border-border flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-semibold text-muted">Free utility</span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-ink">$0</span>
                <span className="text-xs text-muted">/ forever</span>
              </div>
              <p className="text-xs sm:text-sm text-muted mt-2.5 leading-relaxed">
                Core Etsy SEO tag generation and character compliance checking with no sign-up required.
              </p>
              <ul className="mt-6 space-y-3 text-xs sm:text-sm text-ink">
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>13 tag suggestions strictly ≤ 20 characters</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Deterministic Etsy listing character & slot audit</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>1-click comma-separated tag copying</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 pt-4 border-t border-border text-xs font-medium text-muted">
              Included automatically in the workspace above
            </div>
          </div>

          {/* Paid Pass */}
          <div className="bg-surface p-6 sm:p-7 rounded-xl border-2 border-terracotta-600 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-terracotta-700">
                  Full listing rewrite pass
                </span>
                <span className="bg-terracotta-50 text-terracotta-700 border border-terracotta-200 text-xs font-semibold px-2.5 py-0.5 rounded">
                  One-time payment
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-ink">$9.99</span>
                <span className="text-xs text-muted">USD • no recurring subscription</span>
              </div>
              <p className="text-xs sm:text-sm text-muted mt-2.5 leading-relaxed">
                Complete listing overhaul fixing title front-loading, tag character compliance, and keyword-rich plain-text description copy.
              </p>
              <ul className="mt-6 space-y-3 text-xs sm:text-sm text-ink">
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-terracotta-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Front-loaded 140-character optimized listing title</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-terracotta-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>13 non-repetitive long-tail tags (≤ 20 chars each)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-terracotta-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Ready-to-paste plain-text Etsy product description</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={handleOpenDodoCheckout}
              disabled={checkoutLoading}
              className="mt-8 w-full bg-terracotta-600 hover:bg-terracotta-700 active:translate-y-px text-white font-semibold py-3 px-5 rounded-lg text-sm inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50 min-h-[48px]"
            >
              <Zap size={16} aria-hidden="true" />
              <span>{checkoutLoading ? 'Opening checkout...' : 'Get full listing rewrite ($9.99)'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* SEO & Educational FAQ */}
      <section aria-labelledby="faq-heading" className="mt-16 pt-12 border-t border-border">
        <div className="max-w-2xl mb-8">
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Etsy SEO Reference & Frequently Asked Questions
          </h2>
          <p className="text-muted text-sm sm:text-base mt-1.5 leading-relaxed">
            How Etsy&apos;s search index evaluates titles, 20-character tags, and listing copy.
          </p>
        </div>

        <dl className="divide-y divide-border border-y border-border bg-surface rounded-xl px-5 sm:px-7">
          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              Why does this tool enforce 13 tags under 20 characters?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              Etsy allows a maximum of 13 tags per item, and each tag has a strict 20-character limit. Using all 13 slots gives your listing the maximum number of opportunities to match buyer searches across high-intent long-tail phrases.
            </dd>
          </div>

          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              What does the free Etsy SEO Audit evaluate?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              The audit scans for deterministic formatting issues: tags exceeding 20 characters, unfilled tag slots, repeated root words across tags, and titles that are either too brief or exceeding Etsy&apos;s 140-character limit.
            </dd>
          </div>

          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              Why does Etsy reject tags over 20 characters?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              When a tag exceeds 20 characters, Etsy&apos;s listing form prevents saving or clips the phrase, leaving your listing unindexed for those target keywords.
            </dd>
          </div>

          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              How do I rewrite an Etsy listing to improve search visibility?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              Focus on multi-word long-tail phrases that match specific buyer intent, place your primary product keywords in the first 40 characters of your title, and avoid repeating the exact same root word across every tag.
            </dd>
          </div>

          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              How does Etsy prioritize listing titles?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              The opening 30–40 characters of your listing title carry the highest visibility for mobile shoppers and search matching. This generator places your core item descriptors up front while staying under the 140-character limit.
            </dd>
          </div>

          <div className="py-5">
            <dt className="font-bold text-ink text-sm sm:text-base">
              Can I paste this output directly into Etsy?
            </dt>
            <dd className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5 max-w-3xl">
              Yes. Descriptions are generated in clean plain text without markdown symbols so they paste directly into Etsy&apos;s listing editor without manual reformatting.
            </dd>
          </div>
        </dl>
      </section>

      {/* Programmatic SEO Internal Linking Directory (Exact 5x5 Matrix on Desktop) */}
      <section id="categories" aria-labelledby="categories-heading" className="mt-16 pt-12 border-t border-border">
        <div className="max-w-2xl mb-6">
          <h2 id="categories-heading" className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Browse Free Etsy Tag Banks by Seller Category
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
            Explore pre-verified 13-tag lists (all ≤ 20 characters) tailored to 25 top Etsy product categories:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {niches.map((item) => {
            const isCurrent = nicheData?.slug === item.slug;
            return (
              <Link
                key={item.slug}
                href={`/tags/${item.slug}`}
                title={item.nicheName}
                className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors flex items-center justify-between gap-2 min-h-[44px] ${
                  isCurrent
                    ? 'bg-terracotta-600 text-white border-terracotta-600 font-semibold'
                    : 'bg-surface hover:bg-terracotta-50 text-ink hover:text-terracotta-700 border-border hover:border-terracotta-200'
                }`}
              >
                <span className="leading-snug">{item.nicheName}</span>
                <span className={`text-[11px] font-mono tabular-nums shrink-0 ${isCurrent ? 'text-orange-100' : 'text-muted'}`}>
                  13
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}