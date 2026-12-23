import { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Download, WifiOff, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import {
  fetchLatestAppVersion,
  isNativeApp,
  isNewerVersion,
  type AppVersionManifest,
} from '../lib/appPlatform';
import { registerBazarxServiceWorker } from '../lib/pushNotifications';

export function NativeAppBridge() {
  const { theme } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [updateInfo, setUpdateInfo] = useState<AppVersionManifest | null>(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);

  // Register Service Worker for offline shell & Web Push (web/iOS/Android browser PWA)
  useEffect(() => {
    if (!isNativeApp()) {
      registerBazarxServiceWorker().catch(() => {});
    }
  }, []);

  // Track online/offline status for instant feedback
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Sync browser theme-color meta tag and native Android status bar with active theme
  useEffect(() => {
    const isDark = theme === 'dark';
    const barColor = isDark ? '#0B0B0D' : '#FFFFFF';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = barColor;

    if (!isNativeApp()) return;

    StatusBar.setBackgroundColor({ color: barColor }).catch(() => {});
    StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});
  }, [theme]);

  // Hide native splash screen once app shell has mounted
  useEffect(() => {
    if (!isNativeApp()) return;
    SplashScreen.hide().catch(() => {});
  }, []);

  // Handle Android hardware Back button inside native app
  useEffect(() => {
    if (!isNativeApp()) return;
    const handle = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (location.pathname === '/' && !location.search) {
        CapApp.exitApp().catch(() => {});
        return;
      }
      if (canGoBack || window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/');
      }
    });
    return () => {
      handle.then((h) => h.remove()).catch(() => {});
    };
  }, [location.pathname, location.search, navigate]);

  // Check for newer APK release when running inside native Android app
  useEffect(() => {
    if (!isNativeApp()) return;
    let alive = true;
    fetchLatestAppVersion()
      .then((manifest) => {
        if (alive && isNewerVersion(manifest)) {
          setUpdateInfo(manifest);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="fixed top-[calc(env(safe-area-inset-top,0px)+10px)] left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 rounded-full bg-[#111111] px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-lg border border-white/10"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>Нет сети — показан сохранённый кэш</span>
        </div>
      )}

      {updateInfo && !updateDismissed && (
        <div className="fixed left-3 right-3 bottom-20 md:bottom-5 md:left-auto md:right-5 md:max-w-sm z-50 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-2xl">
          <button
            type="button"
            onClick={() => setUpdateDismissed(true)}
            aria-label="Закрыть"
            className="absolute right-2.5 top-2.5 rounded-lg p-1 text-[#8C919B] hover:bg-[#F0F1F4] hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-start gap-3 pr-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#111111]">
                Доступна новая версия v{updateInfo.version}
              </p>
              <p className="mt-0.5 text-xs text-[#6E737D] leading-relaxed">
                Скачайте свежий APK, чтобы получить последние улучшения и исправления.
              </p>
            </div>
          </div>
          <a
            href={updateInfo.apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#262626] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Обновить BAZARX
          </a>
        </div>
      )}
    </>
  );
}
