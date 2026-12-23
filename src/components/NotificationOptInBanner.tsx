import { useEffect, useState } from 'react';
import { Bell, Download, Smartphone, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { isNativeApp } from '../lib/appPlatform';
import { isIosSafari, isStandalonePwa } from '../lib/pushNotifications';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'bazarx_push_banner_dismissed_v1';

export function NotificationOptInBanner() {
  const {
    user,
    pushSupported,
    pushPermission,
    pushSubscribed,
    pushBusy,
    enablePushNotifications,
  } = useApp();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandalonePwa());

  useEffect(() => {
    const onPrompt = (e: Event) => {
      let isDismissed = false;
      try {
        isDismissed = window.sessionStorage.getItem(DISMISS_KEY) === '1';
      } catch {
        isDismissed = false;
      }
      if (isStandalonePwa() || isDismissed) {
        return;
      }
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const inNative = isNativeApp();
  const showPushAsk = Boolean(
    !inNative && user && pushSupported && pushPermission === 'default' && !pushSubscribed && !dismissed
  );
  const showInstall = Boolean(!inNative && installPrompt && !installed && !dismissed);
  const showIosHint = Boolean(
    !inNative && user && isIosSafari() && !installed && pushPermission === 'default' && !dismissed && !showPushAsk
  );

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
    <div className="fixed left-3 right-3 bottom-20 md:bottom-5 md:left-auto md:right-5 md:max-w-sm z-40 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-2xl">
      <button
        type="button"
        onClick={dismiss}
        aria-label="Закрыть"
        className="absolute right-2.5 top-2.5 rounded-lg p-1 text-[#8C919B] hover:bg-[#F0F1F4] hover:text-[#111111] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
          {showPushAsk ? <Bell className="h-5 w-5" /> : <Download className="h-5 w-5" />}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#111111] leading-snug">
            {showPushAsk
              ? 'Включите фоновые уведомления'
              : showIosHint
                ? 'Установите BAZARX на экран'
                : 'Установите приложение BAZARX'}
          </p>
          <p className="text-xs text-[#6E737D] leading-relaxed">
            {showPushAsk
              ? 'Мгновенно сообщим, когда подтвердят ваш магазин, оплату или придёт новое сообщение — даже если вкладка закрыта.'
              : showIosHint
                ? 'На iPhone нажмите «Поделиться» → «На экран „Домой“», чтобы получать фоновые уведомления.'
                : 'Быстрый запуск с рабочего стола и удобные уведомления в реальном времени.'}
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
            className="flex-1 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer"
          >
            {pushBusy ? 'Подключаю…' : 'Разрешить уведомления'}
          </button>
        )}
        {showIosHint && (
          <Link
            to="/app"
            onClick={dismiss}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2a2a2e]"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Инструкция для iPhone
          </Link>
        )}
        {installPrompt && !installed && (
          <button
            type="button"
            onClick={async () => {
              await installPrompt.prompt();
              await installPrompt.userChoice;
              setInstallPrompt(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              showPushAsk
                ? 'border border-black/[0.1] bg-[#F5F5F7] text-[#111111] hover:bg-[#E8E9EC]'
                : 'flex-1 bg-[#111111] text-white hover:bg-[#2a2a2e]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            Установить
          </button>
        )}
        {!inNative && !showIosHint && (
          <Link
            to="/app"
            onClick={dismiss}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2 text-xs font-bold text-[#111111] hover:bg-[#E8E9EC]"
          >
            <Smartphone className="h-3.5 w-3.5" />
            APK / iOS
          </Link>
        )}
      </div>
    </div>
  );
}
