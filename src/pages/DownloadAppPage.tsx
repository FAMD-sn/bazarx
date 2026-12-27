import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  Smartphone,
  Zap,
} from '../components/BazarIcons';
import { BrandMark } from '../components/BrandMark';
import { useApp } from '../lib/appContext';
import { getPwaCopy } from '../lib/pwaI18n';
import { usePwaInstall } from '../lib/usePwaInstall';

export function DownloadAppPage() {
  const { locale, toast } = useApp();
  const copy = getPwaCopy(locale);
  const {
    canOneClickInstall,
    installNow,
    isInstalled,
    isIos,
    isIosInAppOrNonSafari,
    isAndroidInAppBrowser,
  } = usePwaInstall();

  const [tab, setTab] = useState<'android' | 'ios'>(() => (isIos ? 'ios' : 'android'));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}app`
      : 'https://bazarx.dorosfamd.com/app';

  const homeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}`
      : 'https://bazarx.dorosfamd.com/';

  const copyText = async (value: string, key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast(message, 'success');
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      toast(copy.copyError, 'error');
    }
  };

  const handleOneClickInstall = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const outcome = await installNow();
      if (outcome === 'accepted') {
        toast(copy.installSuccessToast, 'success');
      } else if (outcome === 'dismissed') {
        toast(copy.installDismissedToast, 'info');
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'BAZARX',
          text: copy.pageSubtitle,
          url: shareUrl,
        });
        return;
      } catch {
        // user dismissed
      }
    }
    await copyText(shareUrl, 'share', copy.shareCopied);
  };

  return (
    <main className="min-h-screen pb-24 md:pb-12">
      <div className="mk-container max-w-3xl py-4 sm:py-8 space-y-4 sm:space-y-5 bz-enter">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.07] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.backHome}</span>
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.07] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition cursor-pointer"
          >
            {copiedKey === 'share' ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Share className="h-4 w-4" />
            )}
            <span>{copiedKey === 'share' ? copy.copied : copy.share}</span>
          </button>
        </div>

        {/* Hero Install Card */}
        <section className="rounded-3xl border border-black/[0.07] bg-white p-5 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 sm:h-[76px] sm:w-[76px] shrink-0 items-center justify-center rounded-[20px] bg-[#111111] p-3">
              <BrandMark className="h-full w-full" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                  <RefreshCw className="h-3 w-3" />
                  {copy.badgeInstant}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                  <Zap className="h-3 w-3" />
                  {copy.badgeNoStore}
                </span>
                {isInstalled && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    {copy.badgeInstalled}
                  </span>
                )}
              </div>
              <h1 className="font-display text-[23px] sm:text-[30px] font-extrabold tracking-tight text-[#111111] leading-tight">
                {copy.pageTitle}
              </h1>
              <p className="mt-1.5 text-[13.5px] sm:text-[15px] text-[#6E737D] leading-relaxed">
                {copy.pageSubtitle}
              </p>
            </div>
          </div>

          {/* Already Installed State */}
          {isInstalled ? (
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-bold text-[#111111]">{copy.installedTitle}</p>
                  <p className="mt-0.5 text-[12.5px] text-[#6E737D] leading-relaxed">
                    {copy.installedDesc}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  to="/catalog"
                  className="inline-flex items-center justify-center rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition"
                >
                  {copy.openCatalog}
                </Link>
                <Link
                  to="/chat"
                  className="inline-flex items-center justify-center rounded-xl border border-black/[0.12] bg-white px-4 py-2.5 text-[13px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition"
                >
                  {copy.openChat}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Big Primary 1-Click Button when Browser Supports It */}
              {canOneClickInstall && (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={installing}
                    onClick={handleOneClickInstall}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#111111] px-6 py-4 text-[16px] font-extrabold text-white hover:bg-[#262626] active:scale-[0.98] disabled:opacity-60 transition cursor-pointer"
                  >
                    <Download className="h-5 w-5" />
                    <span>{copy.oneClickBtn}</span>
                  </button>
                  <p className="text-center text-[12px] text-[#6E737D]">{copy.oneClickHint}</p>
                </div>
              )}

              {/* OS Switcher */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F0F1F4] p-1">
                <button
                  type="button"
                  onClick={() => setTab('android')}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13.5px] font-bold transition cursor-pointer ${
                    tab === 'android'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-[#6E737D] hover:text-[#111111]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  <span>{copy.tabAndroid}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('ios')}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13.5px] font-bold transition cursor-pointer ${
                    tab === 'ios'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-[#6E737D] hover:text-[#111111]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  <span>{copy.tabIos}</span>
                </button>
              </div>

              {/* ANDROID GUIDE */}
              {tab === 'android' ? (
                <div className="space-y-4 bz-enter">
                  {isAndroidInAppBrowser && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5">
                      <p className="text-[13.5px] font-bold text-[#111111]">
                        {copy.androidInAppTitle}
                      </p>
                      <p className="text-[12.5px] text-[#6E737D] leading-relaxed">
                        {copy.androidInAppDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyText(homeUrl, 'chrome', copy.chromeCopiedToast)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition cursor-pointer"
                      >
                        {copiedKey === 'chrome' ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span>{copy.copyForChrome}</span>
                      </button>
                    </div>
                  )}

                  <p className="text-[13px] font-bold text-[#111111]">
                    {copy.androidManualHeading}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          1
                        </span>
                        <MoreVertical className="h-4 w-4 text-[#111111]" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.androidStep1Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.androidStep1Desc}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          2
                        </span>
                        <Download className="h-4 w-4 text-[#111111]" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.androidStep2Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.androidStep2Desc}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          3
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.androidStep3Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.androidStep3Desc}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* IPHONE / IPAD GUIDE */
                <div className="space-y-4 bz-enter">
                  {isIosInAppOrNonSafari && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5">
                      <p className="text-[13.5px] font-bold text-[#111111]">
                        {copy.iosNonSafariTitle}
                      </p>
                      <p className="text-[12.5px] text-[#6E737D] leading-relaxed">
                        {copy.iosNonSafariDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyText(homeUrl, 'safari', copy.safariCopiedToast)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition cursor-pointer"
                      >
                        {copiedKey === 'safari' ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <ExternalLink className="h-4 w-4" />
                        )}
                        <span>{copy.copyForSafari}</span>
                      </button>
                    </div>
                  )}

                  <p className="text-[13px] font-bold text-[#111111]">{copy.iosHeading}</p>

                  {/* Visual Safari action bar illustration */}
                  <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7] px-4 py-3 flex items-center justify-between gap-2 text-[12px] text-[#6E737D]">
                    <span className="font-mono truncate">{homeUrl.replace(/^https?:\/\//, '')}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#111111] px-2.5 py-1.5 text-[11px] font-bold text-white animate-pulse">
                        <Share className="h-3.5 w-3.5" />
                        <span>1</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-black/[0.1] px-2.5 py-1.5 text-[11px] font-bold text-[#111111]">
                        <PlusSquare className="h-3.5 w-3.5" />
                        <span>2</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          1
                        </span>
                        <Share className="h-4 w-4 text-[#111111]" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.iosStep1Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.iosStep1Desc}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          2
                        </span>
                        <PlusSquare className="h-4 w-4 text-[#111111]" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.iosStep2Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.iosStep2Desc}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                          3
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                      <h3 className="text-[13.5px] font-bold text-[#111111]">
                        {copy.iosStep3Title}
                      </h3>
                      <p className="text-[12px] text-[#6E737D] leading-relaxed">
                        {copy.iosStep3Desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => copyText(homeUrl, 'ios-link', copy.safariCopiedToast)}
                      className="inline-flex items-center gap-2 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-4 py-2.5 text-[13px] font-bold text-[#111111] hover:bg-[#E8E9EC] active:scale-[0.97] transition cursor-pointer"
                    >
                      {copiedKey === 'ios-link' ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span>{copy.copySiteLink}</span>
                    </button>
                    <p className="text-[12px] text-[#6E737D]">{copy.iosPushNote}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Benefits Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {[
            { icon: RefreshCw, title: copy.benefit1Title, desc: copy.benefit1Desc },
            { icon: CheckCircle2, title: copy.benefit2Title, desc: copy.benefit2Desc },
            { icon: Zap, title: copy.benefit3Title, desc: copy.benefit3Desc },
            { icon: Bell, title: copy.benefit4Title, desc: copy.benefit4Desc },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-white dark:bg-[#1C1C1E] p-4 space-y-1.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F1F4] dark:bg-white/[0.08] text-[#111111] dark:text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-[13px] sm:text-[14px] font-bold text-[#111111] dark:text-white leading-snug">
                  {item.title}
                </h2>
                <p className="text-[11.5px] sm:text-[12px] text-[#6E737D] dark:text-[#A1A1AA] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Quick Actions on Phone */}
        <section className="flex flex-wrap gap-2.5">
          <Link
            to="/catalog"
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-2xl bg-white border border-black/[0.07] px-4 py-3 text-[13.5px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.98] transition"
          >
            {copy.openCatalog}
          </Link>
          <Link
            to="/chat"
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-2xl bg-white border border-black/[0.07] px-4 py-3 text-[13.5px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.98] transition"
          >
            <MessageSquare className="h-4 w-4" />
            {copy.openChat}
          </Link>
        </section>

        {/* FAQ */}
        <section className="rounded-2xl border border-black/[0.07] bg-white overflow-hidden divide-y divide-black/[0.06]">
          <div className="px-5 py-3.5">
            <h2 className="text-[15px] font-bold text-[#111111]">{copy.faqHeading}</h2>
          </div>
          {copy.faq.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-[#F5F5F7]/70 transition cursor-pointer"
                >
                  <span className="text-[13.5px] font-semibold text-[#111111]">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6E737D] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-[13px] text-[#6E737D] leading-relaxed bz-enter">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
