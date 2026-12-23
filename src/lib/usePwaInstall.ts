import { useSyncExternalStore } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isAndroid: boolean;
  isIos: boolean;
  isIosInAppOrNonSafari: boolean;
  isAndroidInAppBrowser: boolean;
  isOnline: boolean;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectPlatformFlags() {
  if (typeof navigator === 'undefined') {
    return {
      isAndroid: false,
      isIos: false,
      isIosInAppOrNonSafari: false,
      isAndroidInAppBrowser: false,
    };
  }
  const ua = navigator.userAgent;
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isIosInAppOrNonSafari =
    isIos && /CriOS|FxiOS|EdgiOS|OPiOS|Telegram|Instagram|FBAN|FBAV|GSA|YaBrowser/i.test(ua);
  const isAndroidInAppBrowser =
    isAndroid && /Telegram|Instagram|FBAN|FBAV|wv\)|WebView|Line\/|Twitter/i.test(ua);

  return { isAndroid, isIos, isIosInAppOrNonSafari, isAndroidInAppBrowser };
}

let state: PwaInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: detectStandalone(),
  ...detectPlatformFlags(),
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
};

const listeners = new Set<() => void>();
let initialized = false;

function emit() {
  for (const listener of listeners) listener();
}

export function initPwaInstallCapture() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Refresh standalone check in case media query settled after boot
  const mql = window.matchMedia?.('(display-mode: standalone)');
  const syncStandalone = () => {
    const next = detectStandalone();
    if (next !== state.isInstalled) {
      state = { ...state, isInstalled: next, deferredPrompt: next ? null : state.deferredPrompt };
      emit();
    }
  };
  mql?.addEventListener?.('change', syncStandalone);

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    if (detectStandalone()) return;
    e.preventDefault();
    state = {
      ...state,
      deferredPrompt: e as BeforeInstallPromptEvent,
      isInstalled: false,
    };
    emit();
  });

  window.addEventListener('appinstalled', () => {
    state = { ...state, deferredPrompt: null, isInstalled: true };
    emit();
  });

  window.addEventListener('online', () => {
    state = { ...state, isOnline: true };
    emit();
  });

  window.addEventListener('offline', () => {
    state = { ...state, isOnline: false };
    emit();
  });
}

function subscribe(listener: () => void) {
  initPwaInstallCapture();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PwaInstallSnapshot {
  return state;
}

export async function triggerOneClickInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const prompt = state.deferredPrompt;
  if (!prompt) return 'unavailable';
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    state = {
      ...state,
      deferredPrompt: null,
      isInstalled: outcome === 'accepted' ? true : state.isInstalled,
    };
    emit();
    return outcome;
  } catch {
    state = { ...state, deferredPrompt: null };
    emit();
    return 'unavailable';
  }
}

export function usePwaInstall() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    ...snap,
    canOneClickInstall: Boolean(snap.deferredPrompt && !snap.isInstalled),
    installNow: triggerOneClickInstall,
  };
}
