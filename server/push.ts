import fs from 'node:fs';
import path from 'node:path';
import { generateVAPIDKeys, sendNotification, setVapidDetails } from 'web-push';
import { db } from './db.ts';
import { loadVapidKeysFromFirestore, saveVapidKeysToFirestore } from './firebase.ts';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
const VAPID_FILE = path.join(DATA_DIR, 'vapid-keys.json');

interface VapidKeyPair {
  publicKey: string;
  privateKey: string;
}

let cachedKeys: VapidKeyPair | null = null;
let initialized = false;

function readLocalKeys(): VapidKeyPair | null {
  try {
    if (!fs.existsSync(VAPID_FILE)) return null;
    const raw = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8')) as Partial<VapidKeyPair>;
    if (raw.publicKey && raw.privateKey) {
      return { publicKey: raw.publicKey, privateKey: raw.privateKey };
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

function writeLocalKeys(keys: VapidKeyPair) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(VAPID_FILE, JSON.stringify(keys, null, 2), 'utf8');
  } catch {
    // Ignore write error in read-only env
  }
}

export async function initWebPush(): Promise<boolean> {
  if (initialized) return Boolean(cachedKeys);
  initialized = true;

  const envPub = process.env.VAPID_PUBLIC_KEY?.trim();
  const envPriv = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() ||
    (process.env.ADMIN_EMAIL ? `mailto:${process.env.ADMIN_EMAIL.trim()}` : 'mailto:support@bazarx.app');

  let keys: VapidKeyPair | null = null;
  if (envPub && envPriv) {
    keys = { publicKey: envPub, privateKey: envPriv };
  } else {
    keys = (await loadVapidKeysFromFirestore()) || readLocalKeys();
    if (!keys) {
      const generated = generateVAPIDKeys();
      keys = { publicKey: generated.publicKey, privateKey: generated.privateKey };
      writeLocalKeys(keys);
      await saveVapidKeysToFirestore(keys);
    }
  }

  try {
    setVapidDetails(subject, keys.publicKey, keys.privateKey);
    cachedKeys = keys;
    return true;
  } catch (err) {
    console.warn('Web Push init warning:', err instanceof Error ? err.message : err);
    cachedKeys = null;
    return false;
  }
}

export function getVapidPublicKey(): string | null {
  return cachedKeys?.publicKey || null;
}

export async function sendWebPushToUser(
  userId: string,
  payload: { title: string; body: string; url?: string; tag?: string }
): Promise<{ sent: number; removed: number }> {
  if (!cachedKeys) return { sent: 0, removed: 0 };
  const subs = db.data.pushSubscriptions.filter((s) => s.userId === userId);
  if (subs.length === 0) return { sent: 0, removed: 0 };

  const body = JSON.stringify({
    title: payload.title.slice(0, 100),
    body: payload.body.slice(0, 240),
    url: payload.url || '/',
    tag: payload.tag || 'bazarx',
  });

  let sent = 0;
  const deadIds = new Set<string>();

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          body,
          { TTL: 86_400, urgency: 'high' }
        );
        sent += 1;
      } catch (err) {
        const statusCode =
          err && typeof err === 'object' && 'statusCode' in err
            ? Number((err as { statusCode?: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          deadIds.add(sub.id);
        }
      }
    })
  );

  if (deadIds.size > 0) {
    db.data.pushSubscriptions = db.data.pushSubscriptions.filter((s) => !deadIds.has(s.id));
    db.save();
  }

  return { sent, removed: deadIds.size };
}

export async function broadcastWebPush(
  payload: { title: string; body: string; url?: string; tag?: string },
  excludeUserId?: string
): Promise<{ sent: number; removed: number }> {
  if (!cachedKeys) return { sent: 0, removed: 0 };
  const subs = db.data.pushSubscriptions.filter(
    (s) => !excludeUserId || s.userId !== excludeUserId
  );
  if (subs.length === 0) return { sent: 0, removed: 0 };

  const body = JSON.stringify({
    title: payload.title.slice(0, 100),
    body: payload.body.slice(0, 240),
    url: payload.url || '/',
    tag: payload.tag || 'bazarx-broadcast',
  });

  let sent = 0;
  const deadIds = new Set<string>();

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          body,
          { TTL: 86_400, urgency: 'normal' }
        );
        sent += 1;
      } catch (err) {
        const statusCode =
          err && typeof err === 'object' && 'statusCode' in err
            ? Number((err as { statusCode?: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          deadIds.add(sub.id);
        }
      }
    })
  );

  if (deadIds.size > 0) {
    db.data.pushSubscriptions = db.data.pushSubscriptions.filter((s) => !deadIds.has(s.id));
    db.save();
  }

  return { sent, removed: deadIds.size };
}

