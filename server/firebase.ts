import crypto from 'node:crypto';
import { cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';
import type { DatabaseSchema, RegionInfo } from './types.ts';

let firebaseApp: App | null = null;
let firestoreDb: Firestore | null = null;
let firebaseStorage: Storage | null = null;
let initAttempted = false;
let initError: string | null = null;
let resolvedProjectId: string | null = null;
let resolvedBucketName: string | null = null;

// Track SHA-256 of last synced docs so db.save() only writes diffs (preserves Firestore quota)
const syncedDocHashes = new Map<string, string>();
let syncInFlight: Promise<void> | null = null;
let syncPendingData: DatabaseSchema | null = null;

const ARRAY_COLLECTIONS = [
  'users',
  'businesses',
  'stores',
  'categories',
  'products',
  'plans',
  'subscriptions',
  'adFormats',
  'adBookings',
  'paymentOrders',
  'orderInquiries',
  'telegramVerifications',
  'conversations',
  'messages',
  'reports',
  'auditLogs',
  'financialLedger',
  'notifications',
  'pushSubscriptions',
  'dailyReadQuotas',
  'reviews',
  'reviewRateEvents',
  'refreshSessions',
] as const;

type ArrayCollectionKey = (typeof ARRAY_COLLECTIONS)[number];

function parseServiceAccountFromEnv(): ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() || '';
  if (!raw) return null;
  try {
    const jsonStr = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(jsonStr) as Record<string, unknown>;
    const projectId =
      (typeof parsed.project_id === 'string' && parsed.project_id) ||
      (typeof parsed.projectId === 'string' && parsed.projectId) ||
      process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail =
      (typeof parsed.client_email === 'string' && parsed.client_email) ||
      (typeof parsed.clientEmail === 'string' && parsed.clientEmail);
    const privateKeyRaw =
      (typeof parsed.private_key === 'string' && parsed.private_key) ||
      (typeof parsed.privateKey === 'string' && parsed.privateKey);
    if (!projectId || !clientEmail || !privateKeyRaw) {
      initError = 'FIREBASE_SERVICE_ACCOUNT_JSON is missing project_id, client_email, or private_key.';
      return null;
    }
    return {
      projectId,
      clientEmail,
      privateKey: privateKeyRaw.replace(/\\n/g, '\n'),
    };
  } catch (err) {
    initError = `Invalid FIREBASE_SERVICE_ACCOUNT_JSON: ${err instanceof Error ? err.message : 'parse error'}`;
    return null;
  }
}

export function initFirebaseAdmin(): boolean {
  if (initAttempted) return Boolean(firestoreDb);
  initAttempted = true;

  const sa = parseServiceAccountFromEnv();
  if (!sa) {
    return false;
  }

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || sa.projectId || '';
    const bucketName =
      process.env.FIREBASE_STORAGE_BUCKET?.trim() ||
      (projectId ? `${projectId}.firebasestorage.app` : '');

    firebaseApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(sa),
            projectId,
            storageBucket: bucketName || undefined,
          });

    firestoreDb = getFirestore(firebaseApp);
    firestoreDb.settings({ ignoreUndefinedProperties: true });

    if (bucketName) {
      firebaseStorage = getStorage(firebaseApp);
      resolvedBucketName = bucketName;
    }
    resolvedProjectId = projectId;
    initError = null;
    return true;
  } catch (err) {
    initError = err instanceof Error ? err.message : 'Failed to initialize Firebase Admin SDK';
    firestoreDb = null;
    firebaseStorage = null;
    return false;
  }
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firestoreDb);
}

export function isFirebaseStorageConfigured(): boolean {
  return Boolean(firebaseStorage && resolvedBucketName);
}

export function getFirebasePersistenceStatus() {
  return {
    persistence: firestoreDb ? 'firebase_firestore' : 'local_json_fallback',
    storage: firebaseStorage && resolvedBucketName ? 'firebase_storage' : 'local_inline',
    projectId: resolvedProjectId,
    storageBucket: resolvedBucketName,
    error: initError,
  };
}

function docHash(payload: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 24);
}

