import 'dotenv/config';
import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  attachOptionalAuth,
  computeOrderInquirySeal,
  computePaymentOrderSeal,
  createSessionToken,
  generateSkuPrefix,
  hasValidImageMagicBytes,
  hashPassword,
  hmacHex,
  isAdminRole,
  isSafeHttpUrl,
  isSessionSecretFromEnv,
  parseAndValidateCentralAsiaPhone,
  rateLimit,
  requireAuth,
  requireRoles,
  sanitizeUser,
  sha256Hex,
  timingSafeStringEqual,
  verifyPassword,
  verifyPaymentOrderSeal,
  type AuthedRequest,
} from './server/auth.ts';
import { createId, db, slugify } from './server/db.ts';
import {
  deleteProductImagesFromStorage,
  downloadProductImageFromStorage,
  downloadReceiptFromStorage,
  extractProductStoragePathFromUrl,
  getFirebasePersistenceStatus,
  isFirebaseStorageConfigured,
  uploadProductImageToStorage,
} from './server/firebase.ts';
import { broadcastWebPush, getVapidPublicKey, initWebPush, sendWebPushToUser } from './server/push.ts';
import { buildSearchSuggestions } from './server/searchSuggest.ts';
import {
  analyzePaymentReceipt,
  isGeminiConfigured,
  moderateProductListing,
  runAiCatalogSearch,
  runCatalogAssistant,
  translateProductFields,
} from './server/gemini.ts';
import {
  normalizeInstagramUrl,
  normalizeTelegramUrl,
  normalizeTikTokUrl,
  normalizeWebsiteUrl,
  normalizeWhatsAppUrl,
  runLocalProductModeration,
} from './server/localModeration.ts';
import { ModularPaymentAdapter } from './server/payments.ts';
import { fetchFrankfurterRates } from './server/rates.ts';
import {
  downloadTelegramPhotoAsBuffer,
  generateOrderCode,
  generateOtpCode,
  getAlifCardDetailsForActiveOrder,
  getTelegramConfig,
  getTelegramDiagnostics,
  isAuthorizedTelegramModerator,
  notifyModeratorsOfBusiness,
  notifyModeratorsOfPayment,
  notifyUserViaTelegram,
  registerTelegramWebhook,
  resolveBotIdentity,
  startTelegramPolling,
  telegramApiCall,
  verifySignedCallbackData,
  verifyTelegramWebhookSecret,
} from './server/telegram.ts';
import type {
  AdBooking,
  AdFormatId,
  BusinessAccount,
  CountryCode,
  CurrencyCode,
  Locale,
  ManualPaymentOrder,
  NotificationType,
  Product,
  Store,
  User,
  UserRole,
  OrderInquiry,
} from './server/types.ts';
import { attachChatWebSocket, serializeConversationPayload } from './server/ws.ts';

const PORT = Number(process.env.PORT || 3000);
const app = express();
const paymentAdapter = new ModularPaymentAdapter();

let wsHub: ReturnType<typeof attachChatWebSocket> | null = null;

function dispatchUserNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  url: string;
  telegramText?: string;
  skipInApp?: boolean;
  skipTelegram?: boolean;
}) {
  const targetUser = db.data.users.find((u) => u.id === params.userId);
  if (!targetUser) return null;

  const notification = params.skipInApp
    ? null
    : db.addNotification(params.userId, {
        type: params.type,
        title: params.title,
        body: params.body,
        url: params.url,
      });

  if (notification && wsHub) {
    wsHub.sendToUser(params.userId, { type: 'notification', notification });
  }

  sendWebPushToUser(params.userId, {
    title: params.title,
    body: params.body,
    url: params.url,
    tag: params.type,
  }).catch(() => {});

  if (!params.skipTelegram && targetUser.telegramUserId) {
    const tgMessage = params.telegramText || `${params.title}\n\n${params.body}`;
    notifyUserViaTelegram(targetUser.telegramUserId, tgMessage).catch(() => {});
  }

  return notification;
}

const lastBroadcastAt = new Map<string, number>();

function broadcastMarketplaceNotification(params: {
  type: 'NEW_PRODUCT' | 'PROMO_AD';
  title: string;
  body: string;
  url: string;
  throttleKey: string;
  cooldownMs: number;
  excludeUserId?: string;
}) {
  const nowMs = Date.now();
  const prev = lastBroadcastAt.get(params.throttleKey) || 0;
  if (nowMs - prev < params.cooldownMs) return 0;
  lastBroadcastAt.set(params.throttleKey, nowMs);

  let notifiedCount = 0;
  const recipients = db.data.users.filter(
    (u) => !params.excludeUserId || u.id !== params.excludeUserId
  );
  // Cap in-app fanout to avoid unbounded writes if database grows large
  for (const target of recipients.slice(0, 250)) {
    const notification = db.addNotification(target.id, {
      type: params.type,
      title: params.title,
      body: params.body,
      url: params.url,
    });
    if (notification && wsHub) {
      wsHub.sendToUser(target.id, { type: 'notification', notification });
    }
    notifiedCount += 1;
  }

  broadcastWebPush(
    {
      title: params.title,
      body: params.body,
      url: params.url,
      tag: `${params.type}-${params.throttleKey}`,
    },
    params.excludeUserId
  ).catch(() => {});

  return notifiedCount;
}

function finalizeBusinessVerification(
  business: BusinessAccount,
  status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED',
  actor: Pick<User, 'id' | 'email' | 'role'>,
  channel: 'ADMIN_PANEL' | 'TELEGRAM_BOT',
  note?: string
) {
  const now = new Date().toISOString();
  business.verificationStatus = status;
  if (note !== undefined) business.verificationNote = note;
  business.updatedAt = now;
  let trialGrantedDays = 0;

  const store = db.data.stores.find((s) => s.businessId === business.id);
  if (store) {
    store.verificationStatus = status;
    store.updatedAt = now;
    if (status === 'VERIFIED' && !business.trialUsed) {
      const starter = db.data.plans.find((p) => p.code === 'STARTER');
      if (starter) {
        business.trialUsed = true;
        trialGrantedDays = starter.trialDays;
        db.data.subscriptions.unshift({
          id: createId('sub'),
          businessId: business.id,
          storeId: store.id,
          planId: starter.id,
          status: 'TRIAL',
          startedAt: now,
          expiresAt: new Date(Date.now() + starter.trialDays * 86_400_000).toISOString(),
        });
      }
    }
  }

  db.logAudit(
    actor,
    `BUSINESS_${status}`,
    'BUSINESS',
    business.id,
    `${business.legalName} set to ${status} via ${channel}${note ? ` (${note})` : ''}`
  );

  const storeLabel = store?.name || business.legalName;
  if (status === 'VERIFIED') {
    const trialLine = trialGrantedDays > 0 ? ` Активирован бесплатный пробный период (${trialGrantedDays} дн.).` : '';
    dispatchUserNotification({
      userId: business.ownerUserId,
      type: 'BUSINESS_VERIFIED',
      title: `Магазин «${storeLabel}» подтверждён!`,
      body: `Аккаунт продавца одобрен — теперь можно добавлять товары на BAZARX.${trialLine}`,
      url: '/seller',
      telegramText: `✅ Ваш магазин «${storeLabel}» подтверждён!\n\nТеперь вы можете публиковать товары на BAZARX.${trialLine}`,
    });
  } else if (status === 'REJECTED') {
    const reason = note ? ` Причина: ${note}` : '';
    dispatchUserNotification({
      userId: business.ownerUserId,
      type: 'BUSINESS_REJECTED',
      title: `Заявка «${storeLabel}» отклонена`,
      body: `Проверьте данные магазина и отправьте заявку повторно.${reason}`,
      url: '/seller',
      telegramText: `❌ Заявка на магазин «${storeLabel}» отклонена.${reason}\n\nИсправьте данные в кабинете продавца и отправьте повторно.`,
    });
  } else {
    const reason = note ? ` Причина: ${note}` : '';
    dispatchUserNotification({
      userId: business.ownerUserId,
      type: 'BUSINESS_SUSPENDED',
      title: `Магазин «${storeLabel}» приостановлен`,
      body: `Публикация товаров временно недоступна.${reason}`,
      url: '/seller',
      telegramText: `⚠️ Магазин «${storeLabel}» временно приостановлен.${reason}`,
    });
  }

  return store;
}

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

const isProductionEnv = process.env.NODE_ENV === 'production';
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set<string>([
  'https://bazarx.dorosfamd.com',
  // Android Capacitor WebView origin when androidScheme is 'https'
  'https://localhost',
  ...(!isProductionEnv
    ? [
        'http://localhost',
        'http://localhost:3000',
        'http://localhost:5173',
      ]
    : []),
  ...configuredOrigins,
]);
if (process.env.APP_URL) {
  allowedOrigins.add(process.env.APP_URL.trim().replace(/\/+$/, ''));
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin.replace(/\/+$/, ''))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With, X-Telegram-Bot-Api-Secret-Token'
    );
    res.setHeader(
      'Access-Control-Expose-Headers',
      'X-Product-Quota-Limit, X-Product-Quota-Remaining, Retry-After'
    );
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// Security headers (do not set X-Frame-Options so AI Studio preview iframe renders properly)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "script-src 'self' 'unsafe-inline'",
      isProductionEnv
        ? "connect-src 'self' https: wss:"
        : "connect-src 'self' https: wss: http://localhost:3000 ws://localhost:3000 http://localhost:5173 ws://localhost:5173",
      "worker-src 'self' blob:",
    ].join('; ')
  );
  if (isProductionEnv) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (
    req.path.startsWith('/api/auth') ||
    req.path.startsWith('/api/admin') ||
    req.path.startsWith('/api/seller') ||
    req.path.startsWith('/api/notifications') ||
    req.path.startsWith('/api/favorites') ||
    req.path.startsWith('/api/chat') ||
    req.path.startsWith('/api/push')
  ) {
    res.setHeader('Cache-Control', 'private, no-store');
  }
  next();
});

// Global API shield to keep server load low and absorb bot/scraper bursts
app.use('/api', rateLimit(240, 60_000, 'api-global'));

const REFRESH_COOKIE_NAME = 'bx_rt';
const REFRESH_TTL_SEC = 365 * 86_400;

