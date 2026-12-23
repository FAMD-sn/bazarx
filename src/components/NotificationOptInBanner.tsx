import { useState } from 'react';
import { Bell, Download, Smartphone, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { getPwaCopy } from '../lib/pwaI18n';
import { usePwaInstall } from '../lib/usePwaInstall';

const DISMISS_KEY = 'bazarx_push_banner_dismissed_v2';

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

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  const showPushAsk = Boolean(
    user && pushSupported && pushPermission === 'default' && !pushSubscribed && !dismissed
  );
  const showInstall = Boolean(canOneClickInstall && !isInstalled && !dismissed);
  const showIosHint = Boolean(isIos && !isInstalled && !dismissed && !showPushAsk);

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
    <div className="fixed left-3 right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+68px)] md:bottom-5 md:left-auto md:right-5 md:max-w-sm z-40 rounded-2xl border border-black/[0.08] bg-white/95 backdrop-blur-xl p-4 shadow-2xl bz-enter">
      <button
        type="button"
        onClick={dismiss}
        aria-label={copy.close}
        className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-[#8C919B] hover:bg-[#F0F1F4] hover:text-[#111111] transition cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
          {showPushAsk ? <Bell className="h-5 w-5" /> : <Download className="h-5 w-5" />}
        </div>
        <div className="space-y-0.5 min-w-0">
          <p className="text-[13.5px] font-bold text-[#111111] leading-snug">
            {showPushAsk
              ? copy.bannerPushTitle
              : showIosHint
                ? copy.bannerIosTitle
                : copy.bannerInstallTitle}
          </p>
          <p className="text-[12px] text-[#6E737D] leading-relaxed">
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
            className="flex-1 rounded-xl bg-[#111111] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] disabled:opacity-50 transition cursor-pointer"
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
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-bold active:scale-[0.97] transition cursor-pointer ${
              showPushAsk
                ? 'border border-black/[0.1] bg-[#F5F5F7] text-[#111111] hover:bg-[#E8E9EC]'
                : 'flex-1 bg-[#111111] text-white hover:bg-[#262626]'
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
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{copy.bannerGuideBtn}</span>
          </Link>
        )}

        {!showIosHint && !isInstalled && (
          <Link
            to="/app"
            onClick={dismiss}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-[12px] font-bold text-[#111111] hover:bg-[#E8E9EC] active:scale-[0.97] transition"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{copy.appShort}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
