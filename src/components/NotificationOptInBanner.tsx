import { useState } from 'react';
import { Bell, Download, Smartphone, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { isNativePlatform } from '../lib/native';
import { getPwaCopy } from '../lib/pwaI18n';
import { usePwaInstall } from '../lib/usePwaInstall';

const DISMISS_KEY = 'bazarx_push_banner_dismissed_v3';

export function NotificationOptInBanner() {
  const {
    user,
    locale,
    pushSupported,
    pushPermission,
    pushSubscribed,
    pushBusy,
    enablePushNotifications,
    toast,
  } = useApp();
  const copy = getPwaCopy(locale);
  const { canOneClickInstall, installNow, isInstalled, isIos } = usePwaInstall();
  const isNative = isNativePlatform();

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  // In native APK, prompt even guests politely so they receive reminders & promo/new-arrival alerts
  const showPushAsk = Boolean(
    (isNative || user) &&
      pushSupported &&
      pushPermission === 'default' &&
      !pushSubscribed &&
      !dismissed
  );
  const showInstall = Boolean(!isNative && canOneClickInstall && !isInstalled && !dismissed);
  const showIosHint = Boolean(!isNative && isIos && !isInstalled && !dismissed && !showPushAsk);

  if (!showPushAsk && !showInstall && !showIosHint) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed left-4 right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:bottom-5 md:left-auto md:right-5 md:max-w-sm z-40 rounded-2xl border border-black/[0.08] dark:border-white/[0.14] bg-white/94 dark:bg-[#1C1C1E]/94 backdrop-blur-2xl p-4 shadow-2xl bz-enter">
      <button
        type="button"
        onClick={dismiss}
        aria-label={copy.close}
        className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-[#8E8E93] hover:bg-[#EFEFF4] dark:hover:bg-white/[0.1] hover:text-[#111114] dark:hover:text-white transition cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007AFF] dark:bg-[#0A84FF] text-white">
          {showPushAsk ? <Bell className="h-5 w-5" /> : <Download className="h-5 w-5" />}
        </div>
        <div className="space-y-0.5 min-w-0">
          <p className="text-[13.5px] font-bold text-[#111114] dark:text-white leading-snug">
            {showPushAsk
              ? copy.bannerPushTitle
              : showIosHint
                ? copy.bannerIosTitle
                : copy.bannerInstallTitle}
          </p>
          <p className="text-[12px] text-[#6E737D] dark:text-[#98989D] leading-relaxed">
            {showPushAsk
              ? copy.bannerPushDesc
              : showIosHint
                ? copy.bannerIosDesc
                : copy.bannerInstallDesc}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {showPushAsk && (
          <button
            type="button"
            disabled={pushBusy}
            onClick={async () => {
              const ok = await enablePushNotifications();
              if (ok) dismiss();
            }}
            className="flex-1 rounded-xl bg-[#007AFF] dark:bg-[#0A84FF] px-4 py-2.5 text-[12px] font-semibold text-white hover:opacity-90 active:scale-[0.97] disabled:opacity-50 transition cursor-pointer"
          >
            {pushBusy ? copy.bannerPushBusy : copy.bannerPushBtn}
          </button>
        )}

        {showInstall && (
          <button
            type="button"
            onClick={async () => {
              const outcome = await installNow();
              if (outcome === 'accepted') {
                toast(copy.installSuccessToast, 'success');
                dismiss();
              }
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-semibold active:scale-[0.97] transition cursor-pointer ${
              showPushAsk
                ? 'border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-white/[0.08] text-[#111114] dark:text-white'
                : 'flex-1 bg-[#007AFF] dark:bg-[#0A84FF] text-white'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{copy.bannerInstallBtn}</span>
          </button>
        )}

        {showIosHint && (
          <Link
            to="/app"
            onClick={dismiss}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#007AFF] dark:bg-[#0A84FF] px-4 py-2.5 text-[12px] font-semibold text-white hover:opacity-90 active:scale-[0.97] transition"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{copy.bannerGuideBtn}</span>
          </Link>
        )}

        {!isNative && !showIosHint && !isInstalled && (
          <Link
            to="/app"
            onClick={dismiss}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-white/[0.08] px-3 py-2.5 text-[12px] font-semibold text-[#111114] dark:text-white active:scale-[0.97] transition"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{copy.appShort}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
