const rawApiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

export const API_BASE_URL = rawApiBase.trim().replace(/\/+$/, '');

export const isStaticHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'bazarx.dorosfamd.com';
};

export const isNativeHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const proto = window.location.protocol;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  return proto === 'capacitor:' || proto === 'ionic:' || (host === 'localhost' && window.location.port === '');
};

/**
 * True when deployed as a static frontend or bundled mobile app without a configured external backend URL.
 * Prevents noisy 404/405 requests to non-existent local /api/* routes.
 */
export const isStaticWithoutApi = (): boolean => {
  return !API_BASE_URL && (isStaticHost() || isNativeHost());
};

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}

export function wsUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (API_BASE_URL) {
    return `${API_BASE_URL.replace(/^http/i, 'ws')}${normalized}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}${normalized}`;
}

export async function safeParseJson<T = Record<string, unknown>>(
  res: Response
): Promise<{ isJson: boolean; data: T | null }> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    return { isJson: false, data: null };
  }
  try {
    const data = (await res.json()) as T;
    return { isJson: true, data };
  } catch {
    return { isJson: false, data: null };
  }
}

export const STATIC_BACKEND_MESSAGE: Record<string, string> = {
  ru: 'Сейчас сайт открыт в статическом режиме без подключённого сервера. Вход, регистрация и база товаров работают только с запущенным сервером.',
  tg: 'Ҳоло сайт дар реҷаи статикӣ бе сервер кушода шудааст. Воридшавӣ ва сабти ном танҳо бо сервери фаъол кор мекунанд.',
  'uz-Latn':
    'Sayt hozir serversiz statik rejimda ochilgan. Kirish va ro‘yxatdan o‘tish uchun faol server talab qilinadi.',
  'uz-Cyrl':
    'Сайт ҳозир серверсиз статик режимда очилган. Кириш ва рўйхатдан ўтиш учун фаол сервер талаб қилинади.',
  en: 'This site is running in static mode without a connected backend server. Sign-in, registration, and live listings require an active API server.',
};
