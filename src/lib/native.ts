import { Capacitor } from '@capacitor/core';

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'success' | 'warning';

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

/**
 * Light native tactile feedback (safe no-op on web browsers).
 */
export async function triggerHaptic(style: HapticStyle = 'light'): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics');
    if (style === 'success') {
      await Haptics.notification({ type: NotificationType.Success });
    } else if (style === 'warning') {
      await Haptics.notification({ type: NotificationType.Warning });
    } else if (style === 'heavy') {
      await Haptics.impact({ style: ImpactStyle.Heavy });
    } else if (style === 'medium') {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } else {
      await Haptics.impact({ style: ImpactStyle.Light });
    }
  } catch {
    // Ignore on unsupported devices
  }
}

/**
 * Synchronizes Android StatusBar color and icon polarity with app theme.
 */
export async function syncSystemBars(theme: 'light' | 'dark'): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { SystemBars, SystemBarsStyle } = await import('@capacitor/core');
    const style = theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
    await SystemBars.setStyle({ style });
    return;
  } catch {
    // Fallback for older runtimes
  }
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
  } catch {
    // Ignore if plugin unavailable
  }
}

/**
 * Gracefully hides the native splash screen once the UI is ready.
 */
export async function hideSplashScreen(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide({ fadeOutDuration: 220 });
  } catch {
    // Ignore
  }
}

/**
 * Configures keyboard scrolling so inputs stay visible above the Android keyboard.
 */
export async function initKeyboardHandling(): Promise<() => void> {
  if (!isNativePlatform()) return () => {};
  try {
    const { Keyboard } = await import('@capacitor/keyboard');
    const handle = await Keyboard.addListener('keyboardDidShow', () => {
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
        window.setTimeout(() => {
          active.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

/**
 * Opens external URLs cleanly in Android Custom Tabs / system apps without breaking WebView.
 */
export async function openExternalUrl(rawUrl: string): Promise<void> {
  const url = rawUrl.trim();
  if (!url) return;

  // Allow safe OS app handoffs (tel:, mailto:, tg:, whatsapp:)
  if (/^(tel|mailto|tg|whatsapp|sms):/i.test(url)) {
    const a = document.createElement('a');
    a.href = url;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  if (!/^https?:\/\//i.test(url)) return;

  if (isNativePlatform()) {
    try {
      const { Browser } = await import('@capacitor/browser');
      await Browser.open({ url });
      return;
    } catch {
      // Fallback below
    }
  }

  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Checks real connectivity via Capacitor Network on native, navigator.onLine on web.
 */
export async function checkNetworkConnected(): Promise<boolean> {
  if (isNativePlatform()) {
    try {
      const { Network } = await import('@capacitor/network');
      const status = await Network.getStatus();
      return status.connected;
    } catch {
      // Fallback
    }
  }
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}
