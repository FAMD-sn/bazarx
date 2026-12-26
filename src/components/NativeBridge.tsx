import { useEffect, useRef, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import {
  checkNetworkConnected,
  hideSplashScreen,
  initKeyboardHandling,
  isNativePlatform,
  syncSystemBars,
  triggerHaptic,
} from '../lib/native';
import {
  attachNativeNotificationTapListener,
  ensureNativeNotificationChannels,
  scheduleComeBackReminders,
} from '../lib/localNotifications';
import type { Locale } from '../lib/types';

const COPY: Record<
  Locale,
  {
    offlineTitle: string;
    offlineDesc: string;
    retry: string;
    pressAgainExit: string;
  }
> = {
  ru: {
    offlineTitle: 'Нет интернета',
    offlineDesc: 'Проверьте подключение к Wi-Fi или мобильной сети и попробуйте снова.',
    retry: 'Повторить',
    pressAgainExit: 'Нажмите «Назад» ещё раз, чтобы выйти',
  },
  tg: {
    offlineTitle: 'Интернет нест',
    offlineDesc: 'Пайвастшавии Wi-Fi ё шабакаи мобилиро санҷед ва дубора кӯшиш кунед.',
    retry: 'Аз нав',
    pressAgainExit: 'Барои баромадан боз «Бозгашт»-ро пахш кунед',
  },
  'uz-Latn': {
    offlineTitle: 'Internet yo‘q',
    offlineDesc: 'Wi-Fi yoki mobil tarmoq ulanishini tekshirib, qayta urinib ko‘ring.',
    retry: 'Qayta urinish',
    pressAgainExit: 'Chiqish uchun yana «Orqaga» tugmasini bosing',
  },
  'uz-Cyrl': {
    offlineTitle: 'Интернет йўқ',
    offlineDesc: 'Wi-Fi ёки мобил тармоқ уланишини текшириб, қайта уриниб кўринг.',
    retry: 'Қайта уриниш',
    pressAgainExit: 'Чиқиш учун яна «Орқага» тугмасини босинг',
  },
  en: {
    offlineTitle: 'No internet connection',
    offlineDesc: 'Check your Wi-Fi or mobile data connection and try again.',
    retry: 'Retry',
    pressAgainExit: 'Press back again to exit',
  },
};

export function NativeBridge() {
  const { theme, locale, toast, refreshMeta } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const copy = COPY[locale] || COPY.ru;

  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  const [checking, setChecking] = useState(false);
  const lastBackRef = useRef<number>(0);
  const pathnameRef = useRef<string>(location.pathname);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  // 1. Hand off from the native Android OS splash immediately on first painted frame
  //    and restart the WebView SVG intro animation so it always plays cleanly from 0.00s.
  useEffect(() => {
    if (!isNativePlatform()) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        void hideSplashScreen();
        const loader = (window as unknown as { bazarxLoader?: { restart?: () => void } }).bazarxLoader;
        loader?.restart?.();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  // 2. Sync Android StatusBar with light/dark theme
  useEffect(() => {
    void syncSystemBars(theme);
  }, [theme]);

  // 3. Keyboard scroll handling so inputs never hide under keyboard
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void initKeyboardHandling().then((fn) => {
      cleanup = fn;
    });
    return () => {
      cleanup?.();
    };
  }, []);

  // 4. Native Network listener + browser online/offline fallback
  useEffect(() => {
    let active = true;
    const syncInitial = () => {
      void checkNetworkConnected().then((ok) => {
        if (active) setOnline(ok);
      });
    };
    syncInitial();

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let removeCapListener: (() => void) | undefined;
    if (isNativePlatform()) {
      import('@capacitor/network')
        .then(({ Network }) =>
          Network.addListener('networkStatusChange', (status) => {
            if (active) setOnline(status.connected);
          })
        )
        .then((handle) => {
          removeCapListener = () => void handle.remove();
        })
        .catch(() => {});
    }

    return () => {
      active = false;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      removeCapListener?.();
    };
  }, []);

  // 5. Android hardware/gesture Back button & deep links via @capacitor/app
  useEffect(() => {
    if (!isNativePlatform()) return;
    let removeBack: (() => void) | undefined;
    let removeUrl: (() => void) | undefined;

    import('@capacitor/app')
      .then(({ App }) => {
        void App.addListener('backButton', ({ canGoBack }) => {
          // Give open modals, bottom sheets, and drawers first chance to consume Back
          const ev = new CustomEvent('bazarx:android-back', { cancelable: true });
          const notCanceled = window.dispatchEvent(ev);
          if (!notCanceled) return;

          if (pathnameRef.current !== '/' && canGoBack) {
            navigate(-1);
            return;
          }
          if (pathnameRef.current !== '/') {
            navigate('/', { replace: true });
            return;
          }

          const now = Date.now();
          if (now - lastBackRef.current < 2200) {
            void App.exitApp();
          } else {
            lastBackRef.current = now;
            toast(copy.pressAgainExit, 'info');
          }
        }).then((h) => {
          removeBack = () => void h.remove();
        });

        void App.addListener('appUrlOpen', ({ url }) => {
          try {
            if (!url) return;
            if (url.startsWith('bazarx://')) {
              const path = '/' + url.replace(/^bazarx:\/\//, '').replace(/^\/+/, '');
              navigate(path);
              return;
            }
            const parsed = new URL(url);
            let nextPath = parsed.pathname;
            if (nextPath.startsWith('/bazarx/')) {
              nextPath = nextPath.slice('/bazarx'.length);
            }
            navigate(`${nextPath || '/'}${parsed.search}${parsed.hash}`);
          } catch {
            // Ignore invalid deep link
          }
        }).then((h) => {
          removeUrl = () => void h.remove();
        });
      })
      .catch(() => {});

    return () => {
      removeBack?.();
      removeUrl?.();
    };
  }, [navigate, toast, copy.pressAgainExit]);

  // 6. Native Android notification channels, tap deep-linking, and come-back reminders
  useEffect(() => {
    if (!isNativePlatform()) return;
    let removeTap: (() => void) | undefined;

    void ensureNativeNotificationChannels();
    void scheduleComeBackReminders(locale);
    void attachNativeNotificationTapListener((url) => {
      navigate(url);
    }).then((cleanup) => {
      removeTap = cleanup;
    });

    const onVisibility = () => {
      if (!document.hidden) {
        void scheduleComeBackReminders(locale);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      removeTap?.();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [navigate, locale]);

  const handleRetry = async () => {
    setChecking(true);
    void triggerHaptic('light');
    try {
      const ok = await checkNetworkConnected();
      setOnline(ok);
      if (ok) {
        await refreshMeta();
        window.dispatchEvent(new CustomEvent('bazarx:refresh'));
      }
    } finally {
      setChecking(false);
    }
  };

  if (online) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F2F2F7] dark:bg-[#000000] px-6 text-center pt-safe pb-safe"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-black/[0.06] dark:bg-white/[0.1] text-[#111111] dark:text-white mb-5">
        <WifiOff className="h-8 w-8" strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-[22px] font-extrabold text-[#111111] dark:text-white">
        {copy.offlineTitle}
      </h1>
      <p className="mt-2 max-w-xs text-[14px] text-[#525866] dark:text-[#A1A1AA] leading-relaxed">
        {copy.offlineDesc}
      </p>
      <button
        type="button"
        disabled={checking}
        onClick={() => void handleRetry()}
        className="mt-6 inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-[14px] bg-[#111111] dark:bg-white px-6 text-[14px] font-bold text-white dark:text-[#111111] disabled:opacity-60 cursor-pointer active:scale-[0.97] transition-transform"
      >
        <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
        <span>{copy.retry}</span>
      </button>
    </div>
  );
}
