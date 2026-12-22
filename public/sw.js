/* BAZARX Service Worker — Background Web Push & Notification Click Handling */

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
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

  const scopeUrl = new URL(self.registration.scope);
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