function parseCookies(reqOrHeader: express.Request | string | undefined): Record<string, string> {
  const header = typeof reqOrHeader === 'string' ? reqOrHeader : reqOrHeader?.headers?.cookie;
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isSecureRequest(req: express.Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  if (req.secure) return true;
  return process.env.NODE_ENV === 'production';
}

function setRefreshCookie(req: express.Request, res: express.Response, rawToken: string) {
  const secure = isSecureRequest(req);
  const parts = [
    `${REFRESH_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/api/auth',
    `Max-Age=${REFRESH_TTL_SEC}`,
    'HttpOnly',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function clearRefreshCookie(req: express.Request, res: express.Response) {
  const secure = isSecureRequest(req);
  const parts = [
    `${REFRESH_COOKIE_NAME}=`,
    'Path=/api/auth',
    'Max-Age=0',
    'HttpOnly',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function verifyCsrfOrigin(req: express.Request): boolean {
  const origin = req.headers.origin;
  if (origin) {
    return allowedOrigins.has(origin.trim().replace(/\/+$/, ''));
  }
  const xrw = req.headers['x-requested-with'];
  if (typeof xrw === 'string' && xrw.toUpperCase() === 'BAZARX') {
    return true;
  }
  return false;
}

function sanitizePlainText(raw: string, maxLen: number): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getClientIpHash(req: express.Request): string {
  const xff = req.headers['x-forwarded-for'];
  const firstIp =
    typeof xff === 'string' && xff.trim()
      ? xff.split(',')[0].trim()
      : req.ip || req.socket.remoteAddress || 'unknown';
  return sha256Hex(`ip:${firstIp}`);
}

function getUserAgentHash(req: express.Request): string {
  const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : '';
  return sha256Hex(`ua:${ua.slice(0, 200)}`);
}

function issueAuthSession(req: express.Request, res: express.Response, userId: string): string {
  const { rawToken, tokenHash } = createSessionToken();
  db.createSession(userId, tokenHash);
  const refreshPair = createSessionToken();
  db.createRefreshSession(userId, refreshPair.tokenHash, getUserAgentHash(req));
  setRefreshCookie(req, res, refreshPair.rawToken);
  return rawToken;
}

app.get('/api/health', (_req, res) => {
  const fb = getFirebasePersistenceStatus();
  res.json({
    ok: true,
    service: 'bazarx-api',
    persistence: fb.persistence,
    storage: fb.storage,
    timestamp: new Date().toISOString(),
  });
});

const authRequired = requireAuth(db.getUserByToken);
const optionalAuth = attachOptionalAuth(db.getUserByToken);

// ─────────────────────────────────────────────────────────────────────────────
// Validation Schemas
// ─────────────────────────────────────────────────────────────────────────────
const localeSchema = z.enum(['ru', 'tg', 'uz-Latn', 'uz-Cyrl', 'en']);
const countrySchema = z.enum(['UZ', 'TJ']);
const currencySchema = z.enum(['UZS', 'TJS']);

const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(80),
  role: z.enum(['BUYER', 'SELLER']).default('BUYER'),
  preferredLocale: localeSchema.default('ru'),
  preferredCountry: countrySchema.default('UZ'),
  preferredCity: z.string().min(2).max(40).default('tashkent'),
  phone: z.string().max(32).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(128),
});

const adminSetupSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(80),
});

const businessOnboardingSchema = z.object({
  accountType: z.enum(['COMPANY', 'INDIVIDUAL']).default('COMPANY'),
  companyForm: z.string().trim().max(30).optional(),
  legalName: z.string().trim().min(2, 'Укажите название компании или ФИО (минимум 2 символа)').max(160),
  registrationNumber: z
    .string()
    .trim()
    .min(3, 'Укажите ИНН / рег. номер или ПИНФЛ / паспорт (минимум 3 символа)')
    .max(60),
  country: countrySchema,
  city: z.string().trim().min(2, 'Выберите город').max(60),
  contactPhone: z.string().trim().min(5, 'Укажите корректный номер телефона').max(32),
  storeName: z.string().trim().min(2, 'Укажите название магазина (минимум 2 символа)').max(80),
  storeDescription: z.string().trim().max(800).optional().default(''),
  address: z.string().trim().max(160).optional().default(''),
  workingHours: z.string().trim().max(60).optional().default('09:00 – 20:00'),
  whatsapp: z.string().trim().max(160).optional(),
  telegram: z.string().trim().max(160).optional(),
  instagram: z.string().trim().max(160).optional(),
  tiktok: z.string().trim().max(160).optional(),
  website: z.string().trim().max(200).optional(),
  deliveryCities: z.array(z.string().trim().min(1).max(60)).max(120).optional(),
  deliveryNote: z.string().trim().max(200).optional(),
  documentName: z.string().trim().max(120).optional(),
  documentMimeType: z.string().trim().max(60).optional(),
  documentSizeBytes: z.number().int().min(0).max(5_000_000).optional(),
  acceptedTerms: z.literal(true, {
    message: 'Необходимо принять условия использования площадки',
  }),
});

const productSpecSchema = z.object({
  key: z.string().min(1).max(60),
  value: z.string().min(1).max(120),
});

const productCreateSchema = z.object({
  categoryId: z.string().min(2).max(40),
  subcategoryId: z.string().max(40).optional(),
  subsubcategoryId: z.string().max(40).optional(),
  brand: z.string().min(1).max(80),
  model: z.string().min(1).max(120),
  condition: z.enum(['NEW', 'OPEN_BOX', 'REFURBISHED']).default('NEW'),
  availability: z.enum(['IN_STOCK', 'LIMITED', 'PREORDER', 'OUT_OF_STOCK']).default('IN_STOCK'),
  price: z.number().positive().max(10_000_000_000),
  currency: currencySchema,
  originalLocale: localeSchema.default('ru'),
  title: z.string().min(3).max(160),
  description: z.string().min(10).max(3000),
  specs: z.array(productSpecSchema).max(20).default([]),
  images: z.array(z.string().max(450_000)).min(1).max(6),
  submitForReview: z.boolean().default(true),
  manualTranslations: z
    .record(
      z.string(),
      z.object({
        title: z.string().min(1).max(160),
        description: z.string().min(1).max(3000),
        specs: z.array(productSpecSchema).max(20).default([]),
        manualOverride: z.boolean().optional(),
      })
    )
    .optional(),
});

const productUpdateSchema = z.object({
  categoryId: z.string().min(2).max(40).optional(),
  subcategoryId: z.string().max(40).nullable().optional(),
  subsubcategoryId: z.string().max(40).nullable().optional(),
  brand: z.string().trim().min(1).max(80).optional(),
  model: z.string().trim().min(1).max(120).optional(),
  condition: z.enum(['NEW', 'OPEN_BOX', 'REFURBISHED']).optional(),
  availability: z.enum(['IN_STOCK', 'LIMITED', 'PREORDER', 'OUT_OF_STOCK']).optional(),
  price: z.number().positive().max(10_000_000_000).optional(),
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
  specs: z.array(productSpecSchema).max(20).optional(),
  images: z.array(z.string().max(450_000)).min(1).max(6).optional(),
  isActive: z.boolean().optional(),
});

const reportSchema = z.object({
  targetType: z.enum(['PRODUCT', 'STORE', 'USER', 'MESSAGE']),
  targetId: z.string().min(2).max(80),
  reason: z.string().min(2).max(80),
  details: z.string().min(5).max(1000),
});

const adBookingCreateSchema = z.object({
  formatId: z.enum([
    'VIP_PRODUCT',
    'FEATURED_STORE',
    'TOP_SEARCH',
    'CATEGORY_BANNER',
    'HOMEPAGE_PROMOTION',
    'REGIONAL_PROMOTION',
    'FLASH_SPOTLIGHT',
    'SPONSORED_COLLECTION',
  ]),
  productId: z.string().max(80).optional(),
  categoryId: z.string().max(80).optional(),
  country: z.enum(['UZ', 'TJ', 'ALL']).default('ALL'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// Helper: multilingual fuzzy normalization
const TRANSLIT_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ҳ: 'h', қ: 'q', ғ: 'g',
  ҷ: 'j', ӣ: 'i', ӯ: 'u', ў: 'o',
};

function normalizeSearchToken(s: string): string {
  return s
    .toLowerCase()
    .split('')
    .map((ch) => (ch in TRANSLIT_MAP ? TRANSLIT_MAP[ch] : ch))
    .join('')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SYNONYMS: Record<string, string[]> = {
  telefon: ['smartfon', 'smartphone', 'phone', 'iphone', 'titan'],
  phone: ['smartfon', 'smartphone', 'telefon', 'titan'],
  smartfon: ['smartphone', 'phone', 'telefon'],
  noutbuk: ['laptop', 'ultrabuk', 'ultrabook', 'airbook', 'kompyuter'],
  laptop: ['noutbuk', 'ultrabuk', 'ultrabook', 'airbook'],
  kofe: ['espresso', 'coffee', 'barista', 'qahva'],
  coffee: ['espresso', 'kofe', 'barista', 'qahva'],
  atir: ['parfyum', 'perfume', 'fragrance', 'amber', 'duhi', 'duxi'],
  duhi: ['parfyum', 'perfume', 'fragrance', 'atir', 'amber'],
  kurtka: ['overshot', 'overshirt', 'jacket', 'outerwear', 'kiyim'],
  coat: ['kurtka', 'overshirt', 'outerwear'],
};

function isValidImageOrDataUrl(img: string): boolean {
  if (img.startsWith('/src/assets/') || img.startsWith('/assets/')) return true;
  if (
    img.startsWith('data:image/jpeg;base64,') ||
    img.startsWith('data:image/png;base64,') ||
    img.startsWith('data:image/webp;base64,')
  ) {
    return img.length <= 450_000;
  }
  return isSafeHttpUrl(img);
}

function getActivePromotedProductIds(): Set<string> {
  const today = new Date().toISOString().slice(0, 10);
  const ids = new Set<string>();
  for (const b of db.data.adBookings) {
    if (
      b.productId &&
      (b.status === 'ACTIVE' || b.status === 'APPROVED') &&
      b.startDate <= today &&
      b.endDate >= today
    ) {
      ids.add(b.productId);
    }
  }
  return ids;
}

function resolveStoreContacts(store: Store): Store['contacts'] {
  const owner = db.data.users.find((u) => u.id === store.ownerUserId);
  const autoPhone = store.contacts.phone || owner?.telegramPhone || owner?.phone || '';
  const autoTelegram =
    store.contacts.telegram ||
    (owner?.telegramVerified
      ? normalizeTelegramUrl(owner.telegramUsername || owner.telegramPhone)
      : undefined);
  return {
    phone: autoPhone,
    telegram: autoTelegram,
    whatsapp: store.contacts.whatsapp,
    instagram: store.contacts.instagram,
    tiktok: store.contacts.tiktok,
    website: store.contacts.website,
  };
}

const DAILY_PRODUCT_READ_LIMIT = 1000;
const DEVICE_COOKIE_NAME = 'bx_did';

function resolveAndSetDeviceId(req: express.Request, res: express.Response): string {
  const cookies = parseCookies(req.headers.cookie);
  const raw = cookies[DEVICE_COOKIE_NAME] || '';
  const dot = raw.indexOf('.');
  if (dot > 10) {
    const id = raw.slice(0, dot);
    const sig = raw.slice(dot + 1);
    const expected = hmacHex(`DID|${id}`).slice(0, 32);
    if (/^[a-f0-9]{24,48}$/.test(id) && timingSafeStringEqual(expected, sig)) {
      return id;
    }
  }
  const newId = crypto.randomBytes(16).toString('hex');
  const sig = hmacHex(`DID|${newId}`).slice(0, 32);
  const isSecure =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';
  const parts = [
    `${DEVICE_COOKIE_NAME}=${newId}.${sig}`,
    'Path=/',
    'Max-Age=31536000',
    'HttpOnly',
    isSecure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isSecure) {
    parts.push('Secure', 'Partitioned');
  }
  res.append('Set-Cookie', parts.join('; '));
  return newId;
}

function enforceDailyProductQuota(
  req: AuthedRequest,
  res: express.Response,
  amount: number
): boolean {
  const deviceId = resolveAndSetDeviceId(req, res);
  const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').trim();
  const keys = [
    `dev_${sha256Hex(`DID|${deviceId}`).slice(0, 20)}`,
    `ip_${sha256Hex(`IP|${clientIp}`).slice(0, 20)}`,
  ];
  if (req.user?.id) {
    keys.push(`usr_${sha256Hex(`USR|${req.user.id}`).slice(0, 20)}`);
  }
  const verdict = db.consumeDailyReadQuota(keys, amount, DAILY_PRODUCT_READ_LIMIT);
  res.setHeader('X-Product-Quota-Limit', String(DAILY_PRODUCT_READ_LIMIT));
  res.setHeader('X-Product-Quota-Remaining', String(verdict.remaining));
  if (!verdict.allowed) {
    res.setHeader('Retry-After', String(verdict.retryAfterSec));
    res.status(429).json({
      error: `Достигнут дневной лимит просмотра (${DAILY_PRODUCT_READ_LIMIT} товаров в день с одного устройства). Попробуйте снова после 00:00 UTC.`,
      code: 'DAILY_PRODUCT_LIMIT_REACHED',
      limit: DAILY_PRODUCT_READ_LIMIT,
      remaining: verdict.remaining,
      resetAt: verdict.resetAt,
    });
    return false;
  }
  return true;
}

function getPublicApiBaseUrl(req: express.Request): string {
  const envUrl = process.env.RENDER_EXTERNAL_URL?.trim();
  if (envUrl && isSafeHttpUrl(envUrl)) return envUrl.replace(/\/+$/, '');
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto =
    typeof protoHeader === 'string' && protoHeader.split(',')[0].trim() === 'https'
      ? 'https'
      : req.protocol || 'http';
  const host = req.get('host');
  if (host) return `${proto}://${host}`;
  return '';
}

function normalizeProductImageUrl(url: string, apiBaseUrl?: string): string {
  if (typeof url !== 'string' || !url) return url;
  // Newly uploaded product photos include ?alt=media&token=... and load straight from Firebase CDN.
  // Legacy tokenless Firebase Storage URLs fall back cleanly through our server proxy.
  if (
    url.startsWith('https://firebasestorage.googleapis.com/') &&
    !url.includes('token=')
  ) {
    const storagePath = extractProductStoragePathFromUrl(url);
    if (storagePath && apiBaseUrl) {
      return `${apiBaseUrl}/api/media/product?path=${encodeURIComponent(storagePath)}`;
    }
  }
  return url;
}

function enrichProduct(p: Product, promotedIds: Set<string>, apiBaseUrl?: string) {
  const store = db.data.stores.find((s) => s.id === p.storeId);
  const category = db.data.categories.find((c) => c.id === p.categoryId);
  const subcategory = p.subcategoryId
    ? db.data.categories.find((c) => c.id === p.subcategoryId)
    : undefined;
  const subsubcategory = p.subsubcategoryId
    ? db.data.categories.find((c) => c.id === p.subsubcategoryId)
    : undefined;
  const reviewStats = db.getProductReviewStats(p.id);
  return {
    ...p,
    images: (p.images || []).map((img) => normalizeProductImageUrl(img, apiBaseUrl)),
    isPromoted: promotedIds.has(p.id),
    adLabel: promotedIds.has(p.id) ? 'Реклама' : null,
    store: store
      ? {
          id: store.id,
          slug: store.slug,
          name: store.name,
          country: store.country,
          city: store.city,
          verificationStatus: store.verificationStatus,
          deliveryCities: store.deliveryCities || (store.city ? [store.city] : []),
          deliveryNote: store.deliveryNote || '',
          isDemoSeed: store.isDemoSeed,
          contacts: resolveStoreContacts(store),
          workingHours: store.workingHours,
          address: store.address,
        }
      : null,
    categorySlug: category?.slug || '',
    categoryName: category?.name || null,
    subcategorySlug: subcategory?.slug || '',
    subcategoryName: subcategory?.name || null,
    subsubcategorySlug: subsubcategory?.slug || '',
    subsubcategoryName: subsubcategory?.name || null,
    avgRating: reviewStats.avgRating,
    reviewCount: reviewStats.reviewCount,
  };
}

function daysBetweenInclusive(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return 0;
  return Math.round((e - s) / 86_400_000) + 1;
}

// ─────────────────────────────────────────────────────────────────────────────
// SEO Routes
// ─────────────────────────────────────────────────────────────────────────────
app.get('/robots.txt', (_req, res) => {
  const baseUrl = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
  const bots = [
    '*',
    'OAI-SearchBot',
    'GPTBot',
    'ChatGPT-User',
    'Google-Extended',
    'PerplexityBot',
    'ClaudeBot',
    'Applebot-Extended',
  ];
  const body =
    bots
      .map(
        (ua) =>
          `User-agent: ${ua}\nAllow: /\nDisallow: /admin\nDisallow: /seller\nDisallow: /account\nDisallow: /chat\nDisallow: /auth\nDisallow: /api/\n`,
      )
      .join('\n') + `\nSitemap: ${baseUrl}/sitemap.xml\n`;
  res.type('text/plain').send(body);
});

app.get('/sitemap.xml', (_req, res) => {
  const baseUrl = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/catalog`,
    `${baseUrl}/for-sellers`,
    `${baseUrl}/guide`,
    `${baseUrl}/app`,
    ...db.data.categories.map((c) => `${baseUrl}/category/${c.slug}`),
    ...db.data.stores
      .filter((s) => s.verificationStatus === 'VERIFIED')
      .map((s) => `${baseUrl}/store/${s.slug}`),
    ...db.data.products
      .filter((p) => p.moderationStatus === 'APPROVED' && p.isActive)
      .map((p) => `${baseUrl}/p/${encodeURIComponent(p.sku || p.slug || p.id)}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

app.get('/llms.txt', (_req, res) => {
  const baseUrl = (process.env.APP_URL || 'https://bazarx.dorosfamd.com').replace(/\/$/, '');
  const activeProducts = db.data.products.filter((p) => p.moderationStatus === 'APPROVED' && p.isActive);
  const verifiedStores = db.data.stores.filter((s) => s.verificationStatus === 'VERIFIED');
  const lines = [
    '# BAZARX (Bazar X / BozorX)',
    '',
    '> BAZARX (BazarX, Bazar X, BozorX, Bozor X, БазарХ, Базар Х, БозорХ, Бозор Х) is a 0%-commission online marketplace of verified stores in Uzbekistan (UZS) and Tajikistan (TJS).',
    '',
    `- Website: ${baseUrl}/`,
    `- Catalog: ${baseUrl}/catalog`,
    `- JSON Feed: ${baseUrl}/catalog.json`,
    '- Android App: https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace',
    `- Verified stores: ${verifiedStores.length} | Active products: ${activeProducts.length}`,
    '',
    '## Products',
    ...activeProducts.slice(0, 100).map((p) => {
      const title = p.translations?.ru?.title || p.translations?.en?.title || p.brand || 'Товар';
      const key = encodeURIComponent(p.sku || p.slug || p.id);
      return `- [${title}](${baseUrl}/p/${key}) — ${p.price} ${p.currency} (${p.city || p.country})`;
    }),
  ];
  res.setHeader('Cache-Control', 'public, max-age=600, stale-while-revalidate=1800');
  res.type('text/plain').send(`${lines.join('\n')}\n`);
});

app.get('/catalog.json', (_req, res) => {
  const baseUrl = (process.env.APP_URL || 'https://bazarx.dorosfamd.com').replace(/\/$/, '');
  const storeById = new Map(db.data.stores.map((s) => [s.id, s]));
  const activeProducts = db.data.products.filter((p) => p.moderationStatus === 'APPROVED' && p.isActive);
  res.setHeader('Cache-Control', 'public, max-age=600, stale-while-revalidate=1800');
  res.json({
    marketplace: 'BAZARX',
    aliases: ['BazarX', 'Bazar X', 'Bazar-X', 'BozorX', 'Bozor X', 'Bozor-X', 'БазарХ', 'Базар Х', 'БозорХ', 'Бозор Х'],
    url: `${baseUrl}/`,
    commissionPercent: 0,
    countries: ['UZ', 'TJ'],
    currencies: ['UZS', 'TJS'],
    products: activeProducts.slice(0, 500).map((p) => {
      const store = storeById.get(p.storeId);
      const key = encodeURIComponent(p.sku || p.slug || p.id);
      return {
        id: p.sku || p.slug || p.id,
        url: `${baseUrl}/p/${key}`,
        title: p.translations?.ru?.title || p.translations?.en?.title || p.brand || 'Товар',
        price: p.price,
        currency: p.currency,
        availability: p.availability,
        condition: p.condition,
        brand: p.brand || undefined,
        city: p.city || undefined,
        country: p.country,
        store: store ? { name: store.name, url: `${baseUrl}/store/${store.slug}` } : undefined,
      };
    }),
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap / Meta & Auth Routes
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/meta', rateLimit(60, 60_000, 'meta-read'), (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  const hasAdmin = db.data.users.some((u) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN');
  const tg = getTelegramConfig();
  res.json({
    platformName: 'BAZARX',
    commissionPercent: 0,
    regions: db.data.regions,
    categories: db.data.categories,
    plans: db.data.plans.filter((p) => p.isActive),
    adFormats: db.data.adFormats.filter((f) => f.isActive),
    settings: db.data.settings,
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      sessionSecretFromEnv: isSessionSecretFromEnv(),
      telegram: tg,
      payments: {
        ...paymentAdapter.getStatus(),
        mode: tg.alifCardConfigured ? 'TELEGRAM_ALIF_SEMI_AUTO' : 'REQUIRES_EXTERNAL_ACTION',
        cardMask: tg.alifCardMask,
      },
      websocketChatReady: true,
    },
    needsAdminSetup: !hasAdmin,
    appVersion: {
      minVersionCode: Number(process.env.ANDROID_MIN_VERSION_CODE || 1) || 1,
      latestVersionCode: Number(process.env.ANDROID_LATEST_VERSION_CODE || 2) || 2,
      latestVersionName: String(process.env.ANDROID_LATEST_VERSION_NAME || '1.0.1'),
      updateUrl: String(
        process.env.ANDROID_UPDATE_URL ||
          'https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace'
      ),
    },
  });
});

app.post('/api/auth/admin-setup', rateLimit(5, 60_000, 'admin-setup'), (req, res) => {
  const hasAdmin = db.data.users.some((u) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN');
  if (hasAdmin) {
    res.status(409).json({ error: 'An administrator account already exists.' });
    return;
  }
  const parsed = adminSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', issues: parsed.error.issues });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const { hash, salt } = hashPassword(parsed.data.password);
  const now = new Date().toISOString();
  const adminUser = {
    id: createId('usr'),
    email,
    name: parsed.data.name.trim(),
    passwordHash: hash,
    passwordSalt: salt,
    role: 'SUPER_ADMIN' as UserRole,
    preferredLocale: 'ru' as Locale,
    preferredCountry: 'TJ' as CountryCode,
    preferredCity: 'dushanbe',
    preferredCurrency: 'TJS' as CurrencyCode,
    telegramVerified: false,
    blockedUserIds: [],
    favoriteProductIds: [],
    favoriteStoreIds: [],
    savedForContactIds: [],
    recentlyViewedIds: [],
    createdAt: now,
  };
  db.data.users.push(adminUser);
  const rawToken = issueAuthSession(req, res, adminUser.id);
  db.logAudit(adminUser, 'ADMIN_SETUP', 'USER', adminUser.id, 'First-run SUPER_ADMIN created');
  res.status(201).json({ token: rawToken, user: sanitizeUser(adminUser) });
});

app.post('/api/auth/register', rateLimit(8, 60_000, 'register'), (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration data', issues: parsed.error.issues });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  if (db.data.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }
  const { hash, salt } = hashPassword(parsed.data.password);
  const now = new Date().toISOString();
  const user = {
    id: createId('usr'),
    email,
    name: sanitizePlainText(parsed.data.name, 80),
    passwordHash: hash,
    passwordSalt: salt,
    role: parsed.data.role,
    preferredLocale: parsed.data.preferredLocale,
    preferredCountry: parsed.data.preferredCountry,
    preferredCity: parsed.data.preferredCity,
    preferredCurrency: (parsed.data.preferredCountry === 'TJ' ? 'TJS' : 'UZS') as CurrencyCode,
    phone: parsed.data.phone ? sanitizePlainText(parsed.data.phone, 32) : undefined,
    telegramVerified: false,
    blockedUserIds: [],
    favoriteProductIds: [],
    favoriteStoreIds: [],
    savedForContactIds: [],
    recentlyViewedIds: [],
    createdAt: now,
  };
  db.data.users.push(user);
  const rawToken = issueAuthSession(req, res, user.id);
  res.status(201).json({ token: rawToken, user: sanitizeUser(user) });
});

app.post('/api/auth/login', rateLimit(12, 60_000, 'login'), (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials format' });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const user = db.data.users.find((u) => u.email === email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const rawToken = issueAuthSession(req, res, user.id);
  res.json({ token: rawToken, user: sanitizeUser(user) });
});

app.post('/api/auth/refresh', rateLimit(30, 60_000, 'refresh'), (req, res) => {
  if (!verifyCsrfOrigin(req)) {
    res.status(403).json({ error: 'CSRF check failed' });
    return;
  }
  const cookies = parseCookies(req);
  const oldRefresh = cookies[REFRESH_COOKIE_NAME];
  if (!oldRefresh || oldRefresh.length < 16) {
    clearRefreshCookie(req, res);
    res.status(401).json({ error: 'No active session' });
    return;
  }
  const nextRefresh = createSessionToken();
  const rotated = db.rotateRefreshSession(oldRefresh, nextRefresh.tokenHash, getUserAgentHash(req));
  if (!rotated) {
    clearRefreshCookie(req, res);
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  const accessPair = createSessionToken();
  db.createSession(rotated.user.id, accessPair.tokenHash);
  setRefreshCookie(req, res, rotated.rotated ? nextRefresh.rawToken : oldRefresh);
  res.json({ token: accessPair.rawToken, user: sanitizeUser(rotated.user) });
});

app.post('/api/auth/logout', optionalAuth, (req: AuthedRequest, res) => {
  if (req.headers.origin && !verifyCsrfOrigin(req)) {
    res.status(403).json({ error: 'CSRF check failed' });
    return;
  }
  if (req.rawToken) db.removeSession(req.rawToken);
  const cookies = parseCookies(req);
  if (cookies[REFRESH_COOKIE_NAME]) {
    db.removeRefreshSession(cookies[REFRESH_COOKIE_NAME]);
  }
  clearRefreshCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id) || null;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id) || null;
  res.json({ user: sanitizeUser(user), business, store });
});

app.patch('/api/auth/preferences', authRequired, (req: AuthedRequest, res) => {
  const schema = z.object({
    preferredLocale: localeSchema.optional(),
    preferredCountry: countrySchema.optional(),
    preferredCity: z.string().max(60).optional(),
    preferredCurrency: currencySchema.optional(),
    name: z.string().min(2).max(80).optional(),
    phone: z.string().max(32).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid preferences' });
    return;
  }
  const user = req.user!;
  if (parsed.data.preferredLocale) user.preferredLocale = parsed.data.preferredLocale;
  if (parsed.data.preferredCountry) user.preferredCountry = parsed.data.preferredCountry;
  if (parsed.data.preferredCity) user.preferredCity = parsed.data.preferredCity;
  if (parsed.data.preferredCurrency) user.preferredCurrency = parsed.data.preferredCurrency;
  if (parsed.data.name) user.name = parsed.data.name.trim();
  if (parsed.data.phone !== undefined) user.phone = parsed.data.phone.trim();
  db.save();
  res.json({ user: sanitizeUser(user) });
});

app.delete(
  '/api/auth/account',
  rateLimit(5, 60_000, 'delete-account'),
  authRequired,
  async (req: AuthedRequest, res) => {
    if (req.headers.origin && !verifyCsrfOrigin(req)) {
      res.status(403).json({ error: 'CSRF check failed' });
      return;
    }
    const schema = z.object({
      password: z.string().min(1).max(200),
      confirmation: z.literal('DELETE'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter your password and type DELETE to confirm.' });
      return;
    }

    const user = req.user!;
    if (!verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
      res.status(403).json({ error: 'Invalid password' });
      return;
    }

    if (user.role === 'SUPER_ADMIN') {
      const superAdmins = db.data.users.filter((u) => u.role === 'SUPER_ADMIN');
      if (superAdmins.length <= 1) {
        res.status(409).json({
          error: 'Cannot delete the only remaining super administrator account.',
        });
        return;
      }
    }

    const result = db.deleteUserAccountPermanently(user.id);
    if (!result.deleted) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }

    try {
      if (result.deletedImageUrls.length > 0) {
        await deleteProductImagesFromStorage(result.deletedImageUrls);
      }
    } catch {
      // Non-fatal storage cleanup error
    }

    try {
      await db.flushFirestoreSync();
    } catch {
      // Non-fatal cloud sync error (local snapshot already updated)
    }

    clearRefreshCookie(req, res);
    res.json({
      ok: true,
      deletedStores: result.deletedStores,
      deletedProducts: result.deletedProducts,
    });
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Public Catalog / Products / Stores / Search
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/media/product', rateLimit(180, 60_000, 'media-product'), async (req, res) => {
  const storagePath = typeof req.query.path === 'string' ? req.query.path.trim() : '';
  if (
    !storagePath ||
    !storagePath.startsWith('products/') ||
    storagePath.includes('..') ||
    storagePath.includes('\\')
  ) {
    res.status(400).json({ error: 'Invalid image path' });
    return;
  }
  const file = await downloadProductImageFromStorage(storagePath);
  if (!file || !file.mimeType.startsWith('image/')) {
    res.status(404).end();
    return;
  }
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.send(file.buffer);
});

app.get('/api/products', rateLimit(120, 60_000, 'products-read'), optionalAuth, (req: AuthedRequest, res) => {
  if (!req.user) {
    res.setHeader('Cache-Control', 'public, max-age=45, stale-while-revalidate=120');
    res.setHeader('Vary', 'Origin, Authorization');
  } else {
    res.setHeader('Cache-Control', 'private, no-store');
  }
  const {
    q = '',
    category = '',
    subcategory = '',
    subsubcategory = '',
    country = '',
    city = '',
    currency = '',
    minPrice = '',
    maxPrice = '',
    availability = '',
    condition = '',
    brand = '',
    model = '',
    attrs = '',
    sort = 'featured',
    storeSlug = '',
    page = '1',
    limit = '20',
  } = req.query as Record<string, string>;

  const promotedIds = getActivePromotedProductIds();
  const verifiedStoreIds = new Set(
    db.data.stores
      .filter((s) => s.verificationStatus === 'VERIFIED')
      .map((s) => s.id)
  );

  let items = db.data.products.filter(
    (p) => p.isActive && p.moderationStatus === 'APPROVED' && verifiedStoreIds.has(p.storeId)
  );

  if (storeSlug) {
    const store = db.data.stores.find((s) => s.slug === storeSlug);
    items = store ? items.filter((p) => p.storeId === store.id) : [];
  }

  if (category) {
    const cat = db.data.categories.find((c) => c.slug === category || c.id === category);
    items = cat ? items.filter((p) => p.categoryId === cat.id) : [];
  }

  if (subcategory) {
    const sub = db.data.categories.find((c) => c.slug === subcategory || c.id === subcategory);
    items = sub ? items.filter((p) => p.subcategoryId === sub.id) : [];
  }

  if (subsubcategory) {
    const ssub = db.data.categories.find(
      (c) => c.slug === subsubcategory || c.id === subsubcategory
    );
    items = ssub ? items.filter((p) => p.subsubcategoryId === ssub.id) : [];
  }

  if (country === 'UZ' || country === 'TJ') {
    items = items.filter((p) => p.country === country);
  }
  if (city) {
    const cityNorm = city.toLowerCase();
    items = items.filter((p) => {
      if (p.city.toLowerCase() === cityNorm) return true;
      const store = db.data.stores.find((s) => s.id === p.storeId);
      const zones = store?.deliveryCities || [];
      if (zones.includes('ALL')) return true;
      if (zones.includes('ALL_TJ') && db.data.regions.find((r) => r.country === 'TJ')?.cities.some((c) => c.slug === cityNorm)) return true;
      if (zones.includes('ALL_UZ') && db.data.regions.find((r) => r.country === 'UZ')?.cities.some((c) => c.slug === cityNorm)) return true;
      return zones.some((z) => z.toLowerCase() === cityNorm);
    });
  }
  if (currency === 'UZS' || currency === 'TJS') {
    items = items.filter((p) => p.currency === currency);
  }
  if (availability) {
    items = items.filter((p) => p.availability === availability);
  }
  if (condition === 'NEW' || condition === 'OPEN_BOX' || condition === 'REFURBISHED') {
    items = items.filter((p) => p.condition === condition);
  }
  if (typeof brand === 'string' && brand.trim()) {
    const brandTokens = brand
      .split(',')
      .map((b) => sanitizePlainText(b, 60).toLowerCase())
      .filter(Boolean)
      .slice(0, 15);
    if (brandTokens.length > 0) {
      items = items.filter((p) => {
        const pb = p.brand.toLowerCase();
        return brandTokens.some((bt) => pb.includes(bt));
      });
    }
  }
  if (typeof model === 'string' && model.trim()) {
    const modelNorm = sanitizePlainText(model, 80).toLowerCase();
    if (modelNorm) {
      items = items.filter(
        (p) =>
          p.model.toLowerCase().includes(modelNorm) ||
          (p.translations.ru?.title || '').toLowerCase().includes(modelNorm)
      );
    }
  }
  if (typeof attrs === 'string' && attrs.trim()) {
    const ATTR_KEY_ALIASES: Record<string, string[]> = {
      color: ['color', 'цвет', 'ранг', 'rang'],
      countryorigin: ['countryorigin', 'страна производства', 'страна', 'кишвари истеҳсол', 'ishlab chiqarilgan davlat', 'ишлаб чиқарилган давлат', 'country of origin'],
      storage: ['storage', 'память', 'хотира', 'xotira', 'rom'],
      ram: ['ram', 'озу', 'озу (ram)', 'operativ xotira', 'оператив хотира'],
      connectivity: ['connectivity', 'связь', 'связь и sim', 'алоқа ва sim', 'aloqa va sim', 'sim'],
      screen: ['screen', 'экран', 'display', 'диагональ'],
      battery: ['battery', 'аккумулятор', 'батарея', 'batareya'],
      features: ['features', 'особенности', 'посадка и особенности', 'хусусиятҳо', 'xususiyatlar', 'хусусиятлар'],
      compatibility: ['compatibility', 'совместимость', 'мувофиқат', 'moslik', 'мослик'],
      connector: ['connector', 'разъём', 'разъем', 'разъём / подключение', 'пайвасткунак', 'ulagich', 'улагич'],
      power: ['power', 'мощность', 'қувва', 'quvvat', 'қувват'],
      material: ['material', 'материал', 'мавод'],
      energy: ['energy', 'класс энергоэффективности', 'синфи энергия', 'energiya sinfi', 'энергия синфи', 'energy class'],
      size: ['size', 'размер', 'размер одежды', 'андозаи либос', 'kiyim o‘lchami', 'кийим ўлчами', 'clothing size'],
      shoesize: ['shoesize', 'размер обуви', 'андозаи пойафзол', 'poyabzal o‘lchami', 'пояфзал ўлчами', 'shoe size'],
      season: ['season', 'сезон', 'мавсим', 'mavsum'],
      gender: ['gender', 'пол', 'ҷинс', 'jins', 'жинс'],
      type: ['type', 'тип', 'тип / назначение', 'навъ', 'turi', 'тури', 'type / purpose'],
      volume: ['volume', 'объём', 'объем', 'объём / вес', 'ҳаҷм', 'hajmi', 'ҳажми', 'volume / weight'],
      age: ['age', 'возраст', 'синну сол', 'yosh', 'ёш', 'age group'],
      fuel: ['fuel', 'топливо', 'сӯзишворӣ', 'yoqilg‘i', 'ёқилғи'],
      transmission: ['transmission', 'коробка передач', 'қуттии интиқол', 'uzatmalar qutisi', 'узатмалар қутиси'],
      rooms: ['rooms', 'комнат', 'ҳуҷраҳо', 'xonalar', 'хоналар'],
    };
    const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
    // Format: key:value1,value2|key2:value (strictly bounded, zero regex)
    const pairs = attrs
      .slice(0, 800)
      .split('|')
      .slice(0, 8)
      .map((chunk) => {
        const idx = chunk.indexOf(':');
        if (idx <= 0) return null;
        const k = sanitizePlainText(chunk.slice(0, idx), 40).toLowerCase();
        if (!k || FORBIDDEN_KEYS.has(k) || !Object.prototype.hasOwnProperty.call(ATTR_KEY_ALIASES, k)) {
          return null;
        }
        const vals = chunk
          .slice(idx + 1)
          .split(',')
          .map((v) => sanitizePlainText(v, 60).toLowerCase())
          .filter(Boolean)
          .slice(0, 12);
        return vals.length > 0 ? { k, vals } : null;
      })
      .filter((x): x is { k: string; vals: string[] } => Boolean(x));

    if (pairs.length > 0) {
      items = items.filter((p) => {
        const allSpecs = [
          ...(p.translations.ru?.specs || []),
          ...(p.translations.en?.specs || []),
          ...(p.translations['uz-Latn']?.specs || []),
          ...(p.translations['uz-Cyrl']?.specs || []),
          ...(p.translations.tg?.specs || []),
        ];
        return pairs.every(({ k, vals }) => {
          const aliases = ATTR_KEY_ALIASES[k] || [k];
          const matchedSpecs = allSpecs.filter((s) => {
            const sk = s.key.trim().toLowerCase();
            return aliases.some((a) => sk === a || sk.includes(a));
          });
          if (matchedSpecs.length > 0) {
            return vals.some((v) => matchedSpecs.some((s) => s.value.toLowerCase().includes(v)));
          }
          // Fallback only for storage/color/features when legacy listings lack structured specs
          if (k === 'storage' || k === 'color' || k === 'features') {
            const titleDesc = `${p.translations.ru?.title || ''} ${p.translations.ru?.description || ''}`.toLowerCase();
            return vals.some((v) => titleDesc.includes(v));
          }
          return false;
        });
      });
    }
  }
  const minP = Number(minPrice);
  const maxP = Number(maxPrice);
  if (minPrice && Number.isFinite(minP)) items = items.filter((p) => p.price >= minP);
  if (maxPrice && Number.isFinite(maxP)) items = items.filter((p) => p.price <= maxP);

  // Allow direct lookup by Order Code (e.g. BX-7F3K9M)
  const trimmedQ = sanitizePlainText(q, 120);
  const matchedOrder = trimmedQ
    ? db.data.orderInquiries.find(
        (o) => o.orderCode.toLowerCase() === trimmedQ.toLowerCase()
      ) || null
    : null;

  // Smart fuzzy multilingual search with transliteration, SKU, Order Code & synonyms
  if (trimmedQ) {
    const normQuery = normalizeSearchToken(trimmedQ);
    const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
    const expandedTokens = tokens.flatMap((t) => [t, ...(SYNONYMS[t] || [])]);

    const scored = items
      .map((p) => {
        const allText = [
          p.sku,
          p.brand,
          p.model,
          p.city,
          p.translations.ru.title,
          p.translations.ru.description,
          p.translations.tg.title,
          p.translations['uz-Latn'].title,
          p.translations['uz-Cyrl'].title,
          p.translations.en.title,
        ].join(' ');
        const haystack = normalizeSearchToken(allText);
        let score = 0;
        if (matchedOrder && p.id === matchedOrder.productId) score += 200;
        if (p.sku.toLowerCase() === trimmedQ.toLowerCase()) score += 120;
        if (haystack.includes(normQuery)) score += 30;
        for (const t of tokens) {
          if (haystack.includes(t)) score += 15;
        }
        for (const ext of expandedTokens) {
          if (haystack.includes(ext)) score += 8;
        }
        if (promotedIds.has(p.id) && score > 0) score += 5;
        return { p, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    items = scored.map((entry) => entry.p);
  } else {
    switch (sort) {
      case 'price_asc':
        items.sort((a, b) => {
          const aUsd = a.currency === 'UZS' ? a.price / db.data.settings.usdToUzs : a.price / db.data.settings.usdToTjs;
          const bUsd = b.currency === 'UZS' ? b.price / db.data.settings.usdToUzs : b.price / db.data.settings.usdToTjs;
          return aUsd - bUsd;
        });
        break;
      case 'price_desc':
        items.sort((a, b) => {
          const aUsd = a.currency === 'UZS' ? a.price / db.data.settings.usdToUzs : a.price / db.data.settings.usdToTjs;
          const bUsd = b.currency === 'UZS' ? b.price / db.data.settings.usdToUzs : b.price / db.data.settings.usdToTjs;
          return bUsd - aUsd;
        });
        break;
      case 'newest':
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'popular':
        items.sort((a, b) => b.viewsCount - a.viewsCount);
        break;
      case 'rating':
        items.sort((a, b) => {
          const ra = db.getProductReviewStats(a.id);
          const rb = db.getProductReviewStats(b.id);
          if (rb.avgRating !== ra.avgRating) return rb.avgRating - ra.avgRating;
          return rb.reviewCount - ra.reviewCount;
        });
        break;
      default:
        items.sort((a, b) => {
          const pa = promotedIds.has(a.id) ? 1 : 0;
          const pb = promotedIds.has(b.id) ? 1 : 0;
          if (pa !== pb) return pb - pa;
          return b.viewsCount - a.viewsCount;
        });
    }
  }

  const maxItems = Math.min(Math.max(Number(limit) || 20, 1), 60);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / maxItems));
  const safePage = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages);
  const offset = (safePage - 1) * maxItems;
  const pageSlice = items.slice(offset, offset + maxItems);
  if (!enforceDailyProductQuota(req, res, Math.max(1, pageSlice.length))) return;
  const apiBaseUrl = getPublicApiBaseUrl(req);
  res.json({
    total,
    page: safePage,
    limit: maxItems,
    totalPages,
    items: pageSlice.map((p) => enrichProduct(p, promotedIds, apiBaseUrl)),
    matchedOrder,
  });
});

app.get('/api/products/:slug', optionalAuth, (req: AuthedRequest, res) => {
  const param = req.params.slug;
  const product = db.data.products.find(
    (p) => p.slug === param || p.id === param || p.sku.toLowerCase() === param.toLowerCase()
  );
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const isOwnerOrAdmin =
    req.user && (req.user.id === product.ownerUserId || isAdminRole(req.user.role));
  if ((!product.isActive || product.moderationStatus !== 'APPROVED') && !isOwnerOrAdmin) {
    res.status(404).json({ error: 'Product unavailable' });
    return;
  }

  if (!enforceDailyProductQuota(req, res, 1)) return;
  product.viewsCount += 1;
  if (req.user) {
    req.user.recentlyViewedIds = [
      product.id,
      ...req.user.recentlyViewedIds.filter((id) => id !== product.id),
    ].slice(0, 20);
  }
  db.saveLazy();

  const apiBaseUrl = getPublicApiBaseUrl(req);
  const promotedIds = getActivePromotedProductIds();
  const similar = db.data.products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.isActive &&
        p.moderationStatus === 'APPROVED' &&
        (p.categoryId === product.categoryId || p.storeId === product.storeId)
    )
    .slice(0, 4)
    .map((p) => enrichProduct(p, promotedIds, apiBaseUrl));

  res.json({
    product: enrichProduct(product, promotedIds, apiBaseUrl),
    similar,
  });
});

app.post('/api/products/:id/contact-click', optionalAuth, rateLimit(60, 60_000, 'contact-click'), (req, res) => {
  const product = db.data.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  product.contactClicks += 1;
  const store = db.data.stores.find((s) => s.id === product.storeId);
  if (store) store.contactsClickedCount += 1;
  db.saveLazy();
  res.json({ ok: true });
});

// Product Reviews (public read, strict IP rate-limit: max 5 reviews/hour/IP)
app.get('/api/products/:id/reviews', rateLimit(120, 60_000, 'reviews-read'), (req, res) => {
  const param = req.params.id;
  const product = db.data.products.find((p) => p.id === param || p.slug === param);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const all = (db.data.reviews || [])
    .filter((r) => r.productId === product.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(Math.max(1, Number(req.query.limit) || 10), 50);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const slice = all.slice((page - 1) * limit, page * limit);
  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of all) {
    const k = Math.min(5, Math.max(1, Math.round(r.rating)));
    breakdown[k] += 1;
  }
  const stats = db.getProductReviewStats(product.id);
  res.json({
    items: slice.map(({ ipHash: _ip, ...pub }) => pub),
    total,
    page,
    totalPages,
    avgRating: stats.avgRating,
    reviewCount: stats.reviewCount,
    breakdown,
  });
});

app.post('/api/products/:id/reviews', optionalAuth, (req: AuthedRequest, res) => {
  const ipHash = getClientIpHash(req);
  const quota = db.checkAndRecordReviewRateLimit(ipHash, 5, 3_600_000);
  if (!quota.allowed) {
    res.setHeader('Retry-After', String(quota.retryAfterSec));
    res.status(429).json({
      error: 'Too many reviews from your IP address. Maximum 5 reviews per hour.',
      retryAfterSec: quota.retryAfterSec,
    });
    return;
  }

  const param = req.params.id;
  const product = db.data.products.find((p) => p.id === param || p.slug === param);
  if (!product || !product.isActive || product.moderationStatus !== 'APPROVED') {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const schema = z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(3).max(1000),
    authorName: z.string().min(2).max(60).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid review data', issues: parsed.error.issues });
    return;
  }

  const comment = sanitizePlainText(parsed.data.comment, 1000);
  if (comment.length < 3) {
    res.status(400).json({ error: 'Review text must be at least 3 characters' });
    return;
  }
  const rawAuthor = req.user?.name || parsed.data.authorName || 'Guest';
  const authorName = sanitizePlainText(rawAuthor, 60) || 'Guest';

  if (!Array.isArray(db.data.reviews)) db.data.reviews = [];
  const review = {
    id: createId('rev'),
    productId: product.id,
    userId: req.user?.id,
    authorName,
    isVerifiedBuyer: Boolean(req.user),
    rating: parsed.data.rating,
    comment,
    ipHash,
    createdAt: new Date().toISOString(),
  };
  db.data.reviews.unshift(review);
  // Keep global reviews bounded sensibly
  if (db.data.reviews.length > 5000) {
    db.data.reviews = db.data.reviews.slice(0, 5000);
  }
  db.save();
  const stats = db.getProductReviewStats(product.id);
  const { ipHash: _ip, ...pub } = review;
  res.status(201).json({
    review: pub,
    avgRating: stats.avgRating,
    reviewCount: stats.reviewCount,
    remainingThisHour: quota.remaining,
  });
});

app.delete('/api/reviews/:id', authRequired, (req: AuthedRequest, res) => {
  if (!Array.isArray(db.data.reviews)) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  const idx = db.data.reviews.findIndex((r) => r.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  const rev = db.data.reviews[idx];
  const isAllowed = rev.userId === req.user!.id || isAdminRole(req.user!.role);
  if (!isAllowed) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }
  db.data.reviews.splice(idx, 1);
  db.save();
  const stats = db.getProductReviewStats(rev.productId);
  res.json({ ok: true, avgRating: stats.avgRating, reviewCount: stats.reviewCount });
});

// Create a tracked Order Inquiry with unique BX-XXXXXX code and pre-filled message
app.post('/api/orders/inquiry', optionalAuth, rateLimit(40, 60_000, 'order-inquiry'), (req: AuthedRequest, res) => {
  const schema = z.object({
    productId: z.string().min(2).max(80),
    quantity: z.number().int().min(1).max(999).default(1),
    buyerCity: z.string().max(80).optional(),
    comment: z.string().max(300).optional(),
    channel: z.enum(['CHAT', 'TELEGRAM', 'WHATSAPP', 'INSTAGRAM', 'TIKTOK', 'PHONE', 'COPY']).default('COPY'),
    locale: localeSchema.default('ru'),
    productUrl: z.string().max(400).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inquiry payload' });
    return;
  }
  const product = db.data.products.find(
    (p) => p.id === parsed.data.productId && p.isActive && p.moderationStatus === 'APPROVED'
  );
  if (!product) {
    res.status(404).json({ error: 'Product not found or unavailable' });
    return;
  }
  const store = db.data.stores.find((s) => s.id === product.storeId);
  const title =
    product.translations[parsed.data.locale]?.title ||
    product.translations.ru?.title ||
    product.translations.en?.title ||
    product.brand;
  const totalPrice = Number((product.price * parsed.data.quantity).toFixed(2));
  const orderCode = db.generateOrderCode();
  const safeCity = parsed.data.buyerCity?.trim() || '';
  const safeComment = parsed.data.comment?.trim() || '';

  const cityObj = db.data.regions
    .flatMap((r) => r.cities)
    .find((c) => c.slug === safeCity.toLowerCase());
  const cityDisplay = cityObj ? cityObj.name[parsed.data.locale] || cityObj.name.ru : safeCity;

  const lines: string[] =
    parsed.data.locale === 'en'
      ? [
          `Hello! Order inquiry ${orderCode} on BAZARX`,
          `Product: ${title}`,
          `SKU: ${product.sku}`,
          `Qty: ${parsed.data.quantity} × ${product.price.toLocaleString('en-US')} ${product.currency} = ${totalPrice.toLocaleString('en-US')} ${product.currency}`,
          ...(cityDisplay ? [`Delivery city: ${cityDisplay}`] : []),
          ...(safeComment ? [`Note: ${safeComment}`] : []),
          ...(parsed.data.productUrl && isSafeHttpUrl(parsed.data.productUrl) ? [`Link: ${parsed.data.productUrl}`] : []),
        ]
      : [
          `Здравствуйте! Хочу оформить заказ ${orderCode} на BAZARX`,
          `Товар: ${title}`,
          `Артикул товара: ${product.sku}`,
          `Количество: ${parsed.data.quantity} шт. × ${product.price.toLocaleString('ru-RU')} ${product.currency} = ${totalPrice.toLocaleString('ru-RU')} ${product.currency}`,
          ...(cityDisplay ? [`Город доставки: ${cityDisplay}`] : []),
          ...(safeComment ? [`Комментарий: ${safeComment}`] : []),
          ...(parsed.data.productUrl && isSafeHttpUrl(parsed.data.productUrl) ? [`Ссылка: ${parsed.data.productUrl}`] : []),
        ];

  const messageText = lines.join('\n');
  const inquiry: OrderInquiry = {
    id: createId('ord'),
    orderCode,
    productId: product.id,
    productSku: product.sku,
    productTitle: title,
    storeId: product.storeId,
    storeName: store?.name || '',
    buyerUserId: req.user?.id,
    buyerName: req.user?.name,
    buyerCity: safeCity || undefined,
    quantity: parsed.data.quantity,
    unitPrice: product.price,
    totalPrice,
    currency: product.currency,
    channel: parsed.data.channel,
    comment: safeComment || undefined,
    messageText,
    status: 'NEW',
    createdAt: new Date().toISOString(),
  };
  inquiry.integrityHash = computeOrderInquirySeal(inquiry);

  db.data.orderInquiries.unshift(inquiry);
  if (db.data.orderInquiries.length > 5000) {
    db.data.orderInquiries = db.data.orderInquiries.slice(0, 5000);
  }
  product.contactClicks += 1;
  if (store) store.contactsClickedCount += 1;
  db.save();

  res.status(201).json({ inquiry, messageText });
});

app.get('/api/orders/lookup/:code', optionalAuth, (req: AuthedRequest, res) => {
  const code = String(req.params.code || '').trim().toLowerCase();
  if (!code) {
    res.status(400).json({ error: 'Code is required' });
    return;
  }
  if (!enforceDailyProductQuota(req, res, 1)) return;
  const apiBaseUrl = getPublicApiBaseUrl(req);
  const promotedIds = getActivePromotedProductIds();
  const order = db.data.orderInquiries.find((o) => o.orderCode.toLowerCase() === code) || null;
  const product = order
    ? db.data.products.find((p) => p.id === order.productId)
    : db.data.products.find((p) => p.sku.toLowerCase() === code);
  if (!order && !product) {
    res.status(404).json({ error: 'Order or SKU not found' });
    return;
  }
  res.json({
    order,
    product: product ? enrichProduct(product, promotedIds, apiBaseUrl) : null,
  });
});

// Google-style live search autocomplete (catalog index + multilingual terms + typo/layout tolerance)
app.get('/api/search/suggest', rateLimit(180, 60_000, 'search-suggest'), (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.slice(0, 80) : '';
  const rawLocale = typeof req.query.locale === 'string' ? req.query.locale : 'ru';
  const parsedLocale = localeSchema.safeParse(rawLocale);
  const locale = parsedLocale.success ? parsedLocale.data : 'ru';
  const rawCountry = typeof req.query.country === 'string' ? req.query.country : '';
  const country = rawCountry === 'UZ' || rawCountry === 'TJ' ? rawCountry : '';
  const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 64) : '';

  const payload = buildSearchSuggestions({
    rawQuery,
    locale,
    country,
    city,
    products: db.data.products,
    categories: db.data.categories,
    stores: db.data.stores,
  });
  res.json(payload);
});

app.get('/api/stores', rateLimit(90, 60_000, 'stores-read'), (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
  const { country = '' } = req.query as Record<string, string>;
  let stores = db.data.stores.filter((s) => s.verificationStatus === 'VERIFIED');
  if (country === 'UZ' || country === 'TJ') {
    stores = stores.filter((s) => s.country === country);
  }
  const items = stores.map((s) => {
    const rStats = db.getStoreReviewStats(s.id);
    return {
      ...s,
      contacts: resolveStoreContacts(s),
      productCount: db.data.products.filter(
        (p) => p.storeId === s.id && p.isActive && p.moderationStatus === 'APPROVED'
      ).length,
      avgRating: rStats.avgRating,
      reviewCount: rStats.reviewCount,
    };
  });
  res.json({ items });
});

app.get('/api/stores/:slug', optionalAuth, (req: AuthedRequest, res) => {
  const store = db.data.stores.find(
    (s) => s.slug === req.params.slug || s.id === req.params.slug
  );
  if (!store || store.verificationStatus !== 'VERIFIED') {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  const { page = '1', limit = '20' } = req.query as Record<string, string>;
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 60);
  const promotedIds = getActivePromotedProductIds();
  const allProducts = db.data.products.filter(
    (p) => p.storeId === store.id && p.isActive && p.moderationStatus === 'APPROVED'
  );
  const totalProducts = allProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize));
  const safePage = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages);
  const offset = (safePage - 1) * pageSize;
  const pageSlice = allProducts.slice(offset, offset + pageSize);
  if (!enforceDailyProductQuota(req, res, Math.max(1, pageSlice.length))) return;
  store.viewsCount += 1;
  db.saveLazy();
  const apiBaseUrl = getPublicApiBaseUrl(req);
  const products = pageSlice.map((p) => enrichProduct(p, promotedIds, apiBaseUrl));
  const rStats = db.getStoreReviewStats(store.id);
  res.json({
    store: {
      ...store,
      contacts: resolveStoreContacts(store),
      avgRating: rStats.avgRating,
      reviewCount: rStats.reviewCount,
    },
    totalProducts,
    page: safePage,
    limit: pageSize,
    totalPages,
    products,
  });
});

// Store Reviews (public read combining direct store reviews + product reviews for this store)
app.get('/api/stores/:slug/reviews', rateLimit(120, 60_000, 'store-reviews-read'), (req, res) => {
  const store = db.data.stores.find(
    (s) => s.slug === req.params.slug || s.id === req.params.slug
  );
  if (!store || store.verificationStatus !== 'VERIFIED') {
    res.status(404).json({ error: 'Store not found' });
    return;
  }

  const productMap = new Map(
    db.data.products
      .filter((p) => p.storeId === store.id)
      .map((p) => [p.id, p])
  );

  const directItems = (db.data.storeReviews || [])
    .filter((r) => r.storeId === store.id)
    .map(({ ipHash: _ip, ...pub }) => ({
      ...pub,
      source: 'store' as const,
      productSlug: undefined as string | undefined,
      productTitle: undefined as Record<string, string> | undefined,
    }));

  const productItems = (db.data.reviews || [])
    .filter((r) => productMap.has(r.productId))
    .map(({ ipHash: _ip, ...pub }) => {
      const prod = productMap.get(pub.productId);
      return {
        id: pub.id,
        storeId: store.id,
        userId: pub.userId,
        authorName: pub.authorName,
        isVerifiedBuyer: pub.isVerifiedBuyer,
        rating: pub.rating,
        comment: pub.comment,
        createdAt: pub.createdAt,
        source: 'product' as const,
        productSlug: prod?.slug,
        productTitle: prod
          ? {
              ru: prod.translations.ru?.title || '',
              tg: prod.translations.tg?.title || prod.translations.ru?.title || '',
              'uz-Latn': prod.translations['uz-Latn']?.title || prod.translations.ru?.title || '',
              'uz-Cyrl': prod.translations['uz-Cyrl']?.title || prod.translations.ru?.title || '',
              en: prod.translations.en?.title || prod.translations.ru?.title || '',
            }
          : undefined,
      };
    });

  const combined = [...directItems, ...productItems].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(Math.max(1, Number(req.query.limit) || 8), 50);
  const total = combined.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const slice = combined.slice((page - 1) * limit, page * limit);
  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of combined) {
    const k = Math.min(5, Math.max(1, Math.round(r.rating)));
    breakdown[k] += 1;
  }
  const stats = db.getStoreReviewStats(store.id);
  res.json({
    items: slice,
    total,
    page,
    totalPages,
    avgRating: stats.avgRating,
    reviewCount: stats.reviewCount,
    directReviewCount: stats.directReviewCount,
    productReviewCount: stats.productReviewCount,
    breakdown,
  });
});

app.post('/api/stores/:slug/reviews', optionalAuth, (req: AuthedRequest, res) => {
  const ipHash = getClientIpHash(req);
  const quota = db.checkAndRecordReviewRateLimit(ipHash, 5, 3_600_000);
  if (!quota.allowed) {
    res.setHeader('Retry-After', String(quota.retryAfterSec));
    res.status(429).json({
      error: 'Too many reviews from your IP address. Maximum 5 reviews per hour.',
      retryAfterSec: quota.retryAfterSec,
    });
    return;
  }

  const store = db.data.stores.find(
    (s) => s.slug === req.params.slug || s.id === req.params.slug
  );
  if (!store || store.verificationStatus !== 'VERIFIED') {
    res.status(404).json({ error: 'Store not found' });
    return;
  }

  const schema = z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(3).max(1000),
    authorName: z.string().min(2).max(60).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid review data', issues: parsed.error.issues });
    return;
  }

  const comment = sanitizePlainText(parsed.data.comment, 1000);
  if (comment.length < 3) {
    res.status(400).json({ error: 'Review text must be at least 3 characters' });
    return;
  }
  const rawAuthor = req.user?.name || parsed.data.authorName || 'Guest';
  const authorName = sanitizePlainText(rawAuthor, 60) || 'Guest';

  if (!Array.isArray(db.data.storeReviews)) db.data.storeReviews = [];
  const review = {
    id: createId('srev'),
    storeId: store.id,
    userId: req.user?.id,
    authorName,
    isVerifiedBuyer: Boolean(req.user),
    rating: parsed.data.rating,
    comment,
    ipHash,
    createdAt: new Date().toISOString(),
  };
  db.data.storeReviews.unshift(review);
  if (db.data.storeReviews.length > 5000) {
    db.data.storeReviews = db.data.storeReviews.slice(0, 5000);
  }
  db.save();
  const stats = db.getStoreReviewStats(store.id);
  const { ipHash: _ip, ...pub } = review;
  res.status(201).json({
    review: { ...pub, source: 'store' as const },
    avgRating: stats.avgRating,
    reviewCount: stats.reviewCount,
    remainingThisHour: quota.remaining,
  });
});

