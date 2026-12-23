import { useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { getPwaCopy } from '../lib/pwaI18n';
import { registerBazarxServiceWorker } from '../lib/pushNotifications';
import { initPwaInstallCapture, usePwaInstall } from '../lib/usePwaInstall';

/**
 * Lightweight web/PWA lifecycle bridge:
 * - Captures beforeinstallprompt globally on boot (so 1-click install works on every route)
 * - Registers Service Worker for offline app-shell & background Web Push
 * - Syncs browser theme-color bar with light/dark mode
 * - Displays localized offline status pill when network drops
 */
export function PwaLifecycleBridge() {
  const { theme, locale } = useApp();
  const { isOnline } = usePwaInstall();
  const copy = getPwaCopy(locale);

  useEffect(() => {
    initPwaInstallCapture();
    registerBazarxServiceWorker().catch(() => {});
  }, []);

  useEffect(() => {
    const barColor = theme === 'dark' ? '#0B0B0D' : '#FFFFFF';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = barColor;
  }, [theme]);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+10px)] left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 rounded-full bg-[#111111] px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-lg border border-white/15 animate-[bz-fade-up_180ms_ease-out]"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
      <span className="whitespace-nowrap">{copy.offlineBanner}</span>
    </div>
  );
}
