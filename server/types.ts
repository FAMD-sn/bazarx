export type Locale = 'ru' | 'tg' | 'uz-Latn' | 'uz-Cyrl' | 'en';
export type CountryCode = 'UZ' | 'TJ';
export type CurrencyCode = 'UZS' | 'TJS';

export type UserRole =
  | 'BUYER'
  | 'SELLER'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MODERATOR'
  | 'FINANCE'
  | 'SUPPORT'
  | 'ANALYST';

export type VerificationStatus =
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'SUSPENDED';

export type ModerationStatus =
  | 'DRAFT'
  | 'PENDING_AI_REVIEW'
  | 'PENDING_MANUAL_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type AdFormatId =
  | 'VIP_PRODUCT'
  | 'FEATURED_STORE'
  | 'TOP_SEARCH'
  | 'CATEGORY_BANNER'
  | 'HOMEPAGE_PROMOTION'
  | 'REGIONAL_PROMOTION'
  | 'FLASH_SPOTLIGHT'
  | 'SPONSORED_COLLECTION';

export type PaymentOrderStatus =
  | 'AWAITING_TRANSFER'
  | 'AWAITING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'CANCELLED';

export type LocalizedText = Record<Locale, string>;

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  role: UserRole;
  preferredLocale: Locale;
  preferredCountry: CountryCode;
  preferredCity: string;
  preferredCurrency: CurrencyCode;
  phone?: string;
  telegramVerified: boolean;
  telegramUserId?: string;
  telegramUsername?: string;
  telegramPhone?: string;
  telegramCountry?: CountryCode;
  telegramVerifiedAt?: string;
  blockedUserIds: string[];
  favoriteProductIds: string[];
  favoriteStoreIds: string[];
  savedForContactIds: string[];
  recentlyViewedIds: string[];
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash' | 'passwordSalt'>;

export interface TelegramVerificationSession {
  id: string;
  userId: string;
  phone: string;
  country: CountryCode;
  username?: string;
  startNonce: string;
  otpHash: string;
  telegramUserId?: string;
  contactConfirmed: boolean;
  attempts: number;
  maxAttempts: number;
  status: 'PENDING_BOT' | 'OTP_SENT' | 'VERIFIED' | 'EXPIRED' | 'LOCKED' | 'REVOKED';
  expiresAt: string;
  createdAt: string;
  verifiedAt?: string;
}

export interface ReceiptOcrAnalysis {
  extractedAmount?: number;
  extractedCurrency?: string;
  extractedDate?: string;
  extractedTxId?: string;
  extractedRecipientLast4?: string;
  bankName?: string;
  manipulationHints: string[];
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
  analyzedAt: string;
}

