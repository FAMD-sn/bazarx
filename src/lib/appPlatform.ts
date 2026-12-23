import { Capacitor } from '@capacitor/core';

export const APP_VERSION = '1.1.0';
export const APP_VERSION_CODE = 2;
export const GITHUB_REPO_URL = 'https://github.com/FAMD-sn/bazarx';
export const GITHUB_RELEASES_URL = 'https://github.com/FAMD-sn/bazarx/releases';
export const ANDROID_APK_URL =
  'https://github.com/FAMD-sn/bazarx/releases/download/android-latest/BAZARX.apk';
export const PUBLIC_SITE_URL = 'https://famd-sn.github.io/bazarx/';
export const DEFAULT_PRODUCTION_API_URL = 'https://bazarx-api.onrender.com';

export interface AppVersionManifest {
  appName?: string;
  version: string;
  versionCode: number;
  releasedAt?: string;
  apkUrl: string;
  releasesUrl: string;
  pwaUrl?: string;
  notes?: string[];
}

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getNativePlatform(): 'android' | 'ios' | 'web' {
  try {
    const p = Capacitor.getPlatform();
    if (p === 'android' || p === 'ios') return p;
  } catch {
    // ignore
  }
  return 'web';
}

export function isAndroidBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent);
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

export function isIosNonSafari(): boolean {
  if (!isIosDevice() || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // CriOS (Chrome), FxiOS (Firefox), EdgIOS, Telegram/Instagram in-app WebViews
  return /CriOS|FxiOS|EdgiOS|OPiOS|Telegram|Instagram|FBAN|FBAV|GSA/i.test(ua);
}

export function isStandaloneInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNativeApp()) return true;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function detectPreferredPlatform(): 'android' | 'ios' {
  if (isIosDevice()) return 'ios';
  return 'android';
}

export async function fetchLatestAppVersion(): Promise<AppVersionManifest | null> {
  const urls = isNativeApp()
    ? [`${PUBLIC_SITE_URL}app-version.json?t=${Date.now()}`]
    : [
        `${import.meta.env.BASE_URL || '/'}app-version.json?t=${Date.now()}`,
        `${PUBLIC_SITE_URL}app-version.json?t=${Date.now()}`,
      ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;
      const data = (await res.json()) as Partial<AppVersionManifest>;
      if (data && typeof data.version === 'string' && typeof data.versionCode === 'number') {
        return {
          appName: data.appName || 'BAZARX',
          version: data.version,
          versionCode: data.versionCode,
          releasedAt: data.releasedAt,
          apkUrl: data.apkUrl || ANDROID_APK_URL,
          releasesUrl: data.releasesUrl || GITHUB_RELEASES_URL,
          pwaUrl: data.pwaUrl || PUBLIC_SITE_URL,
          notes: Array.isArray(data.notes) ? data.notes : [],
        };
      }
    } catch {
      // try next URL
    }
  }
  return null;
}

export function isNewerVersion(remote: AppVersionManifest | null): boolean {
  if (!remote) return false;
  return remote.versionCode > APP_VERSION_CODE;
}