function stripLargeInlineFieldsForFirestore<T>(collection: string, item: T): T {
  if (collection === 'paymentOrders' && item && typeof item === 'object') {
    const rec = item as Record<string, unknown>;
    if (rec.receiptStoragePath && rec.receiptImageDataUrl) {
      const { receiptImageDataUrl: _drop, ...compact } = rec;
      return compact as T;
    }
    // Safety guard: never allow raw >700KB base64 inside a Firestore doc (1MiB limit)
    if (typeof rec.receiptImageDataUrl === 'string' && rec.receiptImageDataUrl.length > 700_000) {
      const { receiptImageDataUrl: _drop, ...compact } = rec;
      return compact as T;
    }
  }
  return item;
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[/\\?#\[\]]/g, '_').slice(0, 180);
  return cleaned || `doc_${crypto.randomBytes(4).toString('hex')}`;
}

function normalizeFirestoreValue<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString() as unknown as T;
  if (Array.isArray(value)) {
    return value.map((item) => normalizeFirestoreValue(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.toDate === 'function') {
      try {
        return (obj.toDate() as Date).toISOString() as unknown as T;
      } catch {
        return '' as unknown as T;
      }
    }
    const keys = Object.keys(obj);
    if (
      keys.length === 2 &&
      ((typeof obj._seconds === 'number' && typeof obj._nanoseconds === 'number') ||
        (typeof obj.seconds === 'number' && typeof obj.nanoseconds === 'number'))
    ) {
      const secs = (typeof obj._seconds === 'number' ? obj._seconds : obj.seconds) as number;
      return new Date(secs * 1000).toISOString() as unknown as T;
    }
    const normalized: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      normalized[k] = normalizeFirestoreValue(v);
    }
    return normalized as T;
  }
  return value;
}

export async function loadDatabaseFromFirestore(): Promise<DatabaseSchema | null> {
  if (!firestoreDb) return null;

  const metaSnap = await firestoreDb.collection('meta').doc('settings').get();
  if (!metaSnap.exists) {
    return null;
  }

  const out: Record<string, unknown> = {};
  const nextHashes = new Map<string, string>();

  const settings = normalizeFirestoreValue(metaSnap.data()) as DatabaseSchema['settings'];
  out.settings = settings;
  nextHashes.set('meta:settings', docHash(settings));

  const results = await Promise.all(
    ARRAY_COLLECTIONS.map(async (col) => {
      const snap = await firestoreDb!.collection(col).get();
      return { col, snap };
    })
  );

  for (const { col, snap } of results) {
    const items: Array<Record<string, unknown>> = [];
    for (const d of snap.docs) {
      const payload = normalizeFirestoreValue(d.data());
      items.push(payload);
      nextHashes.set(`${col}:${d.id}`, docHash(payload));
    }
    out[col] = items;
  }

  // Load regions (keyed by country code)
  const regionsSnap = await firestoreDb.collection('regions').get();
  const regions: RegionInfo[] = [];
  for (const d of regionsSnap.docs) {
    const payload = normalizeFirestoreValue(d.data()) as RegionInfo;
    regions.push(payload);
    nextHashes.set(`regions:${d.id}`, docHash(payload));
  }
  out.regions = regions;

  // Load sessions (keyed by tokenHash)
  const sessionsSnap = await firestoreDb.collection('sessions').get();
  const sessions: Array<{ tokenHash: string; userId: string; expiresAt: string }> = [];
  for (const d of sessionsSnap.docs) {
    const payload = normalizeFirestoreValue(d.data()) as {
      tokenHash: string;
      userId: string;
      expiresAt: string;
    };
    sessions.push(payload);
    nextHashes.set(`sessions:${d.id}`, docHash(payload));
  }
  out.sessions = sessions;

  // Hydrate diff cache
  syncedDocHashes.clear();
  for (const [k, v] of nextHashes.entries()) {
    syncedDocHashes.set(k, v);
  }

  return out as unknown as DatabaseSchema;
}

