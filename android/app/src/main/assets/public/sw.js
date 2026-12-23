/* BAZARX Service Worker — Offline App Shell Caching + Background Web Push */

const CACHE_NAME = 'bazarx-shell-v2';

const getScopeBase = () => {
  try {
    return new URL(self.registration.scope);
  } catch {
    return new URL('/', self.location.origin);
  }
};

self.addEventListener('install', (event) => {
  const scope = getScopeBase();
  const precacheUrls = [
    scope.href,
    new URL('manifest.webmanifest', scope).href,
    new URL('favicon.svg', scope).href,
    new URL('pwa-192x192.png', scope).href,
    new URL('pwa-512x512.png', scope).href,
    new URL('apple-touch-icon.png', scope).href,
  ];
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(precacheUrls.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('bazarx-') && k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Never intercept API calls, WebSockets, version checks, or cross-origin requests
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.includes('/ws/')) return;
  if (url.pathname.endsWith('app-version.json') || url.pathname.endsWith('sw.js')) return;

  // Navigation requests: network-first, fall back to cached app shell when offline
  if (req.mode === 'navigate') {
    const scope = getScopeBase();
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(scope.href, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(scope.href).then((cached) => cached || caches.match(req)))
    );
    return;
  }

  // Static app assets: stale-while-revalidate for snappy mobile launches
  const isStaticAsset = /\.(js|css|png|jpg|jpeg|webp|svg|woff2|woff|ico|webmanifest)$/i.test(
    url.pathname
  );
  if (!isStaticAsset) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'BAZARX',
    body: 'Новое уведомление',
    url: '/',
    tag: 'bazarx',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload = {
          title: typeof parsed.title === 'string' && parsed.title ? parsed.title : payload.title,
          body: typeof parsed.body === 'string' ? parsed.body : payload.body,
          url: typeof parsed.url === 'string' && parsed.url ? parsed.url : '/',
          tag: typeof parsed.tag === 'string' && parsed.tag ? parsed.tag : 'bazarx',
        };
      }
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const scopeUrl = getScopeBase();
  const iconUrl = new URL('pwa-192x192.png', scopeUrl).href;

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: iconUrl,
      badge: iconUrl,
      tag: payload.tag,
      renotify: true,
      vibrate: [120, 60, 120],
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawTarget = (event.notification.data && event.notification.data.url) || '/';
  const scopeBase = self.registration.scope.replace(/\/$/, '');
  const cleanRel = String(rawTarget).startsWith('http')
    ? rawTarget
    : `${scopeBase}${String(rawTarget).startsWith('/') ? rawTarget : `/${rawTarget}`}`;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'bazarx:navigate', url: rawTarget });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(cleanRel);
      }
      return undefined;
    })
  );
});