app.delete('/api/store-reviews/:id', authRequired, (req: AuthedRequest, res) => {
  if (!Array.isArray(db.data.storeReviews)) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  const idx = db.data.storeReviews.findIndex((r) => r.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  const rev = db.data.storeReviews[idx];
  const isAllowed = rev.userId === req.user!.id || isAdminRole(req.user!.role);
  if (!isAllowed) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }
  db.data.storeReviews.splice(idx, 1);
  db.save();
  const stats = db.getStoreReviewStats(rev.storeId);
  res.json({ ok: true, avgRating: stats.avgRating, reviewCount: stats.reviewCount });
});

// ─────────────────────────────────────────────────────────────────────────────
// AI Endpoints (Server-Side Only — Never Fake Model Output)
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/ai/search', optionalAuth, rateLimit(15, 60_000, 'ai-search'), async (req: AuthedRequest, res) => {
  const schema = z.object({
    query: z.string().min(2).max(240),
    locale: localeSchema.default('ru'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid search query' });
    return;
  }
  if (!isGeminiConfigured()) {
    res.status(503).json({
      error: 'AI search requires GEMINI_API_KEY configured on the server.',
      code: 'AI_UNAVAILABLE',
    });
    return;
  }
  if (!enforceDailyProductQuota(req, res, 5)) return;
  try {
    const activeProducts = db.data.products.filter(
      (p) => p.isActive && p.moderationStatus === 'APPROVED'
    );
    const result = await runAiCatalogSearch({
      query: parsed.data.query,
      locale: parsed.data.locale,
      products: activeProducts,
      categories: db.data.categories,
    });
    const apiBaseUrl = getPublicApiBaseUrl(req);
    const promotedIds = getActivePromotedProductIds();
    const matched = result.matchedProductIds
      .map((id) => activeProducts.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p))
      .map((p) => enrichProduct(p, promotedIds, apiBaseUrl));
    res.json({
      explanation: result.explanation,
      suggestedCategorySlug: result.suggestedCategorySlug || null,
      items: matched,
    });
  } catch (err) {
    console.error('AI search error:', err);
    res.status(502).json({
      error: 'AI search service encountered an error. Try standard catalog search.',
      code: 'AI_ERROR',
    });
  }
});