async function performSync(data: DatabaseSchema): Promise<void> {
  if (!firestoreDb) return;

  type Op =
    | { kind: 'set'; col: string; id: string; key: string; hash: string; payload: Record<string, unknown> }
    | { kind: 'del'; col: string; id: string; key: string };

  const ops: Op[] = [];
  const liveKeys = new Set<string>();

  // 1. Settings singleton
  const settingsKey = 'meta:settings';
  const settingsHash = docHash(data.settings);
  liveKeys.add(settingsKey);
  if (syncedDocHashes.get(settingsKey) !== settingsHash) {
    ops.push({
      kind: 'set',
      col: 'meta',
      id: 'settings',
      key: settingsKey,
      hash: settingsHash,
      payload: data.settings as unknown as Record<string, unknown>,
    });
  }

  // 2. Standard array collections
  for (const col of ARRAY_COLLECTIONS) {
    const arr = (data[col as ArrayCollectionKey] || []) as unknown as Array<{ id: string }>;
    for (const rawItem of arr) {
      if (!rawItem || typeof rawItem.id !== 'string') continue;
      const docId = sanitizeDocId(rawItem.id);
      const key = `${col}:${docId}`;
      liveKeys.add(key);
      const compact = stripLargeInlineFieldsForFirestore(col, rawItem);
      const h = docHash(compact);
      if (syncedDocHashes.get(key) !== h) {
        ops.push({
          kind: 'set',
          col,
          id: docId,
          key,
          hash: h,
          payload: compact as unknown as Record<string, unknown>,
        });
      }
    }
  }

  // 3. Regions (keyed by country)
  for (const region of data.regions || []) {
    const docId = sanitizeDocId(region.country);
    const key = `regions:${docId}`;
    liveKeys.add(key);
    const h = docHash(region);
    if (syncedDocHashes.get(key) !== h) {
      ops.push({
        kind: 'set',
        col: 'regions',
        id: docId,
        key,
        hash: h,
        payload: region as unknown as Record<string, unknown>,
      });
    }
  }

  // 4. Sessions (keyed by tokenHash)
  for (const sess of data.sessions || []) {
    if (!sess.tokenHash) continue;
    const docId = sanitizeDocId(sess.tokenHash);
    const key = `sessions:${docId}`;
    liveKeys.add(key);
    const h = docHash(sess);
    if (syncedDocHashes.get(key) !== h) {
      ops.push({
        kind: 'set',
        col: 'sessions',
        id: docId,
        key,
        hash: h,
        payload: sess as unknown as Record<string, unknown>,
      });
    }
  }

  // 5. Deletions (anything previously synced that is no longer present)
  for (const existingKey of Array.from(syncedDocHashes.keys())) {
    if (!liveKeys.has(existingKey)) {
      const idx = existingKey.indexOf(':');
      if (idx > 0) {
        ops.push({
          kind: 'del',
          col: existingKey.slice(0, idx),
          id: existingKey.slice(idx + 1),
          key: existingKey,
        });
      }
    }
  }

  if (ops.length === 0) return;

  // Commit in batches of 400 (Firestore hard limit is 500 writes/batch)
  const CHUNK_SIZE = 400;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    const batch = firestoreDb.batch();
    for (const op of chunk) {
      const ref = firestoreDb.collection(op.col).doc(op.id);
      if (op.kind === 'set') {
        batch.set(ref, op.payload);
      } else {
        batch.delete(ref);
      }
    }
    await batch.commit();
    for (const op of chunk) {
      if (op.kind === 'set') {
        syncedDocHashes.set(op.key, op.hash);
      } else {
        syncedDocHashes.delete(op.key);
      }
    }
  }
}

export async function syncDatabaseToFirestore(data: DatabaseSchema): Promise<void> {
  if (!firestoreDb) return;
  syncPendingData = data;
  if (syncInFlight) return syncInFlight;

  syncInFlight = (async () => {
    try {
      while (syncPendingData) {
        const snapshot = syncPendingData;
        syncPendingData = null;
        await performSync(snapshot);
      }
    } catch (err) {
      console.error('Firestore sync error:', err instanceof Error ? err.message : err);
    } finally {
      syncInFlight = null;
    }
  })();
  return syncInFlight;
}

function extFromMime(mimeType: string): string {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

export async function uploadReceiptToStorage(
  orderCode: string,
  sha256: string,
  buffer: Buffer,
  mimeType: string
): Promise<string | null> {
  if (!firebaseStorage || !resolvedBucketName) return null;
  const safeCode = orderCode.replace(/[^A-Z0-9-]/gi, '');
  const storagePath = `receipts/${safeCode}-${sha256.slice(0, 12)}.${extFromMime(mimeType)}`;
  const bucket = firebaseStorage.bucket(resolvedBucketName);
  const file = bucket.file(storagePath);
  await file.save(buffer, {
    contentType: mimeType,
    resumable: false,
    metadata: {
      cacheControl: 'private, max-age=0',
      metadata: {
        orderCode: safeCode,
        sha256,
      },
    },
  });
  return storagePath;
}

export async function downloadReceiptFromStorage(
  storagePath: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!firebaseStorage || !resolvedBucketName) return null;
  // Confinement check: only allow reading inside receipts/
  if (!storagePath.startsWith('receipts/') || storagePath.includes('..')) return null;
  try {
    const bucket = firebaseStorage.bucket(resolvedBucketName);
    const file = bucket.file(storagePath);
    const [exists] = await file.exists();
    if (!exists) return null;
    const [meta] = await file.getMetadata();
    const [buffer] = await file.download();
    return {
      buffer,
      mimeType: typeof meta.contentType === 'string' ? meta.contentType : 'image/jpeg',
    };
  } catch {
    return null;
  }
}

