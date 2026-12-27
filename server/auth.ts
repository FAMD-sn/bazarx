import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { PublicUser, User, UserRole } from './types.ts';

const ADMIN_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN',
  'MODERATOR',
  'FINANCE',
  'SUPPORT',
  'ANALYST',
];

// Generate an unpredictable in-memory fallback if SESSION_SECRET is unset (never use a hardcoded literal)
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  return fromEnv && fromEnv.length >= 16 ? fromEnv : EPHEMERAL_SESSION_SECRET;
}

export function isSessionSecretFromEnv(): boolean {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  return Boolean(fromEnv && fromEnv.length >= 16);
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const computed = crypto.scryptSync(password, storedSalt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

export function sha256Hex(value: string | Buffer): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function hmacHex(payload: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function computePaymentOrderSeal(order: {
  id: string;
  orderCode: string;
  userId: string;
  storeId: string;
  purpose: string;
  referenceId: string;
  amountUsd: number;
  exactAmountTjs: number;
  createdAt: string;
}): string {
  return hmacHex(
    [
      'PAY',
      order.id,
      order.orderCode,
      order.userId,
      order.storeId,
      order.purpose,
      order.referenceId,
      order.amountUsd.toFixed(2),
      order.exactAmountTjs.toFixed(2),
      order.createdAt,
    ].join('|')
  );
}

export function verifyPaymentOrderSeal(order: {
  id: string;
  orderCode: string;
  userId: string;
  storeId: string;
  purpose: string;
  referenceId: string;
  amountUsd: number;
  exactAmountTjs: number;
  createdAt: string;
  integrityHash?: string;
}): boolean {
  if (!order.integrityHash) return true; // Legacy pre-seal record
  const expected = computePaymentOrderSeal(order);
  return timingSafeStringEqual(expected, order.integrityHash);
}

export function computeOrderInquirySeal(inquiry: {
  id: string;
  orderCode: string;
  productId: string;
  storeId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  createdAt: string;
}): string {
  return hmacHex(
    [
      'ORD',
      inquiry.id,
      inquiry.orderCode,
      inquiry.productId,
      inquiry.storeId,
      String(inquiry.quantity),
      inquiry.unitPrice.toFixed(2),
      inquiry.totalPrice.toFixed(2),
      inquiry.currency,
      inquiry.createdAt,
    ].join('|')
  );
}

export function verifyOrderInquirySeal(inquiry: {
  id: string;
  orderCode: string;
  productId: string;
  storeId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  createdAt: string;
  integrityHash?: string;
}): boolean {
  if (!inquiry.integrityHash) return true;
  const expected = computeOrderInquirySeal(inquiry);
  return timingSafeStringEqual(expected, inquiry.integrityHash);
}

export function createSessionToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(rawToken).digest('hex');
}

export function sanitizeUser(user: User): PublicUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...pub } = user;
  return pub;
}

export function isAdminRole(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function parseAndValidateCentralAsiaPhone(raw: string): {
  valid: boolean;
  normalized: string;
  country?: 'TJ' | 'UZ';
  error?: string;
} {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('992') && digits.length === 12) {
    return { valid: true, normalized: `+${digits}`, country: 'TJ' };
  }
  if (digits.startsWith('998') && digits.length === 12) {
    return { valid: true, normalized: `+${digits}`, country: 'UZ' };
  }
  return {
    valid: false,
    normalized: digits ? `+${digits}` : '',
    error:
      'Only Tajikistan (+992XXXXXXXXX) and Uzbekistan (+998XXXXXXXXX) Telegram phone numbers are accepted.',
  };
}

export interface AuthedRequest extends Request {
  user?: User;
  rawToken?: string;
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 16 ? token : null;
}

export function requireAuth(
  getUserByToken: (token: string) => User | undefined
) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = getUserByToken(token);
    if (!user) {
      res.status(401).json({ error: 'Invalid or expired session' });
      return;
    }
    req.user = user;
    req.rawToken = token;
    next();
  };
}

export function attachOptionalAuth(
  getUserByToken: (token: string) => User | undefined
) {
  return (req: AuthedRequest, _res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    if (token) {
      req.user = getUserByToken(token);
      req.rawToken = token;
    }
    next();
  };
}

export function requireRoles(allowed: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowed.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

const rateBuckets = new Map<string, { hits: number[]; windowMs: number }>();
const MAX_RATE_KEYS = 20_000;

const ratePruneTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    const alive = bucket.hits.filter((ts) => now - ts < bucket.windowMs);
    if (alive.length === 0) {
      rateBuckets.delete(key);
    } else if (alive.length !== bucket.hits.length) {
      bucket.hits = alive;
    }
  }
}, 60_000);
ratePruneTimer.unref?.();

function consumeRateSlot(key: string, maxRequests: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  const recent = existing ? existing.hits.filter((ts) => now - ts < windowMs) : [];
  if (recent.length >= maxRequests) {
    const oldest = recent[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(key, { hits: recent, windowMs });
    return { allowed: false, retryAfterSec };
  }
  if (!existing && rateBuckets.size >= MAX_RATE_KEYS) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey !== undefined) rateBuckets.delete(firstKey);
  }
  recent.push(now);
  rateBuckets.set(key, { hits: recent, windowMs });
  return { allowed: true, retryAfterSec: 0 };
}

export function rateLimit(maxRequests: number, windowMs: number, keyPrefix: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const result = consumeRateSlot(`${keyPrefix}:${ip}`, maxRequests, windowMs);
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({ error: 'Too many requests. Please slow down.' });
      return;
    }
    next();
  };
}

export function checkChatRateLimit(userId: string): boolean {
  return consumeRateSlot(`ws-chat:${userId}`, 12, 10_000).allowed;
}

export function generateSkuPrefix(email: string): string {
  const local = email.split('@')[0] || 'store';
  const cleaned = local.toLowerCase().replace(/[^a-z0-9]/g, '');
  return cleaned.slice(0, 12) || 'store';
}
