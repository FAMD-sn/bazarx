/**
 * Permanently wipes all BAZARX user data, drafts, cart, favorites, chat caches,
 * service worker caches, IndexedDB databases, and push subscriptions on this device.
 */
export async function purgeAllLocalUserData(): Promise<void> {
  if (typeof window === 'undefined') return;

  // 1. Unsubscribe browser push notifications if active
  try {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        try {
          const sub = await reg.pushManager.getSubscription();
          if (sub) await sub.unsubscribe();
        } catch {
          // ignore
        }
      }
    }
  } catch {
    // ignore
  }

  // 2. Clear localStorage & sessionStorage
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key) keysToRemove.push(key);
    }
    for (const key of keysToRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }

  try {
    window.sessionStorage.clear();
  } catch {
    // ignore
  }

  // 3. Delete all Service Worker Cache Storage buckets
  try {
    if ('caches' in window) {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
    }
  } catch {
    // ignore
  }

  // 4. Delete IndexedDB databases if browser exposes databases()
  try {
    const idb = window.indexedDB as IDBFactory & {
      databases?: () => Promise<Array<{ name?: string }>>;
    };
    if (idb && typeof idb.databases === 'function') {
      const dbs = await idb.databases();
      for (const info of dbs) {
        if (info?.name) {
          try {
            window.indexedDB.deleteDatabase(info.name);
          } catch {
            // ignore
          }
        }
      }
    }
  } catch {
    // ignore
  }
}