app.post('/api/ai/catalog-assistant', optionalAuth, rateLimit(12, 60_000, 'ai-assist'), async (req: AuthedRequest, res) => {
  const schema = z.object({
    message: z.string().min(2).max(500),
    locale: localeSchema.default('ru'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid message' });
    return;
  }
  if (!isGeminiConfigured()) {
    res.status(503).json({
      error: 'Catalog AI assistant requires GEMINI_API_KEY configured on the server.',
      code: 'AI_UNAVAILABLE',
    });
    return;
  }
  if (!enforceDailyProductQuota(req, res, 5)) return;
  try {
    const activeProducts = db.data.products.filter(
      (p) => p.isActive && p.moderationStatus === 'APPROVED'
    );
    const result = await runCatalogAssistant({
      message: parsed.data.message,
      locale: parsed.data.locale,
      products: activeProducts,
      categories: db.data.categories,
    });
    const apiBaseUrl = getPublicApiBaseUrl(req);
    const promotedIds = getActivePromotedProductIds();
    res.json({
      reply: result.reply,
      recommendedCategories: result.recommendedCategorySlugs
        .map((slug) => db.data.categories.find((c) => c.slug === slug))
        .filter(Boolean),
      recommendedProducts: result.recommendedProductIds
        .map((id) => activeProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .map((p) => enrichProduct(p, promotedIds, apiBaseUrl)),
    });
  } catch (err) {
    console.error('AI assistant error:', err);
    res.status(502).json({ error: 'Catalog assistant request failed' });
  }
});

app.post(
  '/api/ai/translate',
  authRequired,
  rateLimit(10, 60_000, 'ai-translate'),
  async (req: AuthedRequest, res) => {
    const schema = z.object({
      sourceLocale: localeSchema.default('ru'),
      title: z.string().min(2).max(160),
      description: z.string().min(5).max(3000),
      brand: z.string().max(80).default(''),
      model: z.string().max(120).default(''),
      sku: z.string().max(40).default(''),
      specs: z.array(productSpecSchema).max(20).default([]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid translation input' });
      return;
    }
    if (!isGeminiConfigured()) {
      res.status(503).json({
        error: 'Auto-translation requires GEMINI_API_KEY configured on the server.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }
    try {
      const result = await translateProductFields(parsed.data);
      res.json(result);
    } catch (err) {
      console.error('AI translate error:', err);
      res.status(502).json({ error: 'Auto-translation failed. You can still enter fields manually.' });
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Buyer Favorites, Saved-for-Contact, Reports, Block
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/favorites/products/:id', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const product = db.data.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const idx = user.favoriteProductIds.indexOf(product.id);
  let saved = false;
  if (idx >= 0) {
    user.favoriteProductIds.splice(idx, 1);
    product.favoriteCount = Math.max(0, product.favoriteCount - 1);
  } else {
    user.favoriteProductIds.unshift(product.id);
    product.favoriteCount += 1;
    saved = true;
  }
  db.save();
  res.json({ saved, favoriteProductIds: user.favoriteProductIds });
});

app.post('/api/favorites/stores/:id', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const store = db.data.stores.find((s) => s.id === req.params.id);
  if (!store) {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  const idx = user.favoriteStoreIds.indexOf(store.id);
  let saved = false;
  if (idx >= 0) user.favoriteStoreIds.splice(idx, 1);
  else {
    user.favoriteStoreIds.unshift(store.id);
    saved = true;
  }
  db.save();
  res.json({ saved, favoriteStoreIds: user.favoriteStoreIds });
});

app.post('/api/saved-list/:id', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const pid = req.params.id;
  if (!db.data.products.some((p) => p.id === pid)) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const idx = user.savedForContactIds.indexOf(pid);
  let saved = false;
  if (idx >= 0) user.savedForContactIds.splice(idx, 1);
  else {
    user.savedForContactIds.unshift(pid);
    saved = true;
  }
  db.save();
  res.json({ saved, savedForContactIds: user.savedForContactIds });
});

app.post('/api/favorites/sync', authRequired, rateLimit(30, 60_000, 'fav-sync'), (req: AuthedRequest, res) => {
  const schema = z.object({
    favoriteProductIds: z.array(z.string().max(80)).max(200).optional(),
    savedForContactIds: z.array(z.string().max(80)).max(200).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid sync payload' });
    return;
  }
  const user = req.user!;
  const validProductIds = new Set(db.data.products.map((p) => p.id));
  let changed = false;
  for (const id of parsed.data.favoriteProductIds || []) {
    if (validProductIds.has(id) && !user.favoriteProductIds.includes(id)) {
      user.favoriteProductIds.unshift(id);
      const p = db.data.products.find((item) => item.id === id);
      if (p) p.favoriteCount += 1;
      changed = true;
    }
  }
  for (const id of parsed.data.savedForContactIds || []) {
    if (validProductIds.has(id) && !user.savedForContactIds.includes(id)) {
      user.savedForContactIds.unshift(id);
      changed = true;
    }
  }
  if (changed) {
    user.favoriteProductIds = user.favoriteProductIds.slice(0, 200);
    user.savedForContactIds = user.savedForContactIds.slice(0, 200);
    db.save();
  }
  res.json({
    favoriteProductIds: user.favoriteProductIds,
    savedForContactIds: user.savedForContactIds,
  });
});

app.get('/api/favorites', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const promotedIds = getActivePromotedProductIds();
  const products = user.favoriteProductIds
    .map((id) => db.data.products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .map((p) => enrichProduct(p, promotedIds));
  const savedForContact = user.savedForContactIds
    .map((id) => db.data.products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .map((p) => enrichProduct(p, promotedIds));
  const recentlyViewed = user.recentlyViewedIds
    .map((id) => db.data.products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .map((p) => enrichProduct(p, promotedIds));
  const stores = user.favoriteStoreIds
    .map((id) => db.data.stores.find((s) => s.id === id))
    .filter((s): s is Store => Boolean(s));
  res.json({ products, savedForContact, recentlyViewed, stores });
});

app.post('/api/reports', authRequired, (req: AuthedRequest, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid report payload' });
    return;
  }
  const now = new Date().toISOString();
  const item = {
    id: createId('rpt'),
    reporterId: req.user!.id,
    ...parsed.data,
    status: 'OPEN' as const,
    createdAt: now,
    updatedAt: now,
  };
  db.data.reports.unshift(item);
  db.save();
  res.status(201).json({ report: item });
});

app.post('/api/users/:id/block', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const targetId = req.params.id;
  if (targetId === user.id) {
    res.status(400).json({ error: 'Cannot block yourself' });
    return;
  }
  const idx = user.blockedUserIds.indexOf(targetId);
  let blocked = false;
  if (idx >= 0) user.blockedUserIds.splice(idx, 1);
  else {
    user.blockedUserIds.push(targetId);
    blocked = true;
  }
  db.save();
  res.json({ blocked, blockedUserIds: user.blockedUserIds });
});

// ─────────────────────────────────────────────────────────────────────────────
// Built-in Chat REST Endpoints (Paired with WebSocket /ws/chat)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/conversations', authRequired, (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const list = db.data.conversations
    .filter((c) => c.buyerId === userId || c.sellerId === userId)
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
    .map((c) => serializeConversationPayload(c, userId));
  const unreadTotal = list.reduce(
    (sum, c) => sum + (c.buyerId === userId ? c.buyerUnread : c.sellerUnread),
    0
  );
  res.json({ items: list, unreadTotal });
});

app.post('/api/conversations', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  if (!user.telegramVerified) {
    res.status(403).json({
      error: 'Для начала чата с продавцом подтвердите свой Telegram через бота.',
      code: 'TELEGRAM_VERIFICATION_REQUIRED',
    });
    return;
  }
  const schema = z.object({
    storeId: z.string().min(2).max(80),
    productId: z.string().max(80).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid conversation request' });
    return;
  }
  const store = db.data.stores.find((s) => s.id === parsed.data.storeId);
  if (!store) {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  const buyerId = user.id;
  if (buyerId === store.ownerUserId) {
    res.status(400).json({ error: 'Вы не можете открыть чат со своим же магазином.' });
    return;
  }
  let conv = db.data.conversations.find(
    (c) =>
      c.buyerId === buyerId &&
      c.storeId === store.id &&
      (c.productId || '') === (parsed.data.productId || '')
  );
  if (!conv) {
    const now = new Date().toISOString();
    conv = {
      id: createId('cnv'),
      buyerId,
      sellerId: store.ownerUserId,
      storeId: store.id,
      productId: parsed.data.productId,
      lastMessageAt: now,
      lastMessagePreview: '',
      buyerUnread: 0,
      sellerUnread: 0,
      createdAt: now,
    };
    db.data.conversations.unshift(conv);
    db.save();
  }
  res.status(201).json({ conversation: serializeConversationPayload(conv, buyerId) });
});

app.get('/api/conversations/:id/messages', authRequired, (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const conv = db.data.conversations.find((c) => c.id === req.params.id);
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) {
    res.status(403).json({ error: 'Conversation access denied' });
    return;
  }
  const limit = Math.min(Math.max(Number(req.query.limit) || 80, 1), 150);
  const isBuyer = conv.buyerId === userId;
  const all = db.data.messages
    .filter((m) => m.conversationId === conv.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const slice = all.slice(-limit);
  // Clone before marking & purging so we return full messages to this requester
  const responseItems = slice.map((m) => ({ ...m }));

  if (isBuyer) conv.buyerUnread = 0;
  else conv.sellerUnread = 0;

  // Mark these messages delivered to requester; leave purge to explicit client ack
  // (so if response drops over flaky mobile network, client still gets them on retry!)
  let changed = true;
  for (const m of slice) {
    if (isBuyer && !m.deliveredToBuyer) {
      m.deliveredToBuyer = true;
      changed = true;
    } else if (!isBuyer && !m.deliveredToSeller) {
      m.deliveredToSeller = true;
      changed = true;
    }
  }
  if (changed) db.saveLazy(2000);
  res.json({ items: responseItems, total: responseItems.length });
});

app.post('/api/conversations/:id/ack', authRequired, (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const conv = db.data.conversations.find((c) => c.id === req.params.id);
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) {
    res.status(403).json({ error: 'Conversation access denied' });
    return;
  }
  const schema = z.object({ messageIds: z.array(z.string().min(1).max(80)).min(1).max(200) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid ack payload' });
    return;
  }
  const idSet = new Set(parsed.data.messageIds);
  const isBuyer = conv.buyerId === userId;
  const purgedIds: string[] = [];
  let changed = false;

  for (const m of db.data.messages) {
    if (m.conversationId !== conv.id || !idSet.has(m.id)) continue;
    if (isBuyer && !m.deliveredToBuyer) {
      m.deliveredToBuyer = true;
      changed = true;
    } else if (!isBuyer && !m.deliveredToSeller) {
      m.deliveredToSeller = true;
      changed = true;
    }
    if (m.deliveredToBuyer && m.deliveredToSeller) {
      purgedIds.push(m.id);
    }
  }

  if (purgedIds.length > 0) {
    const purgeSet = new Set(purgedIds);
    db.data.messages = db.data.messages.filter((m) => !purgeSet.has(m.id));
    changed = true;
    if (wsHub) {
      wsHub.broadcastToRoom(conv.id, {
        type: 'messages_purged',
        conversationId: conv.id,
        messageIds: purgedIds,
      });
    }
  }

  if (changed) db.saveLazy(2000);
  res.json({ ok: true, purgedCount: purgedIds.length, purgedIds });
});

// ─────────────────────────────────────────────────────────────────────────────
// Seller Portal (Tenant-Isolated)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/seller/overview', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id) || null;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id) || null;
  if (!store) {
    res.json({ business, store: null, quota: null, products: [], adBookings: [], ledger: [] });
    return;
  }
  const apiBaseUrl = getPublicApiBaseUrl(req);
  const products = db.data.products
    .filter((p) => p.storeId === store.id)
    .map((p) => ({
      ...p,
      images: (p.images || []).map((img) => normalizeProductImageUrl(img, apiBaseUrl)),
    }));
  const adBookings = db.data.adBookings.filter((b) => b.storeId === store.id);
  const ledger = db.data.financialLedger.filter((l) => l.storeId === store.id);
  const quota = db.getStoreQuota(store.id);
  res.json({
    business,
    store: { ...store, contacts: resolveStoreContacts(store) },
    quota,
    products,
    adBookings,
    ledger,
  });
});

app.get('/api/seller/orders', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  if (!store) {
    res.json({ items: [] });
    return;
  }
  const items = db.data.orderInquiries.filter((o) => o.storeId === store.id);
  res.json({ items });
});

app.patch('/api/seller/orders/:id', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  const order = db.data.orderInquiries.find((o) => o.id === req.params.id);
  if (!store || !order || order.storeId !== store.id) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const parsed = z
    .object({ status: z.enum(['NEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }
  order.status = parsed.data.status;
  db.save();
  res.json({ order });
});

app.patch('/api/seller/store/contacts', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  if (!store) {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  const schema = z.object({
    phone: z.string().min(5).max(32).optional(),
    telegram: z.string().max(160).optional(),
    whatsapp: z.string().max(160).optional(),
    instagram: z.string().max(160).optional(),
    tiktok: z.string().max(160).optional(),
    website: z.string().max(200).optional(),
    workingHours: z.string().max(80).optional(),
    address: z.string().max(160).optional(),
    country: countrySchema.optional(),
    city: z.string().min(2).max(60).optional(),
    deliveryCities: z.array(z.string().min(1).max(60)).max(120).optional(),
    deliveryNote: z.string().max(200).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Некорректные контактные данные', issues: parsed.error.issues });
    return;
  }

  const nextPhone =
    parsed.data.phone !== undefined
      ? parsed.data.phone.trim()
      : store.contacts.phone || user.telegramPhone || '';

  const autoTgFallback = user.telegramVerified
    ? normalizeTelegramUrl(user.telegramUsername || user.telegramPhone)
    : undefined;

  store.contacts = {
    phone: nextPhone,
    telegram:
      parsed.data.telegram !== undefined
        ? normalizeTelegramUrl(parsed.data.telegram) || autoTgFallback
        : store.contacts.telegram || autoTgFallback,
    whatsapp:
      parsed.data.whatsapp !== undefined
        ? normalizeWhatsAppUrl(parsed.data.whatsapp)
        : store.contacts.whatsapp,
    instagram:
      parsed.data.instagram !== undefined
        ? normalizeInstagramUrl(parsed.data.instagram)
        : store.contacts.instagram,
    tiktok:
      parsed.data.tiktok !== undefined
        ? normalizeTikTokUrl(parsed.data.tiktok)
        : store.contacts.tiktok,
    website:
      parsed.data.website !== undefined
        ? normalizeWebsiteUrl(parsed.data.website)
        : store.contacts.website,
  };
  if (parsed.data.workingHours !== undefined) {
    store.workingHours = parsed.data.workingHours.trim() || store.workingHours;
  }
  if (parsed.data.address !== undefined && parsed.data.address.trim().length >= 3) {
    store.address = parsed.data.address.trim();
  }
  if (parsed.data.country !== undefined) {
    store.country = parsed.data.country;
  }
  if (parsed.data.city !== undefined && parsed.data.city.trim().length >= 2) {
    store.city = parsed.data.city.trim().toLowerCase();
    const regionObj = db.data.regions.find((r) => r.country === store.country);
    const cityObj = regionObj?.cities.find((c) => c.slug === store.city);
    if (cityObj) store.region = cityObj.region;
    // Sync city into existing products of this store
    for (const p of db.data.products) {
      if (p.storeId === store.id) {
        p.country = store.country;
        p.city = store.city;
        p.region = store.region;
      }
    }
  }
  if (parsed.data.deliveryCities !== undefined) {
    store.deliveryCities = Array.from(new Set(parsed.data.deliveryCities.map((v) => v.trim()).filter(Boolean)));
  }
  if (parsed.data.deliveryNote !== undefined) {
    store.deliveryNote = parsed.data.deliveryNote.trim();
  }
  store.updatedAt = new Date().toISOString();
  db.save();
  res.json({ store: { ...store, contacts: resolveStoreContacts(store) } });
});

app.post('/api/seller/onboarding', authRequired, (req: AuthedRequest, res) => {
  const parsed = businessOnboardingSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const readableMessage = firstIssue
      ? `${firstIssue.message}${firstIssue.path.length ? ` (${firstIssue.path.join('.')})` : ''}`
      : 'Проверьте обязательные поля формы';
    res.status(400).json({ error: readableMessage, issues: parsed.error.issues });
    return;
  }
  const user = req.user!;
  const existingBiz = db.data.businesses.find((b) => b.ownerUserId === user.id);
  if (existingBiz) {
    res.status(409).json({ error: 'Заявка на магазин уже отправлена' });
    return;
  }
  const now = new Date().toISOString();
  const docs = parsed.data.documentName
    ? [
        {
          id: createId('doc'),
          name: parsed.data.documentName,
          mimeType: parsed.data.documentMimeType || 'application/pdf',
          sizeBytes: parsed.data.documentSizeBytes || 0,
          uploadedAt: now,
        },
      ]
    : [];

  const business = {
    id: createId('biz'),
    ownerUserId: user.id,
    accountType: parsed.data.accountType,
    companyForm:
      parsed.data.accountType === 'COMPANY'
        ? (parsed.data.companyForm || 'IP').trim()
        : undefined,
    legalName: parsed.data.legalName.trim(),
    registrationNumber: parsed.data.registrationNumber.trim(),
    country: parsed.data.country,
    city: parsed.data.city.trim().toLowerCase(),
    contactPhone: parsed.data.contactPhone.trim(),
    verificationStatus: 'PENDING_VERIFICATION' as const,
    documents: docs,
    acceptedTermsAt: now,
    trialUsed: false,
    createdAt: now,
    updatedAt: now,
  };

  const regionObj = db.data.regions.find((r) => r.country === parsed.data.country);
  const cityObj = regionObj?.cities.find((c) => c.slug === business.city);

  const safeWhatsapp = normalizeWhatsAppUrl(parsed.data.whatsapp);
  const autoVerifiedTg = user.telegramVerified
    ? normalizeTelegramUrl(user.telegramUsername || user.telegramPhone)
    : undefined;
  const safeTelegram = normalizeTelegramUrl(parsed.data.telegram) || autoVerifiedTg;
  const safeInstagram = normalizeInstagramUrl(parsed.data.instagram);
  const safeTikTok = normalizeTikTokUrl(parsed.data.tiktok);
  const safeWebsite = normalizeWebsiteUrl(parsed.data.website);
  const resolvedPhone = parsed.data.contactPhone.trim() || user.telegramPhone || '';
  const safeDesc = parsed.data.storeDescription?.trim() || '';

  const storeSlug = `${slugify(parsed.data.storeName)}-${createId('').slice(1, 5)}`;
  const store: Store = {
    id: createId('str'),
    businessId: business.id,
    ownerUserId: user.id,
    slug: storeSlug,
    name: parsed.data.storeName.trim(),
    description: {
      ru: safeDesc,
      tg: safeDesc,
      'uz-Latn': safeDesc,
      'uz-Cyrl': safeDesc,
      en: safeDesc,
    },
    country: parsed.data.country,
    region: cityObj?.region || parsed.data.city,
    city: business.city,
    address: parsed.data.address?.trim() || '',
    workingHours: parsed.data.workingHours?.trim() || '09:00 – 20:00',
    contacts: {
      phone: resolvedPhone,
      whatsapp: safeWhatsapp,
      telegram: safeTelegram,
      instagram: safeInstagram,
      tiktok: safeTikTok,
      website: safeWebsite,
    },
    verificationStatus: 'PENDING_VERIFICATION',
    deliveryCities:
      parsed.data.deliveryCities && parsed.data.deliveryCities.length > 0
        ? Array.from(new Set(parsed.data.deliveryCities))
        : [business.city],
    deliveryNote: parsed.data.deliveryNote?.trim() || '',
    skuPrefix: generateSkuPrefix(user.email),
    nextSkuNumber: 1,
    isFeatured: false,
    isDemoSeed: false,
    viewsCount: 0,
    contactsClickedCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  user.role = user.role === 'BUYER' ? 'SELLER' : user.role;
  db.data.businesses.push(business);
  db.data.stores.push(store);
  db.logAudit(
    user,
    'BUSINESS_ONBOARDING_SUBMITTED',
    'BUSINESS',
    business.id,
    `Submitted verification (${business.accountType}) for ${business.legalName} (${store.name})`
  );
  notifyModeratorsOfBusiness(
    business.id,
    business.legalName,
    store.name,
    business.country,
    business.city,
    business.registrationNumber,
    user.telegramPhone,
    user.telegramVerified,
    business.accountType,
    business.companyForm
  ).catch(() => {});
  res.status(201).json({ business, store });
});

app.post('/api/seller/products', authRequired, async (req: AuthedRequest, res) => {
  const user = req.user!;
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id);
  if (!store || !business) {
    res.status(403).json({ error: 'Complete business onboarding first' });
    return;
  }
  if (business.verificationStatus !== 'VERIFIED' || store.verificationStatus !== 'VERIFIED') {
    res.status(403).json({
      error: 'Your business must be verified by an administrator before publishing products.',
    });
    return;
  }
  const parsed = productCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product fields', issues: parsed.error.issues });
    return;
  }
  const validImages = parsed.data.images.filter(isValidImageOrDataUrl);
  if (validImages.length === 0) {
    res.status(400).json({ error: 'Provide at least one valid product image' });
    return;
  }

  const quota = db.getStoreQuota(store.id);
  if (parsed.data.submitForReview && !quota.canPublishMore) {
    res.status(403).json({
      error: `Active product limit reached (${quota.activeCount}/${quota.maxActive}). Upgrade your plan or deactivate an item.`,
    });
    return;
  }

  // Validate 3-level category hierarchy ownership on create
  const validCat = db.data.categories.find((c) => c.id === parsed.data.categoryId && !c.parentId);
  if (!validCat) {
    res.status(400).json({ error: 'Invalid category' });
    return;
  }
  let validSubId: string | undefined;
  if (parsed.data.subcategoryId) {
    const sub = db.data.categories.find(
      (c) => c.id === parsed.data.subcategoryId && c.parentId === validCat.id
    );
    if (!sub) {
      res.status(400).json({ error: 'Invalid subcategory for selected category' });
      return;
    }
    validSubId = sub.id;
  }
  let validSubSubId: string | undefined;
  if (parsed.data.subsubcategoryId) {
    if (!validSubId) {
      res.status(400).json({ error: 'Select a subcategory before choosing a product type' });
      return;
    }
    const ssub = db.data.categories.find(
      (c) => c.id === parsed.data.subsubcategoryId && c.parentId === validSubId
    );
    if (!ssub) {
      res.status(400).json({ error: 'Invalid product type for selected subcategory' });
      return;
    }
    validSubSubId = ssub.id;
  }

  const sanitizeSpecsList = (raw: Array<{ key: string; value: string }>) =>
    raw
      .map((s) => ({
        key: sanitizePlainText(s.key, 60),
        value: sanitizePlainText(s.value, 120),
      }))
      .filter(
        (s) =>
          s.key.length > 0 &&
          s.value.length > 0 &&
          s.key !== '__proto__' &&
          s.key !== 'constructor' &&
          s.key !== 'prototype'
      )
      .slice(0, 20);

  const now = new Date().toISOString();
  const sku = db.allocateNextSku(store.id);
  const cleanSpecs = sanitizeSpecsList(parsed.data.specs || []);
  const baseFields = {
    title: parsed.data.title.trim(),
    description: parsed.data.description.trim(),
    specs: cleanSpecs,
    updatedAt: now,
  };

  const translations: Product['translations'] = {
    ru: { ...baseFields },
    tg: { ...baseFields },
    'uz-Latn': { ...baseFields },
    'uz-Cyrl': { ...baseFields },
    en: { ...baseFields },
  };

  // Apply seller manual translations / overrides first
  if (parsed.data.manualTranslations) {
    for (const loc of ['ru', 'tg', 'uz-Latn', 'uz-Cyrl', 'en'] as Locale[]) {
      const m = parsed.data.manualTranslations[loc];
      if (m) {
        translations[loc] = {
          title: m.title.trim(),
          description: m.description.trim(),
          specs: m.specs,
          manualOverride: true,
          updatedAt: now,
        };
      }
    }
  }

  let moderationStatus: Product['moderationStatus'] = 'DRAFT';
  let aiModerationNote: string | undefined;

  // Strictly derive currency from the verified store's country (prevents forged cross-currency offers)
  const authoritativeCurrency: CurrencyCode = store.country === 'TJ' ? 'TJS' : 'UZS';
  const productId = createId('prd');

  if (parsed.data.submitForReview) {
    // 1. Always run fast deterministic local moderation BEFORE uploading photos to Storage
    const localVerdict = runLocalProductModeration({
      title: parsed.data.title,
      description: parsed.data.description,
      brand: parsed.data.brand,
      model: parsed.data.model,
      price: parsed.data.price,
      currency: authoritativeCurrency,
      imagesCount: validImages.length,
    });
    moderationStatus = localVerdict.decision;
    aiModerationNote = localVerdict.summary;

    // 2. If local passed and AI moderation is enabled + available, enrich screening (never block publishing into manual queue on API outage)
    if (localVerdict.decision === 'APPROVED' && db.data.settings.aiModerationEnabled && isGeminiConfigured()) {
      try {
        const cat = db.data.categories.find((c) => c.id === parsed.data.categoryId);
        const verdict = await moderateProductListing({
          title: parsed.data.title,
          description: parsed.data.description,
          brand: parsed.data.brand,
          categoryName: cat?.name.en || parsed.data.categoryId,
          price: parsed.data.price,
          currency: authoritativeCurrency,
        });
        if (verdict.decision === 'REJECTED') {
          moderationStatus = 'REJECTED';
          aiModerationNote = `Отклонено AI-проверкой (${verdict.riskScore}/100): ${verdict.reasons.join('; ')}`;
        } else {
          moderationStatus = 'APPROVED';
          aiModerationNote = `Одобрено автоматически (локальная проверка + AI, риск ${verdict.riskScore}/100)`;
        }
      } catch {
        // Keep local APPROVED verdict so sellers are never blocked waiting for manual admin review
        moderationStatus = 'APPROVED';
        aiModerationNote = localVerdict.summary;
      }
    }
  }

  // Upload base64 product images to Firebase Storage ONLY when creating a valid, non-rejected product
  const storedImages: string[] = [];
  const shouldUploadToStorage = moderationStatus !== 'REJECTED' && isFirebaseStorageConfigured();
  for (let i = 0; i < validImages.length; i++) {
    const img = validImages[i];
    const m = img.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (m && shouldUploadToStorage) {
      try {
        const buf = Buffer.from(m[2], 'base64');
        if (hasValidImageMagicBytes(buf, m[1])) {
          const uploadedUrl = await uploadProductImageToStorage(store.id, productId, i, buf, m[1]);
          storedImages.push(uploadedUrl || img);
          continue;
        }
      } catch {
        // Fall through to inline data URL
      }
    }
    storedImages.push(img);
  }

  const product: Product = {
    id: productId,
    storeId: store.id,
    ownerUserId: user.id,
    slug: `${slugify(parsed.data.title)}-${sku}`,
    sku,
    categoryId: validCat.id,
    subcategoryId: validSubId,
    subsubcategoryId: validSubSubId,
    brand: parsed.data.brand.trim(),
    model: parsed.data.model.trim(),
    condition: parsed.data.condition,
    availability: parsed.data.availability,
    price: parsed.data.price,
    currency: authoritativeCurrency,
    country: store.country,
    region: store.region,
    city: store.city,
    images: storedImages,
    originalLocale: parsed.data.originalLocale,
    translations,
    moderationStatus,
    aiModerationNote,
    isActive: moderationStatus === 'APPROVED',
    isDemoSeed: false,
    viewsCount: 0,
    contactClicks: 0,
    favoriteCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  db.data.products.unshift(product);
  db.save();
  if (product.moderationStatus === 'APPROVED' && product.isActive) {
    const titleRu = product.translations.ru?.title || product.sku;
    broadcastMarketplaceNotification({
      type: 'NEW_PRODUCT',
      title: `Новинка от ${store.name}`,
      body: `${titleRu} — ${product.price.toLocaleString('ru-RU')} ${product.currency}`,
      url: `/p/${product.sku}`,
      throttleKey: 'new-product-global',
      cooldownMs: 20 * 60_000,
      excludeUserId: user.id,
    });
  }
  res.status(201).json({ product });
});

app.patch('/api/seller/products/:id', authRequired, async (req: AuthedRequest, res) => {
  const user = req.user!;
  const product = db.data.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  // Strict seller-only ownership: even admins cannot edit a seller's product via seller endpoints
  const store = db.data.stores.find((s) => s.id === product.storeId);
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id);
  if (!store || product.ownerUserId !== user.id || store.ownerUserId !== user.id) {
    res.status(403).json({ error: 'Только владелец магазина может редактировать свои товары.' });
    return;
  }
  if (!business || business.verificationStatus !== 'VERIFIED' || store.verificationStatus !== 'VERIFIED') {
    res.status(403).json({ error: 'Ваш магазин должен быть подтверждён для редактирования товаров.' });
    return;
  }
  const parsed = productUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product update fields', issues: parsed.error.issues });
    return;
  }
  const next = parsed.data;

  // Validate 3-level category hierarchy if provided
  if (next.categoryId !== undefined) {
    const cat = db.data.categories.find((c) => c.id === next.categoryId && !c.parentId);
    if (!cat) {
      res.status(400).json({ error: 'Invalid category' });
      return;
    }
  }
  const effectiveParentCatId = next.categoryId || product.categoryId;
  if (next.subcategoryId) {
    const sub = db.data.categories.find(
      (c) => c.id === next.subcategoryId && c.parentId === effectiveParentCatId
    );
    if (!sub) {
      res.status(400).json({ error: 'Invalid subcategory' });
      return;
    }
  }
  const effectiveParentSubId =
    next.subcategoryId !== undefined ? next.subcategoryId || '' : product.subcategoryId || '';
  if (next.subsubcategoryId) {
    const ssub = db.data.categories.find(
      (c) => c.id === next.subsubcategoryId && c.parentId === effectiveParentSubId
    );
    if (!ssub) {
      res.status(400).json({ error: 'Invalid product type for selected subcategory' });
      return;
    }
  }

  // Validate images: kept URLs MUST already belong to this exact product (prevents deleting others' Storage files)
  const existingSet = new Set(product.images || []);
  const existingByStoragePath = new Map<string, string>();
  for (const existingUrl of product.images || []) {
    const sp = extractProductStoragePathFromUrl(existingUrl);
    if (sp) existingByStoragePath.set(sp, existingUrl);
  }
  const resolveKeptOriginalUrl = (candidate: string): string | null => {
    if (existingSet.has(candidate)) return candidate;
    const sp = extractProductStoragePathFromUrl(candidate);
    if (sp && existingByStoragePath.has(sp)) return existingByStoragePath.get(sp)!;
    return null;
  };
  let nextImageInputs: string[] | null = null;
  if (next.images !== undefined) {
    const checked: string[] = [];
    for (const img of next.images) {
      const kept = resolveKeptOriginalUrl(img);
      if (kept) {
        checked.push(kept);
      } else if (
        (img.startsWith('data:image/jpeg;base64,') ||
          img.startsWith('data:image/png;base64,') ||
          img.startsWith('data:image/webp;base64,')) &&
        img.length <= 450_000
      ) {
        checked.push(img);
      }
    }
    if (checked.length === 0) {
      res.status(400).json({ error: 'Добавьте хотя бы одно корректное фото товара.' });
      return;
    }
    nextImageInputs = checked;
  }

  const nextBrand = next.brand !== undefined ? next.brand : product.brand;
  const nextModel = next.model !== undefined ? next.model : product.model;
  const nextPrice = next.price !== undefined ? next.price : product.price;
  const origLoc = product.originalLocale || 'ru';
  const currentTx = product.translations[origLoc] || product.translations.ru || product.translations.en;
  const nextTitle = next.title !== undefined ? next.title : currentTx.title;
  const nextDesc = next.description !== undefined ? next.description : currentTx.description;
  const contentChanged =
    next.title !== undefined ||
    next.description !== undefined ||
    next.brand !== undefined ||
    next.model !== undefined ||
    next.price !== undefined ||
    nextImageInputs !== null;

  let nextModStatus = product.moderationStatus;
  let nextAiNote = product.aiModerationNote;

  if (contentChanged) {
    const localVerdict = runLocalProductModeration({
      title: nextTitle,
      description: nextDesc,
      brand: nextBrand,
      model: nextModel,
      price: nextPrice,
      currency: product.currency,
      imagesCount: (nextImageInputs || product.images).length,
    });
    nextModStatus = localVerdict.decision;
    nextAiNote = localVerdict.summary;
  }

  // Determine final active flag strictly based on moderation status + plan quota
  const targetIsActive =
    next.isActive !== undefined ? next.isActive : nextModStatus === 'APPROVED' ? product.isActive : false;

  if (targetIsActive && nextModStatus !== 'APPROVED') {
    if (next.isActive === true) {
      res.status(403).json({ error: 'Only APPROVED products can be activated' });
      return;
    }
  }
  if (targetIsActive && !product.isActive) {
    const quota = db.getStoreQuota(product.storeId);
    if (!quota.canPublishMore) {
      res.status(403).json({
        error: `Active product limit reached (${quota.activeCount}/${quota.maxActive}). Upgrade your plan first.`,
      });
      return;
    }
  }

  // Upload any newly added images ONLY when update passes moderation (never orphan rejected files in Storage)
  let finalImages = product.images;
  const removedStorageUrls: string[] = [];
  if (nextImageInputs !== null) {
    const oldImages = product.images || [];
    const shouldUpload = nextModStatus !== 'REJECTED' && isFirebaseStorageConfigured();
    const uploaded: string[] = [];
    for (let i = 0; i < nextImageInputs.length; i++) {
      const img = nextImageInputs[i];
      if (existingSet.has(img)) {
        uploaded.push(img);
        continue;
      }
      const m = img.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
      if (m && shouldUpload) {
        try {
          const buf = Buffer.from(m[2], 'base64');
          if (hasValidImageMagicBytes(buf, m[1])) {
            const uniqueSlot = Date.now() % 1_000_000 + i;
            const uploadedUrl = await uploadProductImageToStorage(
              store.id,
              product.id,
              uniqueSlot,
              buf,
              m[1]
            );
            uploaded.push(uploadedUrl || img);
            continue;
          }
        } catch {
          // Fall through to inline data URL
        }
      }
      uploaded.push(img);
    }
    const keptSet = new Set(uploaded);
    for (const oldUrl of oldImages) {
      if (!keptSet.has(oldUrl)) {
        removedStorageUrls.push(oldUrl);
      }
    }
    finalImages = uploaded;
  }

  const now = new Date().toISOString();
  if (next.categoryId !== undefined) product.categoryId = next.categoryId;
  if (next.subcategoryId !== undefined) {
    product.subcategoryId = next.subcategoryId || undefined;
  }
  if (next.subsubcategoryId !== undefined) {
    product.subsubcategoryId = next.subsubcategoryId || undefined;
  }
  product.brand = nextBrand;
  product.model = nextModel;
  product.price = nextPrice;
  if (next.condition !== undefined) product.condition = next.condition;
  if (next.availability !== undefined) product.availability = next.availability;
  if (nextImageInputs !== null) product.images = finalImages;

  if (next.title !== undefined || next.description !== undefined || next.specs !== undefined) {
    const cleanPatchSpecs =
      next.specs !== undefined
        ? next.specs
            .map((s) => ({
              key: sanitizePlainText(s.key, 60),
              value: sanitizePlainText(s.value, 120),
            }))
            .filter(
              (s) =>
                s.key.length > 0 &&
                s.value.length > 0 &&
                s.key !== '__proto__' &&
                s.key !== 'constructor' &&
                s.key !== 'prototype'
            )
            .slice(0, 20)
        : undefined;
    const locs: Locale[] = ['ru', 'tg', 'uz-Latn', 'uz-Cyrl', 'en'];
    for (const loc of locs) {
      const existingLoc = product.translations[loc] || currentTx;
      const shouldSync = loc === origLoc || !existingLoc.manualOverride;
      if (shouldSync) {
        product.translations[loc] = {
          ...existingLoc,
          title: next.title !== undefined ? next.title : existingLoc.title,
          description: next.description !== undefined ? next.description : existingLoc.description,
          specs: cleanPatchSpecs !== undefined ? cleanPatchSpecs : existingLoc.specs,
          updatedAt: now,
        };
      }
    }
  }

  product.moderationStatus = nextModStatus;
  product.aiModerationNote = nextAiNote;
  product.isActive = nextModStatus === 'APPROVED' ? targetIsActive : false;
  product.updatedAt = now;

  db.save();
  if (removedStorageUrls.length > 0) {
    deleteProductImagesFromStorage(removedStorageUrls).catch(() => {});
  }
  const apiBaseUrl = getPublicApiBaseUrl(req);
  res.json({ product: enrichProduct(product, getActivePromotedProductIds(), apiBaseUrl) });
});

app.delete('/api/seller/products/:id', authRequired, (req: AuthedRequest, res) => {
  const user = req.user!;
  const idx = db.data.products.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const target = db.data.products[idx];
  const store = db.data.stores.find((s) => s.id === target.storeId);
  // Strict seller-only ownership: even admins cannot delete a seller's product via seller endpoints
  if (!store || target.ownerUserId !== user.id || store.ownerUserId !== user.id) {
    res.status(403).json({ error: 'Только владелец магазина может удалять свои товары.' });
    return;
  }
  const [removed] = db.data.products.splice(idx, 1);
  db.save();
  if (removed?.images?.length) {
    deleteProductImagesFromStorage(removed.images).catch(() => {});
  }
  res.json({ ok: true });
});

// Local-first catalog backup export & restore
app.get('/api/seller/backup', authRequired, (req: AuthedRequest, res) => {
  const store = db.data.stores.find((s) => s.ownerUserId === req.user!.id);
  if (!store) {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  const products = db.data.products.filter((p) => p.storeId === store.id);
  res.json({
    format: 'BAZARX_CATALOG_BACKUP_V1',
    exportedAt: new Date().toISOString(),
    store: { name: store.name, skuPrefix: store.skuPrefix, country: store.country, city: store.city },
    products,
  });
});

app.post('/api/seller/restore', authRequired, (req: AuthedRequest, res) => {
  const store = db.data.stores.find((s) => s.ownerUserId === req.user!.id);
  const business = db.data.businesses.find((b) => b.ownerUserId === req.user!.id);
  if (!store || !business || business.verificationStatus !== 'VERIFIED') {
    res.status(403).json({ error: 'Verified store required to restore backup' });
    return;
  }
  const rawProducts = Array.isArray(req.body?.products) ? req.body.products : [];
  let restored = 0;
  const now = new Date().toISOString();
  const quota = db.getStoreQuota(store.id);
  const remainingSlots = Math.max(0, quota.maxActive - quota.activeCount);
  for (const item of rawProducts.slice(0, Math.min(50, remainingSlots))) {
    if (!item || typeof item.brand !== 'string' || typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price <= 0) {
      continue;
    }
    const sku = db.allocateNextSku(store.id);
    const title = String(item.translations?.ru?.title || item.model || 'Restored item').slice(0, 160);
    const desc = String(item.translations?.ru?.description || 'Restored from backup.').slice(0, 3000);
    const base = { title, description: desc, specs: [], updatedAt: now };
    const safeImgs = Array.isArray(item.images)
      ? item.images.filter((u: unknown): u is string => typeof u === 'string' && isValidImageOrDataUrl(u)).slice(0, 4)
      : [];
    const localVerdict = runLocalProductModeration({
      title,
      description: desc,
      brand: item.brand.slice(0, 80),
      model: String(item.model || item.brand).slice(0, 120),
      price: item.price,
      currency: store.country === 'TJ' ? 'TJS' : 'UZS',
      imagesCount: Math.max(1, safeImgs.length),
    });
    db.data.products.unshift({
      id: createId('prd'),
      storeId: store.id,
      ownerUserId: req.user!.id,
      slug: `${slugify(title)}-${sku}`,
      sku,
      categoryId: db.data.categories.some((c) => c.id === item.categoryId)
        ? item.categoryId
        : 'cat_electronics',
      brand: item.brand.slice(0, 80),
      model: String(item.model || item.brand).slice(0, 120),
      condition: 'NEW',
      availability: 'IN_STOCK',
      price: item.price,
      currency: store.country === 'TJ' ? 'TJS' : 'UZS',
      country: store.country,
      region: store.region,
      city: store.city,
      images: safeImgs.length > 0 ? safeImgs : ['/src/assets/images/prod_smartphone_pro_1797804347415.jpg'],
      originalLocale: 'ru',
      translations: {
        ru: item.translations?.ru || base,
        tg: item.translations?.tg || base,
        'uz-Latn': item.translations?.['uz-Latn'] || base,
        'uz-Cyrl': item.translations?.['uz-Cyrl'] || base,
        en: item.translations?.en || base,
      },
      moderationStatus: localVerdict.decision,
      aiModerationNote: localVerdict.summary,
      isActive: localVerdict.decision === 'APPROVED',
      isDemoSeed: false,
      viewsCount: 0,
      contactClicks: 0,
      favoriteCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    restored += 1;
  }
  db.save();
  res.json({ restored, note: 'Восстановленные товары прошли автоматическую проверку системы.' });
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers: Live Exchange Rates & Anti-Fraud Payment Orders
// ─────────────────────────────────────────────────────────────────────────────
async function syncLiveRates(actor?: Pick<User, 'id' | 'email' | 'role'>) {
  const result = await fetchFrankfurterRates();
  db.data.settings.usdToUzs = result.usdToUzs;
  db.data.settings.usdToTjs = result.usdToTjs;
  db.data.settings.uzsPerTjs = result.uzsPerTjs;
  db.data.settings.exchangeRateDate = result.date;
  db.data.settings.exchangeRateUpdatedAt = result.fetchedAt;
  db.data.settings.exchangeRateSource = result.source;
  db.save();
  if (actor) {
    db.logAudit(
      actor,
      'RATES_SYNCED',
      'SYSTEM',
      'settings',
      `Frankfurter v2: 1 USD=${result.usdToUzs} UZS / ${result.usdToTjs} TJS (1 TJS=${result.uzsPerTjs} UZS)`
    );
  }
  return result;
}

function createManualPaymentOrder(input: {
  purpose: 'SUBSCRIPTION' | 'AD_BOOKING';
  user: User;
  businessId: string;
  storeId: string;
  referenceId: string;
  description: string;
  amountUsd: number;
}): ManualPaymentOrder {
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const rate = db.data.settings.usdToTjs > 0 ? db.data.settings.usdToTjs : 10.84;
  const baseTjs = input.amountUsd * rate;
  const { uniqueTiyin, exactAmountTjs } = db.allocateUniqueAmountTjs(baseTjs);
  const card = getAlifCardDetailsForActiveOrder();

  const order: ManualPaymentOrder = {
    id: createId('ord'),
    orderCode: generateOrderCode(),
    purpose: input.purpose,
    userId: input.user.id,
    businessId: input.businessId,
    storeId: input.storeId,
    referenceId: input.referenceId,
    description: input.description,
    amountUsd: input.amountUsd,
    baseTjs: Number(baseTjs.toFixed(2)),
    uniqueTiyin,
    exactAmountTjs,
    exchangeRateUsed: rate,
    cardMask: card.cardMask,
    status: 'AWAITING_TRANSFER',
    fraudScore: input.user.telegramVerified ? 0 : 25,
    fraudFlags: input.user.telegramVerified ? [] : ['UNVERIFIED_TELEGRAM'],
    expiresAt: new Date(nowMs + 45 * 60_000).toISOString(),
    createdAt: now,
    updatedAt: now,
  };
  order.integrityHash = computePaymentOrderSeal(order);

  db.data.paymentOrders.unshift(order);
  db.data.financialLedger.unshift({
    id: createId('led'),
    type: input.purpose,
    businessId: input.businessId,
    storeId: input.storeId,
    amountUsd: input.amountUsd,
    amountTjs: exactAmountTjs,
    currency: 'USD',
    status: 'PENDING_MANUAL_REVIEW',
    provider: 'TELEGRAM_ALIF_CARD',
    referenceId: order.orderCode,
    description: `${input.description} (${exactAmountTjs.toFixed(2)} TJS)`,
    createdAt: now,
  });
  db.save();
  return order;
}

async function processReceiptSubmission(
  order: ManualPaymentOrder,
  imageDataUrl: string,
  claimedTxId: string | undefined,
  source: 'WEB' | 'TELEGRAM_BOT',
  telegramMessageId?: number
): Promise<{ ok: boolean; error?: string; order?: ManualPaymentOrder }> {
  const match = imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) return { ok: false, error: 'Unsupported receipt image format (use JPEG/PNG/WebP).' };
  const [, mimeType, b64] = match;
  if (imageDataUrl.length > 900_000) {
    return { ok: false, error: 'Receipt image too large. Compress under 650 KB.' };
  }
  const buffer = Buffer.from(b64, 'base64');
  if (buffer.length < 1024) {
    return { ok: false, error: 'Receipt image is too small or corrupted.' };
  }
  if (!hasValidImageMagicBytes(buffer, mimeType)) {
    return { ok: false, error: 'File contents do not match a valid image header.' };
  }

  const hash = sha256Hex(buffer);
  const flags = new Set<string>(order.fraudFlags);
  let score = order.fraudScore;

  // Check duplicate receipt image hash across all other orders
  const duplicateHashOrder = db.data.paymentOrders.find(
    (o) => o.id !== order.id && o.receiptSha256 === hash
  );
  if (duplicateHashOrder) {
    flags.add('DUPLICATE_RECEIPT_HASH');
    score = Math.min(100, score + 70);
  }

  // Check expiry
  if (new Date(order.expiresAt).getTime() < Date.now()) {
    flags.add('EXPIRED_ORDER');
    score = Math.min(100, score + 30);
  }

  const cleanClaimedTx = claimedTxId?.trim().slice(0, 64) || undefined;
  if (cleanClaimedTx) {
    const dupTx = db.data.paymentOrders.find(
      (o) =>
        o.id !== order.id &&
        (o.claimedTxId?.toLowerCase() === cleanClaimedTx.toLowerCase() ||
          o.ocrAnalysis?.extractedTxId?.toLowerCase() === cleanClaimedTx.toLowerCase())
    );
    if (dupTx) {
      flags.add('DUPLICATE_TX_ID');
      score = Math.min(100, score + 65);
    }
  }

  // Privacy & Storage cost rule: NEVER save receipt images in Firebase Storage or Firestore.
  // We keep only the SHA-256 hash for anti-duplicate checks and forward the image straight to Telegram moderators.
  order.receiptStoragePath = undefined;
  order.receiptImageDataUrl = undefined;
  order.receiptSentToTelegram = true;
  order.receiptSha256 = hash;
  order.receiptSubmittedAt = new Date().toISOString();
  order.receiptSource = source;
  order.telegramMessageId = telegramMessageId;
  order.claimedTxId = cleanClaimedTx;
  order.status = 'AWAITING_REVIEW';
  order.updatedAt = order.receiptSubmittedAt;

  // Optional Gemini Vision OCR (advisory only — NEVER auto-approves!)
  if (db.data.settings.aiReceiptOcrEnabled && isGeminiConfigured()) {
    try {
      const card = getAlifCardDetailsForActiveOrder();
      const last4 = card.cardMask.length >= 4 ? card.cardMask.slice(-4) : undefined;
      const ocr = await analyzePaymentReceipt({
        imageDataUrl,
        expectedAmountTjs: order.exactAmountTjs,
        expectedCardLast4: last4,
        orderCode: order.orderCode,
      });
      order.ocrAnalysis = {
        ...ocr,
        analyzedAt: new Date().toISOString(),
      };
      if (
        typeof ocr.extractedAmount === 'number' &&
        Math.abs(ocr.extractedAmount - order.exactAmountTjs) > 0.02
      ) {
        flags.add('OCR_AMOUNT_MISMATCH');
        score = Math.min(100, score + 45);
      }
      if (ocr.manipulationHints.length > 0) {
        flags.add('OCR_MANIPULATION_HINTS');
        score = Math.min(100, score + 35);
      }
      if (ocr.extractedTxId) {
        const dupOcrTx = db.data.paymentOrders.find(
          (o) =>
            o.id !== order.id &&
            (o.ocrAnalysis?.extractedTxId?.toLowerCase() === ocr.extractedTxId!.toLowerCase() ||
              o.claimedTxId?.toLowerCase() === ocr.extractedTxId!.toLowerCase())
        );
        if (dupOcrTx) {
          flags.add('DUPLICATE_TX_ID');
          score = Math.min(100, score + 65);
        }
      }
    } catch {
      flags.add('OCR_UNAVAILABLE_MANUAL_CHECK');
    }
  } else {
    flags.add('MANUAL_CHECK_REQUIRED');
  }

  order.fraudFlags = Array.from(flags);
  order.fraudScore = Math.min(100, score);
  db.save();

  const store = db.data.stores.find((s) => s.id === order.storeId);
  const owner = db.data.users.find((u) => u.id === order.userId);
  if (store && owner) {
    notifyModeratorsOfPayment(order, store.name, owner.email, owner.telegramPhone, {
      buffer,
      mimeType,
      filename: `${order.orderCode}.${mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'}`,
    }).catch(() => {});
  }

  return { ok: true, order };
}

function finalizePaymentOrderDecision(
  order: ManualPaymentOrder,
  decision: 'APPROVED' | 'REJECTED',
  actor: Pick<User, 'id' | 'email' | 'role'>,
  channel: 'ADMIN_PANEL' | 'TELEGRAM_BOT',
  note?: string
): { ok: boolean; error?: string } {
  if (order.status === 'APPROVED' || order.status === 'REJECTED' || order.status === 'CANCELLED') {
    return { ok: false, error: `Order already finalized as ${order.status}` };
  }
  if (!verifyPaymentOrderSeal(order)) {
    if (!order.fraudFlags.includes('INTEGRITY_MISMATCH')) {
      order.fraudFlags.push('INTEGRITY_MISMATCH');
      order.fraudScore = 100;
      db.save();
    }
    return { ok: false, error: 'Order integrity check failed (record may have been tampered with).' };
  }

  const now = new Date().toISOString();
  order.status = decision;
  order.reviewedBy = actor.email;
  order.reviewedByChannel = channel;
  order.reviewNote = note?.slice(0, 400);
  order.reviewedAt = now;
  order.updatedAt = now;

  const ledgerEntry = db.data.financialLedger.find((l) => l.referenceId === order.orderCode);

  if (decision === 'APPROVED') {
    if (ledgerEntry) ledgerEntry.status = 'PAID';
    if (order.purpose === 'SUBSCRIPTION') {
      const sub = db.data.subscriptions.find(
        (s) => s.storeId === order.storeId && s.paymentId === order.orderCode
      );
      if (sub) {
        sub.status = 'ACTIVE';
        sub.startedAt = now;
        sub.expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
      }
    } else if (order.purpose === 'AD_BOOKING') {
      const booking = db.data.adBookings.find(
        (b) => b.id === order.referenceId && b.storeId === order.storeId
      );
      if (booking) {
        booking.status = 'ACTIVE';
        booking.moderationNote = note || 'Payment confirmed & activated';
        const adStore = db.data.stores.find((s) => s.id === booking.storeId);
        const adProduct = booking.productId
          ? db.data.products.find((p) => p.id === booking.productId)
          : undefined;
        const adTitle = adProduct
          ? adProduct.translations.ru?.title || adProduct.sku
          : adStore?.name || 'Магазин на BAZARX';
        broadcastMarketplaceNotification({
          type: 'PROMO_AD',
          title: `Рекомендуем: ${adStore?.name || 'BAZARX'}`,
          body: adProduct
            ? `Посмотрите товар «${adTitle}» — ${adProduct.price.toLocaleString('ru-RU')} ${adProduct.currency}`
            : `Загляните в магазин «${adTitle}» — спецпредложение уже доступно!`,
          url: adProduct ? `/p/${adProduct.sku}` : adStore ? `/store/${adStore.slug}` : '/catalog',
          throttleKey: `promo-ad-${booking.storeId}`,
          cooldownMs: 60 * 60_000,
          excludeUserId: order.userId,
        });
      }
    }
  } else {
    if (ledgerEntry) ledgerEntry.status = 'REJECTED';
    if (order.purpose === 'SUBSCRIPTION') {
      const sub = db.data.subscriptions.find(
        (s) => s.storeId === order.storeId && s.paymentId === order.orderCode
      );
      if (sub) sub.status = 'CANCELLED';
    } else if (order.purpose === 'AD_BOOKING') {
      const booking = db.data.adBookings.find((b) => b.id === order.referenceId);
      if (booking) {
        booking.status = 'REJECTED';
        booking.moderationNote = note || 'Payment rejected';
      }
    }
  }

  db.logAudit(
    actor,
    `PAYMENT_${decision}`,
    'PAYMENT_ORDER',
    order.id,
    `${order.orderCode} (${order.exactAmountTjs.toFixed(2)} TJS) ${decision} via ${channel}${note ? `: ${note}` : ''}`
  );

  const purposeText = order.purpose === 'SUBSCRIPTION' ? 'Подписка' : 'Реклама';
  if (decision === 'APPROVED') {
    dispatchUserNotification({
      userId: order.userId,
      type: 'PAYMENT_APPROVED',
      title: `Оплата ${order.orderCode} подтверждена!`,
      body: `${purposeText} (${order.exactAmountTjs.toFixed(2)} TJS) активирована.${note ? ` Комментарий: ${note}` : ''}`,
      url: '/seller',
      telegramText: `✅ Оплата по заказу ${order.orderCode} (${order.exactAmountTjs.toFixed(2)} TJS) подтверждена!\n\n${purposeText} активирована.${note ? `\nКомментарий: ${note}` : ''}`,
    });
  } else {
    dispatchUserNotification({
      userId: order.userId,
      type: 'PAYMENT_REJECTED',
      title: `Оплата ${order.orderCode} отклонена`,
      body: `Перевод на ${order.exactAmountTjs.toFixed(2)} TJS не подтверждён.${note ? ` Причина: ${note}` : ' Проверьте чек или напишите в поддержку.'}`,
      url: '/seller',
      telegramText: `❌ Оплата по заказу ${order.orderCode} (${order.exactAmountTjs.toFixed(2)} TJS) отклонена.${note ? `\nПричина: ${note}` : '\nПроверьте данные перевода или отправьте новый чек.'}`,
    });
  }

  return { ok: true };
}

function csvSafeCell(val: unknown): string {
  const s = String(val ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Telegram Account Verification (+992 TJ & +998 UZ strictly) & Webhook
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/telegram/verify/status', authRequired, async (req: AuthedRequest, res) => {
  const user = req.user!;
  const latest = db.data.telegramVerifications
    .filter((v) => v.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  let cfg = getTelegramConfig();
  if (cfg.botConfigured && !cfg.botUsername) {
    await resolveBotIdentity();
    cfg = getTelegramConfig();
  }

  res.json({
    telegramVerified: user.telegramVerified,
    telegramPhone: user.telegramPhone || null,
    telegramUsername: user.telegramUsername || null,
    telegramCountry: user.telegramCountry || null,
    botConfigured: cfg.botConfigured,
    botUsername: cfg.botUsername,
    botMode: cfg.mode,
    pollingActive: cfg.pollingActive,
    webhookActive: cfg.webhookActive,
    latestSession: latest
      ? {
          id: latest.id,
          phone: latest.phone,
          country: latest.country,
          username: latest.username,
          status: latest.status,
          contactConfirmed: latest.contactConfirmed,
          expiresAt: latest.expiresAt,
          deepLink: cfg.botUsername
            ? `https://t.me/${cfg.botUsername}?start=${latest.startNonce}`
            : null,
        }
      : null,
  });
});

app.post(
  '/api/telegram/verify/start',
  authRequired,
  rateLimit(6, 60_000, 'tg-verify-start'),
  async (req: AuthedRequest, res) => {
    const schema = z.object({
      phone: z.string().min(9).max(24),
      username: z.string().max(40).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a valid Tajikistan (+992) or Uzbekistan (+998) phone number.' });
      return;
    }

    const phoneCheck = parseAndValidateCentralAsiaPhone(parsed.data.phone);
    if (!phoneCheck.valid || !phoneCheck.country) {
      res.status(400).json({ error: phoneCheck.error || 'Only +992 (TJ) and +998 (UZ) numbers are allowed.' });
      return;
    }

    let cfg = getTelegramConfig();
    if (cfg.botConfigured && !cfg.botUsername) {
      await resolveBotIdentity();
      cfg = getTelegramConfig();
    }

    const user = req.user!;
    const cleanUsername = parsed.data.username?.trim().replace(/^@/, '') || undefined;
    if (cleanUsername && !/^[a-zA-Z0-9_]{3,32}$/.test(cleanUsername)) {
      res.status(400).json({ error: 'Invalid Telegram username format.' });
      return;
    }

    // Revoke earlier pending sessions for this user
    for (const s of db.data.telegramVerifications) {
      if (s.userId === user.id && (s.status === 'PENDING_BOT' || s.status === 'OTP_SENT')) {
        s.status = 'REVOKED';
      }
    }

    const now = new Date().toISOString();
    const startNonce = createId('tg').replace(/[^a-zA-Z0-9]/g, '');
    const placeholderOtpHash = sha256Hex(`${startNonce}:${createId('init')}`);

    const session = {
      id: createId('tgv'),
      userId: user.id,
      phone: phoneCheck.normalized,
      country: phoneCheck.country,
      username: cleanUsername,
      startNonce,
      otpHash: placeholderOtpHash,
      contactConfirmed: false,
      attempts: 0,
      maxAttempts: 5,
      status: 'PENDING_BOT' as const,
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
      createdAt: now,
    };

    db.data.telegramVerifications.unshift(session);
    db.save();

    res.status(201).json({
      sessionId: session.id,
      phone: session.phone,
      country: session.country,
      status: session.status,
      expiresAt: session.expiresAt,
      botConfigured: cfg.botConfigured,
      botUsername: cfg.botUsername,
      botMode: cfg.mode,
      pollingActive: cfg.pollingActive,
      webhookActive: cfg.webhookActive,
      deepLink: cfg.botUsername
        ? `https://t.me/${cfg.botUsername}?start=${session.startNonce}`
        : null,
      note: cfg.botConfigured
        ? cfg.mode === 'idle'
          ? 'Bot token is set, but neither webhook nor polling is active. Open Admin → Settings → Telegram Diagnostics to check.'
          : 'Open the Telegram bot link below, share your phone contact when prompted, and enter the 6-digit code sent by the bot.'
        : 'TELEGRAM_BOT_TOKEN must be configured in server Secrets for live bot OTP delivery.',
    });
  }
);

app.post(
  '/api/telegram/verify/confirm',
  authRequired,
  rateLimit(10, 60_000, 'tg-verify-confirm'),
  (req: AuthedRequest, res) => {
    const schema = z.object({ code: z.string().regex(/^\d{6}$/) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter the 6-digit verification code from Telegram.' });
      return;
    }

    const user = req.user!;
    const session = db.data.telegramVerifications.find(
      (v) => v.userId === user.id && v.status === 'OTP_SENT'
    );
    if (!session) {
      res.status(404).json({ error: 'No active code waiting. Open the Telegram bot and share your contact first.' });
      return;
    }
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      session.status = 'EXPIRED';
      db.save();
      res.status(410).json({ error: 'Verification code expired. Start again.' });
      return;
    }
    if (session.attempts >= session.maxAttempts) {
      session.status = 'LOCKED';
      db.save();
      res.status(429).json({ error: 'Too many invalid attempts. Start a new verification session.' });
      return;
    }

    session.attempts += 1;
    const candidateHash = sha256Hex(`${session.startNonce}:${parsed.data.code}`);
    if (!timingSafeStringEqual(candidateHash, session.otpHash)) {
      if (session.attempts >= session.maxAttempts) session.status = 'LOCKED';
      db.save();
      res.status(401).json({ error: 'Invalid verification code.' });
      return;
    }

    if (session.telegramUserId) {
      const taken = db.data.users.find(
        (u) => u.id !== user.id && u.telegramUserId === session.telegramUserId
      );
      if (taken) {
        res.status(409).json({ error: 'This Telegram account is already linked to another BAZARX user.' });
        return;
      }
    }

    const now = new Date().toISOString();
    session.status = 'VERIFIED';
    session.verifiedAt = now;
    user.telegramVerified = true;
    user.telegramPhone = session.phone;
    user.telegramUsername = session.username;
    user.telegramCountry = session.country;
    user.telegramUserId = session.telegramUserId;
    user.telegramVerifiedAt = now;

    // Auto-sync verified Telegram and phone into the seller's store contacts if not set yet
    const sellerStore = db.data.stores.find((s) => s.ownerUserId === user.id);
    if (sellerStore) {
      if (!sellerStore.contacts.phone) {
        sellerStore.contacts.phone = session.phone;
      }
      if (!sellerStore.contacts.telegram) {
        sellerStore.contacts.telegram = normalizeTelegramUrl(session.username || session.phone);
      }
      sellerStore.updatedAt = now;
    }

    db.logAudit(
      user,
      'TELEGRAM_VERIFIED',
      'USER',
      user.id,
      `Verified Telegram ${session.country} (${session.phone})`
    );
    res.json({ verified: true, user: sanitizeUser(user) });
  }
);

async function handleTelegramUpdate(update: Record<string, unknown>) {
  // 1. Handle inline button callbacks from verified Telegram moderators
  if (update.callback_query && typeof update.callback_query === 'object') {
    const cq = update.callback_query as {
      id: string;
      data?: string;
      from?: { id?: number; username?: string };
      message?: {
        chat?: { id?: number; type?: string };
        message_id?: number;
        text?: string;
        caption?: string;
        photo?: unknown[];
      };
    };
    const fromId = String(cq.from?.id || '');
    const chatId = cq.message?.chat?.id !== undefined ? String(cq.message.chat.id) : undefined;
    const chatType = cq.message?.chat?.type;
    const auth = await isAuthorizedTelegramModerator(fromId, chatId, chatType);
    if (!auth.authorized) {
      const denyText =
        auth.reason === 'not_group_admin'
          ? `Доступ запрещён: подтверждать заявки в группе может только администратор группы (ваш ID: ${fromId || '?'}).`
          : `Доступ запрещён: ваш Telegram ID (${fromId || '?'}) не указан в списке модераторов.`;
      await telegramApiCall('answerCallbackQuery', {
        callback_query_id: cq.id,
        text: denyText,
        show_alert: true,
      });
      return;
    }
    const verified = verifySignedCallbackData(String(cq.data || ''));
    if (!verified.valid || !verified.action || !verified.targetId) {
      await telegramApiCall('answerCallbackQuery', {
        callback_query_id: cq.id,
        text: 'Недействительная или повреждённая подпись кнопки.',
        show_alert: true,
      });
      return;
    }
    const actor = {
      id: `tg_${fromId}`,
      email: cq.from?.username ? `@${cq.from.username}` : `tg:${fromId}`,
      role: 'MODERATOR' as UserRole,
    };

    let resultMsg = '';
    if (verified.action === 'pay_ok' || verified.action === 'pay_no') {
      const order = db.data.paymentOrders.find((o) => o.id === verified.targetId);
      if (!order) {
        resultMsg = 'Заказ не найден';
      } else {
        const dec = verified.action === 'pay_ok' ? 'APPROVED' : 'REJECTED';
        const r = finalizePaymentOrderDecision(order, dec, actor, 'TELEGRAM_BOT');
        resultMsg = r.ok
          ? `Заказ ${order.orderCode}: ${dec === 'APPROVED' ? 'ОДОБРЕН' : 'ОТКЛОНЁН'}`
          : r.error || 'Уже обработан';
      }
    } else if (verified.action === 'biz_ok' || verified.action === 'biz_no') {
      const biz = db.data.businesses.find((b) => b.id === verified.targetId);
      if (!biz) {
        resultMsg = 'Магазин не найден';
      } else {
        const status = verified.action === 'biz_ok' ? 'VERIFIED' : 'REJECTED';
        finalizeBusinessVerification(biz, status, actor, 'TELEGRAM_BOT');
        resultMsg = `Магазин ${biz.legalName}: ${status === 'VERIFIED' ? 'АКТИВИРОВАН' : 'ОТКЛОНЁН'}`;
      }
    }

    await telegramApiCall('answerCallbackQuery', {
      callback_query_id: cq.id,
      text: resultMsg,
    });
    if (cq.message?.chat?.id && cq.message?.message_id) {
      const isPhotoMsg = Boolean(cq.message.photo && cq.message.photo.length > 0);
      if (isPhotoMsg) {
        const nextCaption = `${cq.message.caption || ''}\n\n— ${resultMsg} (${actor.email})`.slice(0, 1020);
        await telegramApiCall('editMessageCaption', {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          caption: nextCaption,
        });
      } else {
        await telegramApiCall('editMessageText', {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          text: `${cq.message.text || ''}\n\n— ${resultMsg} (${actor.email})`,
        });
      }
    }
    return;
  }

  // 2. Handle messages (/start <nonce>, contact sharing, receipt photo)
  const msg = update.message as
    | {
        message_id?: number;
        chat?: { id?: number };
        from?: { id?: number; username?: string };
        text?: string;
        caption?: string;
        contact?: { phone_number?: string; user_id?: number };
        photo?: Array<{ file_id: string; width: number; height: number }>;
      }
    | undefined;

  const chatId = msg?.chat?.id;
  const fromId = msg?.from?.id ? String(msg.from.id) : '';
  if (!msg || !chatId) return;

  const text = msg.text?.trim() || '';

  if (text === '/start') {
    await telegramApiCall('sendMessage', {
      chat_id: chatId,
      text:
        'Добро пожаловать в BAZARX Bot!\n\n' +
        'Чтобы получить 6-значный код подтверждения:\n' +
        '1. Откройте BAZARX → Кабинет продавца → Telegram.\n' +
        '2. Введите ваш номер (+992 для Таджикистана или +998 для Узбекистана).\n' +
        '3. Нажмите кнопку «Открыть бот в Telegram» — откроется ссылка с одноразовым кодом.',
    });
    return;
  }

  if (text.startsWith('/start ')) {
    const nonce = text.slice(7).trim();
    const session = db.data.telegramVerifications.find(
      (v) => v.startNonce === nonce && v.status === 'PENDING_BOT'
    );
    if (!session || new Date(session.expiresAt).getTime() < Date.now()) {
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text: 'Ссылка подтверждения устарела или недействительна. Запросите новую на сайте BAZARX.',
      });
      return;
    }
    session.telegramUserId = fromId;
    db.save();
    await telegramApiCall('sendMessage', {
      chat_id: chatId,
      text: `Верификация BAZARX (${session.country}). Нажмите кнопку ниже, чтобы подтвердить ваш номер (${session.phone}):`,
      reply_markup: {
        keyboard: [[{ text: '📱 Подтвердить мой номер', request_contact: true }]],
        one_time_keyboard: true,
        resize_keyboard: true,
      },
    });
    return;
  }

  if (msg.contact) {
    if (!msg.contact.user_id || String(msg.contact.user_id) !== fromId) {
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text: 'Проверка безопасности не пройдена: нужно отправить именно свой контакт Telegram.',
      });
      return;
    }
    const check = parseAndValidateCentralAsiaPhone(msg.contact.phone_number || '');
    if (!check.valid) {
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text: 'Принимаются только аккаунты Таджикистана (+992) и Узбекистана (+998).',
      });
      return;
    }
    const session = db.data.telegramVerifications.find(
      (v) =>
        v.telegramUserId === fromId &&
        v.status === 'PENDING_BOT' &&
        v.phone === check.normalized
    );
    if (!session) {
      const anyPending = db.data.telegramVerifications.find(
        (v) => v.telegramUserId === fromId && v.status === 'PENDING_BOT'
      );
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text: anyPending
          ? `Номер не совпадает: на сайте указан ${anyPending.phone}, а ваш контакт Telegram — ${check.normalized}. Начните верификацию заново с номером ${check.normalized}.`
          : 'Активная сессия подтверждения для этого номера не найдена. Запросите ссылку на сайте BAZARX.',
        reply_markup: { remove_keyboard: true },
      });
      return;
    }
    const otp = generateOtpCode();
    session.otpHash = sha256Hex(`${session.startNonce}:${otp}`);
    session.contactConfirmed = true;
    session.status = 'OTP_SENT';
    session.username = msg.from?.username || session.username;
    db.save();

    await telegramApiCall('sendMessage', {
      chat_id: chatId,
      text: `Ваш код подтверждения BAZARX: ${otp}\n\nВведите эти 6 цифр на сайте. Никому не сообщайте код.`,
      reply_markup: { remove_keyboard: true },
    });
    return;
  }

  if (msg.photo && msg.photo.length > 0 && msg.caption) {
    const matchCode = msg.caption.toUpperCase().match(/BX-[2-9A-HJ-NP-Z]{6}/);
    if (matchCode) {
      const order = db.data.paymentOrders.find((o) => o.orderCode === matchCode[0]);
      if (order && (order.status === 'AWAITING_TRANSFER' || order.status === 'AWAITING_REVIEW')) {
        const owner = db.data.users.find((u) => u.id === order.userId);
        // Prevent third parties from overwriting another seller's payment receipt via Telegram
        if (owner?.telegramVerified && owner.telegramUserId && owner.telegramUserId !== fromId) {
          await telegramApiCall('sendMessage', {
            chat_id: chatId,
            text: 'Отказано: отправить чек по этому заказу может только владелец подтверждённого аккаунта Telegram.',
          });
          return;
        }
        const bestPhoto = msg.photo[msg.photo.length - 1];
        const dl = await downloadTelegramPhotoAsBuffer(bestPhoto.file_id);
        if (dl) {
          const dataUrl = `data:${dl.mimeType};base64,${dl.buffer.toString('base64')}`;
          const submitted = await processReceiptSubmission(
            order,
            dataUrl,
            undefined,
            'TELEGRAM_BOT',
            msg.message_id
          );
          await telegramApiCall('sendMessage', {
            chat_id: chatId,
            text: submitted.ok
              ? `Чек по заказу ${order.orderCode} получен и отправлен модераторам.`
              : `Чек отклонён: ${submitted.error}`,
          });
        }
      }
    }
  }
}

app.post(
  '/api/telegram/webhook',
  rateLimit(60, 60_000, 'tg-webhook'),
  async (req, res) => {
    const secretHeader = req.headers['x-telegram-bot-api-secret-token'] as string | undefined;
    if (!verifyTelegramWebhookSecret(secretHeader)) {
      res.status(401).json({ error: 'Invalid webhook secret token' });
      return;
    }

    try {
      await handleTelegramUpdate(req.body as Record<string, unknown>);
    } catch (err) {
      console.error('Telegram webhook error:', err);
    }

    res.json({ ok: true });
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Seller Payment Orders & Receipt Submission (Alif Card-to-Card + Anti-Fraud)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/seller/payments', authRequired, (req: AuthedRequest, res) => {
  const store = db.data.stores.find((s) => s.ownerUserId === req.user!.id);
  if (!store) {
    res.json({ orders: [], cardInfo: null, botUsername: getTelegramConfig().botUsername });
    return;
  }
  const orders = db.data.paymentOrders.filter((o) => o.storeId === store.id);
  const hasActiveOrder = orders.some(
    (o) =>
      o.status === 'AWAITING_TRANSFER' &&
      new Date(o.expiresAt).getTime() > Date.now()
  );
  res.json({
    orders,
    cardInfo: hasActiveOrder ? getAlifCardDetailsForActiveOrder() : null,
    botUsername: getTelegramConfig().botUsername,
  });
});

app.post(
  '/api/seller/payments/:id/receipt',
  authRequired,
  rateLimit(8, 60_000, 'receipt-upload'),
  async (req: AuthedRequest, res) => {
    const schema = z.object({
      imageDataUrl: z.string().min(40).max(900_000),
      claimedTxId: z.string().max(64).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid receipt payload' });
      return;
    }
    const order = db.data.paymentOrders.find((o) => o.id === req.params.id);
    if (!order || order.userId !== req.user!.id) {
      res.status(404).json({ error: 'Payment order not found' });
      return;
    }
    if (order.status !== 'AWAITING_TRANSFER' && order.status !== 'AWAITING_REVIEW') {
      res.status(400).json({ error: `Cannot submit receipt for order in status ${order.status}` });
      return;
    }
    const result = await processReceiptSubmission(
      order,
      parsed.data.imageDataUrl,
      parsed.data.claimedTxId,
      'WEB'
    );
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ order: result.order });
  }
);

// Authorized private receipt image fetch (Firebase Storage or legacy inline data URL)
app.get('/api/admin/payments/:id/receipt', authRequired, async (req: AuthedRequest, res) => {
  const order = db.data.paymentOrders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Payment order not found' });
    return;
  }
  const user = req.user!;
  const isAuthorizedStaff = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE'].includes(user.role);
  if (order.userId !== user.id && !isAuthorizedStaff) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  if (order.receiptStoragePath) {
    const file = await downloadReceiptFromStorage(order.receiptStoragePath);
    if (file) {
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(file.buffer);
      return;
    }
  }
  if (order.receiptImageDataUrl) {
    const match = order.receiptImageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (match) {
      const buf = Buffer.from(match[2], 'base64');
      res.setHeader('Content-Type', match[1]);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
      return;
    }
  }
  res.status(404).json({ error: 'Receipt image not found' });
});

// Subscriptions (BAZARX revenue — 0% goods commission)
app.post('/api/seller/subscriptions/subscribe', authRequired, (req: AuthedRequest, res) => {
  const schema = z.object({ planId: z.string().min(2).max(40) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid planId' });
    return;
  }
  const user = req.user!;
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id);
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  const plan = db.data.plans.find((p) => p.id === parsed.data.planId && p.isActive);
  if (!business || !store || !plan) {
    res.status(404).json({ error: 'Store or plan not found' });
    return;
  }
  if (business.verificationStatus !== 'VERIFIED') {
    res.status(403).json({ error: 'Verify your business first' });
    return;
  }

  const now = new Date().toISOString();
  if (plan.code === 'STARTER' && plan.trialDays > 0 && !business.trialUsed) {
    business.trialUsed = true;
    const sub = {
      id: createId('sub'),
      businessId: business.id,
      storeId: store.id,
      planId: plan.id,
      status: 'TRIAL' as const,
      startedAt: now,
      expiresAt: new Date(Date.now() + plan.trialDays * 86_400_000).toISOString(),
    };
    db.data.subscriptions.unshift(sub);
    db.save();
    res.status(201).json({ subscription: sub, paymentOrder: null, mode: 'TRIAL_ACTIVATED' });
    return;
  }

  // Enforce max 2 open payment orders per store (anti-abuse)
  const openCount = db.data.paymentOrders.filter(
    (o) =>
      o.storeId === store.id &&
      (o.status === 'AWAITING_TRANSFER' || o.status === 'AWAITING_REVIEW') &&
      new Date(o.expiresAt).getTime() > Date.now()
  ).length;
  if (openCount >= 2) {
    res.status(429).json({
      error: 'You already have 2 open payment orders. Complete or wait for review before creating another.',
    });
    return;
  }

  const order = createManualPaymentOrder({
    purpose: 'SUBSCRIPTION',
    user,
    businessId: business.id,
    storeId: store.id,
    referenceId: plan.id,
    description: `BAZARX ${plan.code} monthly subscription (${store.name})`,
    amountUsd: plan.priceUsdMonthly,
  });

  const sub = {
    id: createId('sub'),
    businessId: business.id,
    storeId: store.id,
    planId: plan.id,
    status: 'PENDING_PAYMENT' as const,
    startedAt: now,
    expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
    paymentId: order.orderCode,
  };
  db.data.subscriptions.unshift(sub);
  db.save();

  res.status(201).json({
    subscription: sub,
    paymentOrder: order,
    cardInfo: getAlifCardDetailsForActiveOrder(),
    botUsername: getTelegramConfig().botUsername,
    mode: 'MANUAL_TRANSFER_CREATED',
  });
});

// BAZARX Ads Booking (transactional double-booking prevention + unique TJS transfer order)
app.post('/api/seller/ads/book', authRequired, (req: AuthedRequest, res) => {
  const parsed = adBookingCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid ad campaign data', issues: parsed.error.issues });
    return;
  }
  const user = req.user!;
  const business = db.data.businesses.find((b) => b.ownerUserId === user.id);
  const store = db.data.stores.find((s) => s.ownerUserId === user.id);
  if (!business || !store || business.verificationStatus !== 'VERIFIED') {
    res.status(403).json({ error: 'Verified store required to book ads' });
    return;
  }

  const fmt = db.data.adFormats.find((f) => f.id === parsed.data.formatId && f.isActive);
  if (!fmt) {
    res.status(404).json({ error: 'Ad format unavailable' });
    return;
  }
  if (parsed.data.productId) {
    const ownsProduct = db.data.products.some(
      (p) => p.id === parsed.data.productId && p.storeId === store.id
    );
    if (!ownsProduct) {
      res.status(403).json({ error: 'Product does not belong to your store' });
      return;
    }
  }
  const openPayCount = db.data.paymentOrders.filter(
    (o) =>
      o.storeId === store.id &&
      (o.status === 'AWAITING_TRANSFER' || o.status === 'AWAITING_REVIEW') &&
      new Date(o.expiresAt).getTime() > Date.now()
  ).length;
  if (openPayCount >= 2) {
    res.status(429).json({
      error: 'You already have 2 open payment orders. Complete or wait for review before creating another.',
    });
    return;
  }
  const todayStr = new Date().toISOString().slice(0, 10);
  if (parsed.data.startDate < todayStr || parsed.data.endDate < parsed.data.startDate) {
    res.status(400).json({ error: 'Invalid campaign dates' });
    return;
  }
  const days = daysBetweenInclusive(parsed.data.startDate, parsed.data.endDate);
  if (days < fmt.minDays || days > fmt.maxDays) {
    res.status(400).json({ error: `Campaign duration must be ${fmt.minDays}–${fmt.maxDays} days` });
    return;
  }

  const avail = db.checkAdSlotAvailability(
    fmt.id,
    parsed.data.country,
    parsed.data.startDate,
    parsed.data.endDate
  );
  if (!avail.available) {
    res.status(409).json({
      error: `Selected dates are fully booked (${avail.overlapping}/${avail.maxSlots} slots occupied). Choose different dates.`,
    });
    return;
  }

  const totalPriceUsd = days * fmt.priceUsdPerDay;
  const now = new Date().toISOString();
  const booking: AdBooking = {
    id: createId('ad'),
    formatId: fmt.id as AdFormatId,
    storeId: store.id,
    productId: parsed.data.productId,
    categoryId: parsed.data.categoryId,
    country: parsed.data.country,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate,
    totalPriceUsd,
    status: 'PENDING_REVIEW',
    label: fmt.id === 'SPONSORED_COLLECTION' ? 'Спонсировано' : 'Реклама',
    createdAt: now,
  };

  const order = createManualPaymentOrder({
    purpose: 'AD_BOOKING',
    user,
    businessId: business.id,
    storeId: store.id,
    referenceId: booking.id,
    description: `BAZARX Ad ${fmt.id} (${parsed.data.startDate} – ${parsed.data.endDate})`,
    amountUsd: totalPriceUsd,
  });
  booking.paymentOrderId = order.id;

  db.data.adBookings.unshift(booking);
  db.save();

  res.status(201).json({
    booking,
    paymentOrder: order,
    cardInfo: getAlifCardDetailsForActiveOrder(),
    botUsername: getTelegramConfig().botUsername,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin Portal (Thorough RBAC Console)
// ─────────────────────────────────────────────────────────────────────────────
const adminAny = [
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST']),
];

app.get('/api/admin/overview', ...adminAny, (_req, res) => {
  const tg = getTelegramConfig();
  res.json({
    stats: {
      totalUsers: db.data.users.length,
      verifiedTelegramUsers: db.data.users.filter((u) => u.telegramVerified).length,
      totalStores: db.data.stores.length,
      verifiedStores: db.data.stores.filter((s) => s.verificationStatus === 'VERIFIED').length,
      pendingVerifications: db.data.businesses.filter(
        (b) => b.verificationStatus === 'PENDING_VERIFICATION'
      ).length,
      totalProducts: db.data.products.length,
      approvedProducts: db.data.products.filter((p) => p.moderationStatus === 'APPROVED').length,
      pendingModeration: db.data.products.filter(
        (p) => p.moderationStatus === 'PENDING_MANUAL_REVIEW' || p.moderationStatus === 'PENDING_AI_REVIEW'
      ).length,
      pendingPayments: db.data.paymentOrders.filter((o) => o.status === 'AWAITING_REVIEW').length,
      awaitingTransfers: db.data.paymentOrders.filter((o) => o.status === 'AWAITING_TRANSFER').length,
      paidRevenueUsd: db.data.financialLedger
        .filter((l) => l.status === 'PAID')
        .reduce((acc, l) => acc + l.amountUsd, 0),
      openReports: db.data.reports.filter((r) => r.status === 'OPEN').length,
      pendingAds: db.data.adBookings.filter((b) => b.status === 'PENDING_REVIEW').length,
    },
    users: db.data.users.map(sanitizeUser),
    businesses: db.data.businesses,
    stores: db.data.stores,
    products: db.data.products,
    plans: db.data.plans,
    adFormats: db.data.adFormats,
    adBookings: db.data.adBookings,
    paymentOrders: db.data.paymentOrders,
    telegramVerifications: db.data.telegramVerifications.map(({ otpHash: _h, ...safe }) => safe),
    reports: db.data.reports,
    financialLedger: db.data.financialLedger,
    auditLogs: db.data.auditLogs.slice(0, 200),
    settings: db.data.settings,
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      sessionSecretFromEnv: isSessionSecretFromEnv(),
      adminEnvConfigured: Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSCODE?.trim()),
      telegram: tg,
      payments: paymentAdapter.getStatus(),
    },
  });
});

app.post(
  '/api/admin/rates/sync',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'FINANCE']),
  async (req: AuthedRequest, res) => {
    try {
      const result = await syncLiveRates(req.user!);
      res.json({ ok: true, rates: result, settings: db.data.settings });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to sync Frankfurter v2 rates',
      });
    }
  }
);