export async function uploadProductImageToStorage(
  storeId: string,
  productId: string,
  index: number,
  buffer: Buffer,
  mimeType: string
): Promise<string | null> {
  if (!firebaseStorage || !resolvedBucketName) return null;
  const hash8 = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
  const safeStore = storeId.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeProd = productId.replace(/[^a-zA-Z0-9_-]/g, '');
  const storagePath = `products/${safeStore}/${safeProd}-${index}-${hash8}.${extFromMime(mimeType)}`;
  const downloadToken = crypto.randomUUID();
  const bucket = firebaseStorage.bucket(resolvedBucketName);
  const file = bucket.file(storagePath);
  await file.save(buffer, {
    contentType: mimeType,
    resumable: false,
    metadata: {
      cacheControl: 'public, max-age=31536000, immutable',
      metadata: {
        firebaseStorageDownloadTokens: downloadToken,
      },
    },
  });
  return `https://firebasestorage.googleapis.com/v0/b/${resolvedBucketName}/o/${encodeURIComponent(storagePath)}?alt=media&token=${downloadToken}`;
}

export function extractProductStoragePathFromUrl(url: string): string | null {
  if (typeof url !== 'string' || !url) return null;
  try {
    // Handle proxy URLs like .../api/media/product?path=products/...
    if (url.includes('/api/media/product?')) {
      const parsed = url.startsWith('http') ? new URL(url) : new URL(url, 'http://localhost');
      const p = parsed.searchParams.get('path') || '';
      if (p.startsWith('products/') && !p.includes('..') && !p.includes('\\')) return p;
    }
    // Handle direct Firebase Storage URLs
    const markerMatch = url.match(/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([^/]+)\/o\/([^?]+)/);
    if (markerMatch) {
      if (resolvedBucketName && markerMatch[1] !== resolvedBucketName) return null;
      const decoded = decodeURIComponent(markerMatch[2]);
      if (decoded.startsWith('products/') && !decoded.includes('..') && !decoded.includes('\\')) {
        return decoded;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function downloadProductImageFromStorage(
  storagePath: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!firebaseStorage || !resolvedBucketName) return null;
  if (!storagePath.startsWith('products/') || storagePath.includes('..') || storagePath.includes('\\')) {
    return null;
  }
  try {
    const bucket = firebaseStorage.bucket(resolvedBucketName);
    const file = bucket.file(storagePath);
    const [exists] = await file.exists();
    if (!exists) return null;
    const [meta] = await file.getMetadata();
    const [buffer] = await file.download();
    return {
      buffer,
      mimeType: typeof meta.contentType === 'string' ? meta.contentType : 'image/jpeg',
    };
  } catch {
    return null;
  }
}

export async function deleteProductImagesFromStorage(imageUrls: string[]): Promise<void> {
  if (!firebaseStorage || !resolvedBucketName || imageUrls.length === 0) return;
  const bucket = firebaseStorage.bucket(resolvedBucketName);
  for (const url of imageUrls) {
    const storagePath = extractProductStoragePathFromUrl(url);
    if (!storagePath) continue;
    try {
      await bucket.file(storagePath).delete({ ignoreNotFound: true });
    } catch {
      // Non-fatal cleanup error
    }
  }
}

export async function loadVapidKeysFromFirestore(): Promise<{
  publicKey: string;
  privateKey: string;
} | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await firestoreDb.collection('meta').doc('vapid').get();
    if (!snap.exists) return null;
    const data = snap.data() as { publicKey?: unknown; privateKey?: unknown } | undefined;
    if (
      data &&
      typeof data.publicKey === 'string' &&
      data.publicKey.length > 20 &&
      typeof data.privateKey === 'string' &&
      data.privateKey.length > 20
    ) {
      return { publicKey: data.publicKey, privateKey: data.privateKey };
    }
  } catch {
    // Ignore read error
  }
  return null;
}

export async function saveVapidKeysToFirestore(keys: {
  publicKey: string;
  privateKey: string;
}): Promise<void> {
  if (!firestoreDb) return;
  try {
    await firestoreDb.collection('meta').doc('vapid').set({
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Non-fatal
  }
}
