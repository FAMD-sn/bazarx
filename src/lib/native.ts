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
  const bg = theme === 'dark' ? '#000000' : '#FFFFFF';
  try {
    const { SystemBars, SystemBarsStyle } = await import('@capacitor/core');
    const style = theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
    await SystemBars.setStyle({ style });
  } catch {
    // Fallback for older runtimes
  }
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    await StatusBar.setBackgroundColor({ color: bg }).catch(() => {});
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

function isEditableElement(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA') return true;
  if (el.tagName === 'INPUT') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file', 'hidden'].includes(type);
  }
  return false;
}

/**
 * Tracks soft keyboard visibility (native + mobile browsers), hides floating bottom bars
 * via `html.bz-keyboard-open`, and scrolls focused inputs smoothly into view.
 */
export async function initKeyboardHandling(): Promise<() => void> {
  const root = document.documentElement;
  let hideTimer: number | null = null;
  let scrollTimer: number | null = null;
  let nativeKeyboardOpen = false;
  let baselineHeight = typeof window !== 'undefined' ? window.innerHeight : 0;

  const clearHideTimer = () => {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const setKeyboardOpen = (open: boolean) => {
    clearHideTimer();
    if (open) {
      root.classList.add('bz-keyboard-open');
    } else {
      root.classList.remove('bz-keyboard-open');
    }
  };

  const scheduleScrollActiveIntoView = () => {
    if (scrollTimer !== null) window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const active = document.activeElement;
      if (isEditableElement(active)) {
        active.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 110);
  };

  const onFocusIn = (e: FocusEvent) => {
    if (isEditableElement(e.target as Element | null)) {
      setKeyboardOpen(true);
      scheduleScrollActiveIntoView();
    }
  };

  const onFocusOut = () => {
    clearHideTimer();
    hideTimer = window.setTimeout(() => {
      if (!nativeKeyboardOpen && !isEditableElement(document.activeElement)) {
        setKeyboardOpen(false);
      }
    }, 120);
  };

  const onViewportResize = () => {
    const vv = window.visualViewport;
    if (!vv) return;
    if (!isEditableElement(document.activeElement) && vv.height > baselineHeight) {
      baselineHeight = vv.height;
    }
    const shrink = baselineHeight - vv.height;
    if (shrink > 140) {
      setKeyboardOpen(true);
    } else if (!nativeKeyboardOpen && !isEditableElement(document.activeElement)) {
      setKeyboardOpen(false);
    }
  };

  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('focusout', onFocusOut, true);
  window.visualViewport?.addEventListener('resize', onViewportResize);

  const removes: Array<() => void> = [];
  if (isNativePlatform()) {
    try {
      const { Keyboard } = await import('@capacitor/keyboard');
      const h1 = await Keyboard.addListener('keyboardWillShow', () => {
        nativeKeyboardOpen = true;
        setKeyboardOpen(true);
      });
      const h2 = await Keyboard.addListener('keyboardDidShow', () => {
        nativeKeyboardOpen = true;
        setKeyboardOpen(true);
        scheduleScrollActiveIntoView();
      });
      const h3 = await Keyboard.addListener('keyboardWillHide', () => {
        nativeKeyboardOpen = false;
        setKeyboardOpen(false);
      });
      const h4 = await Keyboard.addListener('keyboardDidHide', () => {
        nativeKeyboardOpen = false;
        setKeyboardOpen(false);
      });
      removes.push(
        () => void h1.remove(),
        () => void h2.remove(),
        () => void h3.remove(),
        () => void h4.remove()
      );
    } catch {
      // Fallback listeners above still work
    }
  }

  return () => {
    clearHideTimer();
    if (scrollTimer !== null) window.clearTimeout(scrollTimer);
    document.removeEventListener('focusin', onFocusIn, true);
    document.removeEventListener('focusout', onFocusOut, true);
    window.visualViewport?.removeEventListener('resize', onViewportResize);
    for (const r of removes) r();
    root.classList.remove('bz-keyboard-open');
  };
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