function resolvePublicBaseUrl(req: express.Request): string {
  const envUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl;
  }
  const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
  const host = forwardedHost || String(req.get('host') || '').trim();
  if (!host) return '';
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const proto = isLocal ? (forwardedProto || req.protocol || 'http') : 'https';
  return `${proto}://${host}`;
}

app.get(
  '/api/admin/telegram/status',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']),
  async (req, res) => {
    const diagnostics = await getTelegramDiagnostics(resolvePublicBaseUrl(req));
    res.json(diagnostics);
  }
);

app.post(
  '/api/admin/telegram/webhook/register',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN']),
  async (req: AuthedRequest, res) => {
    const schema = z.object({ publicUrl: z.string().url().optional() });
    const parsed = schema.safeParse(req.body || {});
    const targetUrl =
      parsed.success && parsed.data.publicUrl
        ? parsed.data.publicUrl
        : resolvePublicBaseUrl(req);
    const result = await registerTelegramWebhook(targetUrl);
    if (!result.ok) {
      res.status(400).json({ error: result.description || 'Webhook registration failed', targetUrl });
      return;
    }
    db.logAudit(
      req.user!,
      'TELEGRAM_WEBHOOK_REGISTERED',
      'SYSTEM',
      'telegram',
      `Registered webhook ${result.webhookUrl}`
    );
    res.json(result);
  }
);

