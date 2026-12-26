import { apiUrl, isStaticWithoutApi } from './api';
import { isNativePlatform } from './native';

export function isPushSupported(): boolean {
  if (typeof window === 'undefined' || isNativePlatform()) return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

export function registerBazarxServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || isNativePlatform() || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  if (!registrationPromise) {
    const base = import.meta.env.BASE_URL || '/';
    const swPath = `${base.endsWith('/') ? base : `${base}/`}sw.js`;
    registrationPromise = navigator.serviceWorker
      .register(swPath, { scope: base })
      .then((reg) => reg)
      .catch(() => {
        registrationPromise = null;
        return null;
      });
  }
  return registrationPromise;
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  const reg = await registerBazarxServiceWorker();
  if (!reg) return null;
  try {
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeToWebPush(token: string): Promise<{
  ok: boolean;
  permission: NotificationPermission;
  error?: string;
}> {
  if (!isPushSupported()) {
    return {
      ok: false,
      permission: 'default',
      error: 'Браузер не поддерживает фоновые push-уведомления.',
    };
  }
  if (isStaticWithoutApi()) {
    return { ok: false, permission: Notification.permission, error: 'Сервер API не подключён.' };
  }

  const permission =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      error:
        permission === 'denied'
          ? 'Уведомления запрещены в настройках браузера.'
          : 'Разрешение на уведомления не было выдано.',
    };
  }

  const reg = await registerBazarxServiceWorker();
  if (!reg) {
    return { ok: false, permission, error: 'Не удалось запустить фоновый сервис уведомлений.' };
  }

  try {
    await navigator.serviceWorker.ready;
    const keyRes = await fetch(apiUrl('/api/push/public-key'));
    const keyData = (await keyRes.json()) as { enabled?: boolean; publicKey?: string | null };
    if (!keyData.enabled || !keyData.publicKey) {
      return { ok: false, permission, error: 'Сервер push-уведомлений ещё не настроен.' };
    }

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const appServerKey = urlBase64ToUint8Array(keyData.publicKey);
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey.buffer as ArrayBuffer,
      });
    }

    const json = sub.toJSON();
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
      return { ok: false, permission, error: 'Не удалось получить ключи подписки.' };
    }

    const saveRes = await fetch(apiUrl('/api/push/subscribe'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        endpoint: json.endpoint,
        keys: {
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
        },
      }),
    });
    if (!saveRes.ok) {
      return { ok: false, permission, error: 'Не удалось сохранить подписку на сервере.' };
    }
    return { ok: true, permission };
  } catch (err) {
    return {
      ok: false,
      permission,
      error: err instanceof Error ? err.message : 'Ошибка подключения push-уведомлений.',
    };
  }
}

export async function unsubscribeFromWebPush(token: string): Promise<boolean> {
  if (!isPushSupported()) return false;
  try {
    const sub = await getCurrentPushSubscription();
    if (!sub) return true;
    const endpoint = sub.endpoint;
    await sub.unsubscribe();
    if (!isStaticWithoutApi() && token) {
      await fetch(apiUrl('/api/push/unsubscribe'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ endpoint }),
      }).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}
