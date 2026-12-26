import { useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { isNativePlatform } from '../lib/native';
import { getPwaCopy } from '../lib/pwaI18n';
import { registerBazarxServiceWorker } from '../lib/pushNotifications';
import { initPwaInstallCapture, usePwaInstall } from '../lib/usePwaInstall';

/**
 * Lightweight web/PWA lifecycle bridge:
 * - Captures beforeinstallprompt globally on boot (so 1-click install works on every route)
 * - Registers Service Worker for offline app-shell & background Web Push on web only
 *   (inside Capacitor Android WebView, unregisters stale SW caches so app updates are always fresh)
 * - Syncs browser theme-color bar with light/dark mode
 * - Displays localized offline status pill when network drops
 */
export function PwaLifecycleBridge() {
  const { theme, locale } = useApp();
  const { isOnline } = usePwaInstall();
  const copy = getPwaCopy(locale);

  useEffect(() => {
    if (isNativePlatform()) {
      // Never serve stale SW-cached JS/CSS inside the bundled Capacitor app
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => {});
      }
      if (typeof caches !== 'undefined') {
        caches
          .keys()
          .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bazarx-')).map((k) => caches.delete(k))))
          .catch(() => {});
      }
      return;
    }
    initPwaInstallCapture();
    registerBazarxServiceWorker().catch(() => {});
  }, []);

  useEffect(() => {
    const barColor = theme === 'dark' ? '#000000' : '#FFFFFF';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = barColor;
  }, [theme]);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+10px)] left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 rounded-full bg-[#111114] px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-lg border border-white/15 animate-[bz-fade-up_180ms_ease-out]"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
      <span className="whitespace-nowrap">{copy.offlineBanner}</span>
    </div>
  );
}