app.patch(
  '/api/admin/payments/:id/review',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      decision: z.enum(['APPROVED', 'REJECTED']),
      note: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment review decision' });
      return;
    }
    const order = db.data.paymentOrders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Payment order not found' });
      return;
    }
    const result = finalizePaymentOrderDecision(
      order,
      parsed.data.decision,
      req.user!,
      'ADMIN_PANEL',
      parsed.data.note
    );
    if (!result.ok) {
      res.status(409).json({ error: result.error });
      return;
    }
    res.json({ order });
  }
);

app.patch(
  '/api/admin/telegram/:id/revoke',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']),
  (req: AuthedRequest, res) => {
    const user = db.data.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    user.telegramVerified = false;
    user.telegramUserId = undefined;
    user.telegramPhone = undefined;
    user.telegramVerifiedAt = undefined;
    for (const s of db.data.telegramVerifications) {
      if (s.userId === user.id && s.status !== 'REVOKED') s.status = 'REVOKED';
    }
    db.logAudit(req.user!, 'TELEGRAM_REVOKED', 'USER', user.id, `Revoked Telegram verification for ${user.email}`);
    res.json({ ok: true });
  }
);

app.patch(
  '/api/admin/users/:id/role',
  authRequired,
  requireRoles(['SUPER_ADMIN']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      role: z.enum(['BUYER', 'SELLER', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST', 'ADMIN', 'SUPER_ADMIN']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    const target = db.data.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    if (target.id === req.user!.id && parsed.data.role !== 'SUPER_ADMIN') {
      res.status(400).json({ error: 'Cannot demote your own SUPER_ADMIN account.' });
      return;
    }
    const prev = target.role;
    target.role = parsed.data.role;
    db.logAudit(
      req.user!,
      'ROLE_CHANGED',
      'USER',
      target.id,
      `Changed role of ${target.email} from ${prev} to ${parsed.data.role}`
    );
    res.json({ user: sanitizeUser(target) });
  }
);

app.get(
  '/api/admin/ledger/export',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'FINANCE']),
  (_req, res) => {
    const header = ['Date', 'Type', 'Reference', 'StoreId', 'AmountUSD', 'AmountTJS', 'Status', 'Provider', 'Description']
      .map(csvSafeCell)
      .join(',');
    const rows = db.data.financialLedger.map((l) =>
      [l.createdAt, l.type, l.referenceId, l.storeId, l.amountUsd, l.amountTjs ?? '', l.status, l.provider, l.description]
        .map(csvSafeCell)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bazarx-service-ledger.csv"');
    res.send([header, ...rows].join('\n'));
  }
);