export interface ManualPaymentOrder {
  id: string;
  orderCode: string; // e.g. BX-7F3K9M
  purpose: 'SUBSCRIPTION' | 'AD_BOOKING';
  userId: string;
  businessId: string;
  storeId: string;
  referenceId: string; // planId or adBookingId
  description: string;
  amountUsd: number;
  baseTjs: number;
  uniqueTiyin: number; // 1..99
  exactAmountTjs: number; // e.g. 162.47
  exchangeRateUsed: number;
  cardMask: string;
  status: PaymentOrderStatus;
  receiptImageDataUrl?: string;
  receiptStoragePath?: string;
  receiptSentToTelegram?: boolean;
  receiptSha256?: string;
  receiptSubmittedAt?: string;
  receiptSource?: 'WEB' | 'TELEGRAM_BOT';
  telegramMessageId?: number;
  claimedTxId?: string;
  ocrAnalysis?: ReceiptOcrAnalysis;
  fraudScore: number; // 0-100
  fraudFlags: string[];
  integrityHash?: string;
  reviewedBy?: string;
  reviewedByChannel?: 'ADMIN_PANEL' | 'TELEGRAM_BOT';
  reviewNote?: string;
  reviewedAt?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationDocument {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  dataPreview?: string;
}

export type BusinessAccountType = 'COMPANY' | 'INDIVIDUAL';

export interface BusinessAccount {
  id: string;
  ownerUserId: string;
  accountType?: BusinessAccountType;
  companyForm?: string;
  legalName: string;
  registrationNumber: string;
  country: CountryCode;
  city: string;
  contactPhone: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  documents: VerificationDocument[];
  acceptedTermsAt?: string;
  trialUsed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  businessId: string;
  ownerUserId: string;
  slug: string;
  name: string;
  description: LocalizedText;
  country: CountryCode;
  region: string;
  city: string;
  address: string;
  workingHours: string;
  contacts: {
    phone: string;
    whatsapp?: string;
    telegram?: string;
    instagram?: string;
    tiktok?: string;
    website?: string;
  };
  verificationStatus: VerificationStatus;
  deliveryCities?: string[];
  deliveryNote?: string;
  skuPrefix: string;
  nextSkuNumber: number;
  isFeatured: boolean;
  isDemoSeed: boolean;
  viewsCount: number;
  contactsClickedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  iconKey: string;
  parentId: string | null;
  sortOrder: number;
}

export interface ProductTranslationFields {
  title: string;
  description: string;
  specs: Array<{ key: string; value: string }>;
  manualOverride?: boolean;
  updatedAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  ownerUserId: string;
  slug: string;
  sku: string;
  categoryId: string;
  subcategoryId?: string;
  subsubcategoryId?: string;
  brand: string;
  model: string;
  condition: 'NEW' | 'OPEN_BOX' | 'REFURBISHED';
  availability: 'IN_STOCK' | 'LIMITED' | 'PREORDER' | 'OUT_OF_STOCK';
  price: number;
  currency: CurrencyCode;
  country: CountryCode;
  region: string;
  city: string;
  images: string[];
  originalLocale: Locale;
  translations: Record<Locale, ProductTranslationFields>;
  moderationStatus: ModerationStatus;
  aiModerationNote?: string;
  manualModerationNote?: string;
  isActive: boolean;
  isDemoSeed: boolean;
  viewsCount: number;
  contactClicks: number;
  favoriteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: 'STARTER' | 'GROWTH' | 'PRO' | 'BUSINESS' | 'ENTERPRISE';
  name: LocalizedText;
  priceUsdMonthly: number;
  maxActiveProducts: number;
  trialDays: number;
  features: LocalizedText[];
  isActive: boolean;
}

export interface StoreSubscription {
  id: string;
  businessId: string;
  storeId: string;
  planId: string;
  status: 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'PENDING_PAYMENT';
  startedAt: string;
  expiresAt: string;
  paymentId?: string;
}

export interface AdFormatConfig {
  id: AdFormatId;
  name: LocalizedText;
  description: LocalizedText;
  priceUsdPerDay: number;
  maxSlots: number;
  minDays: number;
  maxDays: number;
  isActive: boolean;
}

export interface AdBooking {
  id: string;
  formatId: AdFormatId;
  storeId: string;
  productId?: string;
  categoryId?: string;
  country: CountryCode | 'ALL';
  startDate: string;
  endDate: string;
  totalPriceUsd: number;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  moderationNote?: string;
  label: string;
  paymentOrderId?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  buyerId: string;
  sellerId: string;
  storeId: string;
  productId?: string;
  lastMessageAt: string;
  lastMessagePreview: string;
  buyerUnread: number;
  sellerUnread: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  clientTempId?: string;
  text: string;
  imageDataUrl?: string;
  deliveredToBuyer?: boolean;
  deliveredToSeller?: boolean;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  targetType: 'PRODUCT' | 'STORE' | 'USER' | 'MESSAGE';
  targetId: string;
  reason: string;
  details: string;
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface FinancialLedgerEntry {
  id: string;
  type: 'SUBSCRIPTION' | 'AD_BOOKING' | 'REFUND' | 'ADJUSTMENT';
  businessId: string;
  storeId: string;
  amountUsd: number;
  amountTjs?: number;
  currency: 'USD';
  status: 'PENDING_EXTERNAL_PAYMENT' | 'PENDING_MANUAL_REVIEW' | 'SANDBOX_RECORDED' | 'PAID' | 'REJECTED' | 'REFUNDED';
  provider: string;
  referenceId: string;
  description: string;
  createdAt: string;
}

export interface RegionInfo {
  country: CountryCode;
  currency: CurrencyCode;
  name: LocalizedText;
  cities: Array<{
    slug: string;
    region: string;
    name: LocalizedText;
  }>;
}

export interface SystemSettings {
  platformCommissionPercent: 0;
  uzsPerTjs: number;
  usdToUzs: number;
  usdToTjs: number;
  exchangeRateDate?: string;
  exchangeRateUpdatedAt: string;
  exchangeRateSource: string;
  aiModerationEnabled: boolean;
  aiReceiptOcrEnabled: boolean;
  requireTelegramVerificationForSellers: boolean;
  defaultLocale: Locale;
}

export interface OrderInquiry {
  id: string;
  orderCode: string;
  productId: string;
  productSku: string;
  productTitle: string;
  storeId: string;
  storeName: string;
  buyerUserId?: string;
  buyerName?: string;
  buyerCity?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: CurrencyCode;
  channel: 'CHAT' | 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM' | 'TIKTOK' | 'PHONE' | 'COPY';
  comment?: string;
  messageText: string;
  status: 'NEW' | 'CONTACTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  integrityHash?: string;
  createdAt: string;
}

export type NotificationType =
  | 'BUSINESS_VERIFIED'
  | 'BUSINESS_REJECTED'
  | 'BUSINESS_SUSPENDED'
  | 'PAYMENT_APPROVED'
  | 'PAYMENT_REJECTED'
  | 'PRODUCT_APPROVED'
  | 'PRODUCT_REJECTED'
  | 'PRODUCT_SUSPENDED'
  | 'CHAT_MESSAGE'
  | 'NEW_PRODUCT'
  | 'PROMO_AD'
  | 'SYSTEM';

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  url: string;
  read: boolean;
  createdAt: string;
}

export interface PushSubscriptionRecord {
  id: string;
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReadQuota {
  id: string;
  day: string; // UTC YYYY-MM-DD
  key: string; // hashed device / IP / user key
  count: number;
  updatedAt: string;
}

export interface RefreshSession {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
  userAgentHash?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  isVerifiedBuyer: boolean;
  rating: number;
  comment: string;
  ipHash: string;
  createdAt: string;
}

export interface StoreReview {
  id: string;
  storeId: string;
  userId?: string;
  authorName: string;
  isVerifiedBuyer: boolean;
  rating: number;
  comment: string;
  ipHash: string;
  createdAt: string;
}

export interface ReviewRateEvent {
  id: string;
  ipHash: string;
  createdAt: number;
}

export interface DatabaseSchema {
  users: User[];
  businesses: BusinessAccount[];
  stores: Store[];
  categories: Category[];
  products: Product[];
  plans: SubscriptionPlan[];
  subscriptions: StoreSubscription[];
  adFormats: AdFormatConfig[];
  adBookings: AdBooking[];
  paymentOrders: ManualPaymentOrder[];
  orderInquiries: OrderInquiry[];
  telegramVerifications: TelegramVerificationSession[];
  conversations: Conversation[];
  messages: ChatMessage[];
  reports: ReportItem[];
  auditLogs: AuditLog[];
  financialLedger: FinancialLedgerEntry[];
  notifications: NotificationItem[];
  pushSubscriptions: PushSubscriptionRecord[];
  dailyReadQuotas: DailyReadQuota[];
  reviews?: ProductReview[];
  storeReviews?: StoreReview[];
  reviewRateEvents?: ReviewRateEvent[];
  refreshSessions?: RefreshSession[];
  regions: RegionInfo[];
  settings: SystemSettings;
  sessions: Array<{ tokenHash: string; userId: string; expiresAt: string }>;
}
