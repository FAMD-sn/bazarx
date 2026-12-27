import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Globe2,
  MessageSquare,
  Percent,
  Store,
} from '../components/BazarIcons';
import { Link } from 'react-router-dom';
import sellerHeroImg from '../assets/images/seller_landing_hero_1798140701071.jpg';
import { BrandMark } from '../components/BrandMark';
import { FlagIcon, flagCodeForLocale } from '../components/FlagIcon';
import { useApp } from '../lib/appContext';
import { pickLocalized } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { Locale } from '../lib/types';

const LANG_ITEMS: Array<{ code: Locale; short: string; label: string }> = [
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'tg', short: 'TG', label: 'Тоҷикӣ' },
  { code: 'uz-Latn', short: 'UZ', label: 'O‘zbekcha' },
  { code: 'uz-Cyrl', short: 'ЎЗ', label: 'Ўзбекча' },
  { code: 'en', short: 'EN', label: 'English' },
];

export function SellerLandingPage() {
  const { locale, setLocale, user, meta } = useApp();
  const ux = getUxCopy(locale);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isSellerOrAdmin = Boolean(
    user && (user.role === 'SELLER' || user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')
  );
  const primarySellerHref = isSellerOrAdmin ? '/seller' : '/auth?mode=register&role=SELLER';
  const signInHref = isSellerOrAdmin ? '/seller' : '/auth';

  const currentLang = LANG_ITEMS.find((l) => l.code === locale) || LANG_ITEMS[0];
  const plans = (meta?.plans || []).filter((p) => p.isActive);

  const benefitIcons = [Percent, MessageSquare, FileSpreadsheet, Globe2];

  const scrollToGuide = () => {
    const el = document.getElementById('guide');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] dark:bg-[#0D0D12] text-[#111111] dark:text-[#F5F5F7]">
      {/* Standalone Uzum Sellers-inspired Top Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#14141B]/95 backdrop-blur border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Guide button (desktop) / Back arrow (mobile) */}
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors"
              aria-label={ux.backToStorefront}
              title={ux.backToStorefront}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={scrollToGuide}
              className="hidden sm:inline-flex items-center h-9 px-3.5 rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {ux.sellerGuide}
            </button>
          </div>

          {/* Center: Brand mark + sellers wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 hover:opacity-85 transition-opacity"
          >
            <BrandMark className="h-8 w-8" />
            <div className="flex flex-col leading-none">
              <span className="text-[15px] font-extrabold tracking-tight text-[#111111] dark:text-white">
                bazarx
              </span>
              <span className="text-[11px] font-semibold text-[#6E737D] dark:text-white/60 tracking-wide">
                sellers
              </span>
            </div>
          </Link>

          {/* Right: Login, Become a seller, circular flag lang picker */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={signInHref}
              className="hidden md:inline-flex items-center h-9 px-3.5 rounded-xl bg-[#F0F1F4] dark:bg-white/[0.08] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#E4E6EB] dark:hover:bg-white/[0.14] transition-colors"
            >
              {isSellerOrAdmin ? ux.accountOpenSeller : ux.sellerSignIn.split(' ')[0]}
            </Link>
            <Link
              to={primarySellerHref}
              className="hidden sm:inline-flex items-center h-9 px-4 rounded-xl bg-[#111111] dark:bg-white text-[13px] font-semibold text-white dark:text-[#111111] hover:bg-[#2a2a2e] dark:hover:bg-white/90 transition-colors"
            >
              {isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller}
            </Link>

            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[12px] font-bold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-expanded={langOpen}
              >
                <FlagIcon code={flagCodeForLocale(locale)} size={16} />
                <span>{currentLang.short}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6E737D]" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] p-1.5 shadow-xl z-50">
                  {LANG_ITEMS.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLocale(item.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                        locale === item.code
                          ? 'bg-[#F0F1F4] dark:bg-white/10 text-[#111111] dark:text-white font-semibold'
                          : 'text-[#4B505A] dark:text-white/75 hover:bg-[#F5F5F7] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <FlagIcon code={flagCodeForLocale(item.code)} size={16} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-14">
        {/* Hero Banner (Uzum Sellers style) */}
        <section className="relative overflow-hidden rounded-[24px] bg-[#2C0E56] text-white min-h-[420px] sm:min-h-[480px] flex flex-col justify-between">
          <img
            src={sellerHeroImg}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_center] sm:object-right opacity-35 sm:opacity-100"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#230946] via-[#2C0E56]/88 to-[#2C0E56]/15 sm:via-[#2C0E56]/75 sm:to-transparent" />

          <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-1.5 text-[12px] font-semibold tracking-wide text-white/95 backdrop-blur-sm">
              <Store className="h-3.5 w-3.5" />
              {ux.slBadge}
            </span>

            <h1 className="text-[30px] sm:text-[42px] lg:text-[48px] font-extrabold leading-[1.08] tracking-tight text-white">
              {ux.slHeroTitle}
            </h1>

            <p className="text-[15px] sm:text-[17px] leading-relaxed text-white/85 max-w-xl">
              {ux.slHeroSub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={primarySellerHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-2xl bg-white text-[#111111] hover:bg-white/92 text-[15px] font-bold transition-colors"
              >
                {isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToGuide}
                className="inline-flex items-center justify-center h-12 px-5 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/18 text-[14px] font-semibold text-white backdrop-blur-sm transition-colors cursor-pointer sm:hidden"
              >
                {ux.sellerGuide}
              </button>
            </div>
          </div>

          {/* 4 Bottom Stat Counters */}
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-0 px-6 sm:px-10 lg:px-12 py-6 border-t border-white/12 bg-black/15 backdrop-blur-sm">
            {[
              { val: ux.slStat1Val, label: ux.slStat1Label },
              { val: ux.slStat2Val, label: ux.slStat2Label },
              { val: ux.slStat3Val, label: ux.slStat3Label },
              { val: ux.slStat4Val, label: ux.slStat4Label },
            ].map((stat, idx) => (
              <div
                key={stat.val}
                className={`space-y-1 ${idx > 0 ? 'md:border-l md:border-white/18 md:pl-6' : ''} ${idx < 3 ? 'md:pr-4' : ''}`}
              >
                <div className="text-[22px] sm:text-[26px] font-extrabold leading-none tracking-tight text-white tabular-nums">
                  {stat.val}
                </div>
                <div className="text-[12px] sm:text-[13px] leading-snug text-white/75">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="space-y-5">
          <h2 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white">
            {ux.slWhyTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ux.slBenefits.map((b, i) => {
              const Icon = benefitIcons[i % benefitIcons.length];
              return (
                <div
                  key={b.title}
                  className="mk-card rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] p-5 space-y-3"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C0E56]/[0.08] dark:bg-purple-500/20 text-[#4F1B85] dark:text-purple-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#111111] dark:text-white leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[#6E737D] dark:text-white/70">
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4 Steps */}
        <section className="space-y-5">
          <h2 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white">
            {ux.slStepTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ux.slSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] p-5 space-y-2.5"
              >
                <span className="inline-block font-mono text-[13px] font-bold text-[#4F1B85] dark:text-purple-300">
                  {s.step}
                </span>
                <h3 className="text-[16px] font-bold text-[#111111] dark:text-white leading-snug">
                  {s.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#6E737D] dark:text-white/70">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Plans (from live meta) */}
        {plans.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white">
              {ux.slPlanTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 space-y-4 ${
                    plan.code === 'PRO'
                      ? 'border-[#4F1B85] bg-[#2C0E56] text-white'
                      : 'border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] text-[#111111] dark:text-white'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="text-[12px] font-bold uppercase tracking-wider opacity-75">
                      {pickLocalized(plan.name, locale)}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-[28px] font-extrabold tabular-nums leading-none">
                        ${plan.priceUsdMonthly}
                      </span>
                      <span className="text-[12px] opacity-70">/mo</span>
                    </div>
                    <ul className="space-y-2 pt-1">
                      {(plan.features || []).slice(0, 4).map((feat, i) => (
                        <li key={i} className="flex items-start gap-2 text-[12px] leading-snug opacity-90">
                          <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-400" />
                          <span>{pickLocalized(feat, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={primarySellerHref}
                    className={`inline-flex items-center justify-center h-10 rounded-xl text-[13px] font-semibold transition-colors ${
                      plan.code === 'PRO'
                        ? 'bg-white text-[#111111] hover:bg-white/90'
                        : 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-[#2a2a2e] dark:hover:bg-white/90'
                    }`}
                  >
                    {isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller}
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Seller Guide / FAQ */}
        <section id="guide" className="scroll-mt-24 space-y-5">
          <h2 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white">
            {ux.slGuideTitle}
          </h2>
          <div className="space-y-2.5 max-w-3xl">
            {ux.slFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-[#111111] dark:text-white cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6E737D] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-[14px] leading-relaxed text-[#6E737D] dark:text-white/75 border-t border-black/[0.04] dark:border-white/[0.06] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-[24px] bg-[#111111] dark:bg-[#1C1C26] p-7 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-[24px] sm:text-[30px] font-extrabold tracking-tight leading-tight">
              {ux.slCtaBottomTitle}
            </h2>
            <p className="text-[14px] sm:text-[15px] text-white/75 leading-relaxed">
              {ux.slCtaBottomSub}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={primarySellerHref}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-white text-[#111111] hover:bg-white/92 text-[14px] font-bold transition-colors"
            >
              {isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center h-12 px-5 rounded-2xl border border-white/20 hover:bg-white/10 text-[14px] font-semibold text-white transition-colors"
            >
              {ux.backToStorefront}
            </Link>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#14141B] py-6">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#6E737D] dark:text-white/60">
          <div className="flex items-center gap-2">
            <BrandMark className="h-6 w-6" />
            <span className="font-semibold text-[#111111] dark:text-white">BAZARX Sellers</span>
            <span>· © {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="hover:text-[#111111] dark:hover:text-white transition-colors">
              {ux.backToStorefront}
            </Link>
            <button
              type="button"
              onClick={scrollToGuide}
              className="hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
            >
              {ux.sellerGuide}
            </button>
            <Link
              to={signInHref}
              className="hover:text-[#111111] dark:hover:text-white transition-colors"
            >
              {ux.sellerSignIn}
            </Link>
            <Link to="/legal" className="hover:text-[#111111] dark:hover:text-white transition-colors">
              Legal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