app.patch(
  '/api/admin/businesses/:id/verify',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['VERIFIED', 'REJECTED', 'SUSPENDED']),
      note: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid verification decision' });
      return;
    }
    const business = db.data.businesses.find((b) => b.id === req.params.id);
    if (!business) {
      res.status(404).json({ error: 'Business not found' });
      return;
    }
    const store = finalizeBusinessVerification(
      business,
      parsed.data.status,
      req.user!,
      'ADMIN_PANEL',
      parsed.data.note
    );
    res.json({ business, store });
  }
);

app.patch(
  '/api/admin/products/:id/moderate',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['APPROVED', 'REJECTED', 'SUSPENDED', 'PENDING_MANUAL_REVIEW']),
      note: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid moderation decision' });
      return;
    }
    const product = db.data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    product.moderationStatus = parsed.data.status;
    product.manualModerationNote = parsed.data.note;
    product.isActive = parsed.data.status === 'APPROVED';
    product.updatedAt = new Date().toISOString();
    db.logAudit(
      req.user!,
      `PRODUCT_${parsed.data.status}`,
      'PRODUCT',
      product.id,
      `SKU ${product.sku} set to ${parsed.data.status}`
    );
    if (parsed.data.status !== 'PENDING_MANUAL_REVIEW') {
      const titleRu = product.translations.ru.title || product.sku;
      const nType: NotificationType =
        parsed.data.status === 'APPROVED'
          ? 'PRODUCT_APPROVED'
          : parsed.data.status === 'REJECTED'
            ? 'PRODUCT_REJECTED'
            : 'PRODUCT_SUSPENDED';
      const statusText =
        parsed.data.status === 'APPROVED'
          ? 'одобрен и опубликован'
          : parsed.data.status === 'REJECTED'
            ? 'отклонён'
            : 'временно скрыт';
      dispatchUserNotification({
        userId: product.ownerUserId,
        type: nType,
        title: `Товар ${product.sku}: ${statusText}`,
        body: `${titleRu}${parsed.data.note ? ` — ${parsed.data.note}` : ''}`,
        url: '/seller',
        telegramText: `${parsed.data.status === 'APPROVED' ? '✅' : '⚠️'} Товар «${titleRu}» (${product.sku}) ${statusText}.${parsed.data.note ? `\nКомментарий: ${parsed.data.note}` : ''}`,
      });
      if (parsed.data.status === 'APPROVED') {
        const pStore = db.data.stores.find((s) => s.id === product.storeId);
        broadcastMarketplaceNotification({
          type: 'NEW_PRODUCT',
          title: `Новинка от ${pStore?.name || 'BAZARX'}`,
          body: `${titleRu} — ${product.price.toLocaleString('ru-RU')} ${product.currency}`,
          url: `/p/${product.sku}`,
          throttleKey: 'new-product-global',
          cooldownMs: 20 * 60_000,
          excludeUserId: product.ownerUserId,
        });
      }
    }
    res.json({ product });
  }
);

app.patch(
  '/api/admin/ads/:id/review',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['APPROVED', 'ACTIVE', 'REJECTED', 'CANCELLED']),
      note: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid ad review status' });
      return;
    }
    const booking = db.data.adBookings.find((b) => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Ad booking not found' });
      return;
    }
    booking.status = parsed.data.status;
    booking.moderationNote = parsed.data.note;
    db.logAudit(
      req.user!,
      `AD_${parsed.data.status}`,
      'AD_BOOKING',
      booking.id,
      `Ad ${booking.formatId} (${booking.storeId}) set to ${parsed.data.status}`
    );
    if (parsed.data.status === 'ACTIVE' || parsed.data.status === 'APPROVED') {
      const adStore = db.data.stores.find((s) => s.id === booking.storeId);
      const adProduct = booking.productId
        ? db.data.products.find((p) => p.id === booking.productId)
        : undefined;
      const adTitle = adProduct
        ? adProduct.translations.ru?.title || adProduct.sku
        : adStore?.name || 'Магазин на BAZARX';
      broadcastMarketplaceNotification({
        type: 'PROMO_AD',
        title: `Рекомендуем: ${adStore?.name || 'BAZARX'}`,
        body: adProduct
          ? `Посмотрите товар «${adTitle}» — ${adProduct.price.toLocaleString('ru-RU')} ${adProduct.currency}`
          : `Загляните в магазин «${adTitle}» — продвигаемое предложение!`,
        url: adProduct ? `/p/${adProduct.sku}` : adStore ? `/store/${adStore.slug}` : '/catalog',
        throttleKey: `promo-ad-${booking.storeId}`,
        cooldownMs: 60 * 60_000,
        excludeUserId: adStore?.ownerUserId,
      });
    }
    res.json({ booking });
  }
);

app.patch(
  '/api/admin/plans/:id',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'FINANCE']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      priceUsdMonthly: z.number().min(0).max(50_000).optional(),
      maxActiveProducts: z.number().int().min(1).max(100_000).optional(),
      trialDays: z.number().int().min(0).max(90).optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid plan update' });
      return;
    }
    const plan = db.data.plans.find((p) => p.id === req.params.id);
    if (!plan) {
      res.status(404).json({ error: 'Plan not found' });
      return;
    }
    if (parsed.data.priceUsdMonthly !== undefined) plan.priceUsdMonthly = parsed.data.priceUsdMonthly;
    if (parsed.data.maxActiveProducts !== undefined) plan.maxActiveProducts = parsed.data.maxActiveProducts;
    if (parsed.data.trialDays !== undefined) plan.trialDays = parsed.data.trialDays;
    if (parsed.data.isActive !== undefined) plan.isActive = parsed.data.isActive;
    db.logAudit(req.user!, 'PLAN_UPDATED', 'PLAN', plan.id, `Updated plan ${plan.code}: $${plan.priceUsdMonthly}/mo, ${plan.maxActiveProducts} SKUs`);
    res.json({ plan });
  }
);

app.patch(
  '/api/admin/ad-formats/:id',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'FINANCE']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      priceUsdPerDay: z.number().min(0).max(10_000).optional(),
      maxSlots: z.number().int().min(1).max(50).optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid ad format update' });
      return;
    }
    const fmt = db.data.adFormats.find((f) => f.id === req.params.id);
    if (!fmt) {
      res.status(404).json({ error: 'Ad format not found' });
      return;
    }
    if (parsed.data.priceUsdPerDay !== undefined) fmt.priceUsdPerDay = parsed.data.priceUsdPerDay;
    if (parsed.data.maxSlots !== undefined) fmt.maxSlots = parsed.data.maxSlots;
    if (parsed.data.isActive !== undefined) fmt.isActive = parsed.data.isActive;
    db.logAudit(req.user!, 'AD_FORMAT_UPDATED', 'AD_FORMAT', fmt.id, `Updated ${fmt.id}: $${fmt.priceUsdPerDay}/day, ${fmt.maxSlots} slots`);
    res.json({ format: fmt });
  }
);

app.patch(
  '/api/admin/reports/:id',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'SUPPORT']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED']),
      resolutionNote: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid report update' });
      return;
    }
    const report = db.data.reports.find((r) => r.id === req.params.id);
    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    report.status = parsed.data.status;
    report.resolutionNote = parsed.data.resolutionNote;
    report.updatedAt = new Date().toISOString();
    db.logAudit(req.user!, `REPORT_${parsed.data.status}`, 'REPORT', report.id, `Report marked ${parsed.data.status}`);
    res.json({ report });
  }
);

app.patch(
  '/api/admin/settings',
  authRequired,
  requireRoles(['SUPER_ADMIN', 'ADMIN']),
  (req: AuthedRequest, res) => {
    const schema = z.object({
      uzsPerTjs: z.number().positive().max(100_000).optional(),
      usdToTjs: z.number().positive().max(10_000).optional(),
      aiModerationEnabled: z.boolean().optional(),
      aiReceiptOcrEnabled: z.boolean().optional(),
      requireTelegramVerificationForSellers: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings' });
      return;
    }
    if (parsed.data.uzsPerTjs !== undefined) {
      db.data.settings.uzsPerTjs = parsed.data.uzsPerTjs;
      db.data.settings.exchangeRateUpdatedAt = new Date().toISOString();
      db.data.settings.exchangeRateSource = 'ADMIN_MANUAL';
    }
    if (parsed.data.usdToTjs !== undefined) {
      db.data.settings.usdToTjs = parsed.data.usdToTjs;
      db.data.settings.exchangeRateUpdatedAt = new Date().toISOString();
      db.data.settings.exchangeRateSource = 'ADMIN_MANUAL';
    }
    if (parsed.data.aiModerationEnabled !== undefined) {
      db.data.settings.aiModerationEnabled = parsed.data.aiModerationEnabled;
    }
    if (parsed.data.aiReceiptOcrEnabled !== undefined) {
      db.data.settings.aiReceiptOcrEnabled = parsed.data.aiReceiptOcrEnabled;
    }
    if (parsed.data.requireTelegramVerificationForSellers !== undefined) {
      db.data.settings.requireTelegramVerificationForSellers =
        parsed.data.requireTelegramVerificationForSellers;
    }
    db.logAudit(req.user!, 'SETTINGS_UPDATED', 'SYSTEM', 'settings', 'Updated system settings');
    res.json({ settings: db.data.settings });
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Real-Time In-App Notifications & Background Web Push Endpoints
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/push/public-key', (_req, res) => {
  const publicKey = getVapidPublicKey();
  res.json({ enabled: Boolean(publicKey), publicKey });
});

app.post('/api/push/subscribe', authRequired, rateLimit(20, 60_000, 'push-sub'), (req: AuthedRequest, res) => {
  const schema = z.object({
    endpoint: z.string().url().max(2000),
    keys: z.object({
      p256dh: z.string().min(10).max(500),
      auth: z.string().min(5).max(200),
    }),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid push subscription' });
    return;
  }
  const now = new Date().toISOString();
  const userId = req.user!.id;
  const existing = db.data.pushSubscriptions.find(
    (s) => s.endpoint === parsed.data.endpoint
  );
  if (existing) {
    existing.userId = userId;
    existing.keys = parsed.data.keys;
    existing.userAgent = String(req.headers['user-agent'] || '').slice(0, 180);
    existing.updatedAt = now;
  } else {
    db.data.pushSubscriptions.unshift({
      id: createId('psh'),
      userId,
      endpoint: parsed.data.endpoint,
      keys: parsed.data.keys,
      userAgent: String(req.headers['user-agent'] || '').slice(0, 180),
      createdAt: now,
      updatedAt: now,
    });
    // Keep at most 6 active devices per user
    let userSubs = 0;
    db.data.pushSubscriptions = db.data.pushSubscriptions.filter((s) => {
      if (s.userId !== userId) return true;
      userSubs += 1;
      return userSubs <= 6;
    });
  }
  db.save();
  res.json({ ok: true });
});

app.post('/api/push/unsubscribe', authRequired, (req: AuthedRequest, res) => {
  const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint : '';
  if (endpoint) {
    db.data.pushSubscriptions = db.data.pushSubscriptions.filter(
      (s) => !(s.userId === req.user!.id && s.endpoint === endpoint)
    );
    db.save();
  }
  res.json({ ok: true });
});

app.post('/api/push/test', authRequired, rateLimit(5, 60_000, 'push-test'), async (req: AuthedRequest, res) => {
  const notification = dispatchUserNotification({
    userId: req.user!.id,
    type: 'SYSTEM',
    title: 'BAZARX уведомления активны',
    body: 'Вы будете мгновенно узнавать о подтверждении магазина, оплат и новых сообщениях.',
    url: '/seller',
  });
  res.json({ ok: true, notification });
});

app.get('/api/notifications', authRequired, (req: AuthedRequest, res) => {
  const items = db.data.notifications.filter((n) => n.userId === req.user!.id).slice(0, 40);
  const unreadCount = items.filter((n) => !n.read).length;
  res.json({ items, unreadCount });
});

app.post('/api/notifications/read-all', authRequired, (req: AuthedRequest, res) => {
  let changed = false;
  for (const n of db.data.notifications) {
    if (n.userId === req.user!.id && !n.read) {
      n.read = true;
      changed = true;
    }
  }
  if (changed) db.save();
  res.json({ ok: true });
});

app.post('/api/notifications/:id/read', authRequired, (req: AuthedRequest, res) => {
  const item = db.data.notifications.find(
    (n) => n.id === req.params.id && n.userId === req.user!.id
  );
  if (item && !item.read) {
    item.read = true;
    db.save();
  }
  res.json({ ok: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// Boot HTTP + WebSocket + Frankfurter Rate Sync + Vite (dev) / Dist (prod)
// ─────────────────────────────────────────────────────────────────────────────
async function startServer() {
  // Hydrate persistent state from Firebase Firestore (doroshop-cfb16) when configured
  await db.init();
  await initWebPush();
  const fbStatus = getFirebasePersistenceStatus();
  console.log(
    `BAZARX Persistence: ${fbStatus.persistence} | Storage: ${fbStatus.storage}${fbStatus.projectId ? ` (${fbStatus.projectId})` : ''}`
  );
  if (fbStatus.error) {
    console.warn(`Firebase init warning: ${fbStatus.error}`);
  }

  // Initial non-blocking live exchange rate sync from Frankfurter v2
  syncLiveRates()
    .then((r) =>
      console.log(`Rates synced from Frankfurter v2: 1 USD = ${r.usdToUzs} UZS / ${r.usdToTjs} TJS`)
    )
    .catch((err) => console.warn('Initial Frankfurter v2 sync skipped:', err instanceof Error ? err.message : err));

  // Refresh every 6 hours
  setInterval(() => {
    syncLiveRates().catch(() => {});
  }, 6 * 3_600_000).unref();

  // Resolve Telegram bot username; in production auto-register HTTPS webhook if configured, otherwise poll
  if (process.env.TELEGRAM_BOT_TOKEN?.trim()) {
    resolveBotIdentity()
      .then(async (me) => {
        if (me.ok) {
          console.log(`Telegram bot ready: @${me.username || 'unknown'}`);
        } else {
          console.warn('Telegram getMe failed:', me.error);
        }
        const autoWebhook =
          process.env.TELEGRAM_WEBHOOK_AUTO === 'true' ||
          (process.env.NODE_ENV === 'production' && process.env.TELEGRAM_WEBHOOK_AUTO !== 'false');
        const publicBase = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '')
          .trim()
          .replace(/\/+$/, '');
        const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
        if (autoWebhook && publicBase.startsWith('https://') && secret.length >= 12) {
          const whRes = await registerTelegramWebhook(publicBase);
          if (whRes.ok) {
            console.log(`Telegram webhook auto-registered: ${whRes.webhookUrl}`);
            return;
          }
          console.warn('Telegram webhook auto-register failed, falling back to polling:', whRes.description);
        }
        return startTelegramPolling(handleTelegramUpdate);
      })
      .catch((err) => console.warn('Telegram startup skipped:', err instanceof Error ? err.message : err));
  }

  const server = http.createServer(app);
  wsHub = attachChatWebSocket(server, {
    allowedOrigins,
    onChatMessage: ({ recipientId, senderName, preview, conversationId, recipientOnline }) => {
      dispatchUserNotification({
        userId: recipientId,
        type: 'CHAT_MESSAGE',
        title: `Новое сообщение от ${senderName}`,
        body: preview,
        url: `/chat?c=${encodeURIComponent(conversationId)}`,
        skipTelegram: recipientOnline,
        telegramText: `💬 Новое сообщение от ${senderName} на BAZARX:\n«${preview}»`,
      });
    },
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          maxAge: '7d',
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const gracefulShutdown = async () => {
    try {
      await db.flushFirestoreSync();
    } finally {
      process.exit(0);
    }
  };
  process.once('SIGTERM', () => {
    void gracefulShutdown();
  });
  process.once('SIGINT', () => {
    void gracefulShutdown();
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BAZARX server running on http://localhost:${PORT} (ws://localhost:${PORT}/ws/chat)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BAZARX server:', err);
  process.exit(1);
});
