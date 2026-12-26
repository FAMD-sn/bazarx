export type Locale = 'ru' | 'tg' | 'uz-Latn' | 'uz-Cyrl' | 'en';
export type CountryCode = 'UZ' | 'TJ';
export type CurrencyCode = 'UZS' | 'TJS';

export interface LocalizedText {
  ru: string;
  tg: string;
  'uz-Latn': string;
  'uz-Cyrl': string;
  en: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role:
    | 'BUYER'
    | 'SELLER'
    | 'SUPER_ADMIN'
    | 'ADMIN'
    | 'MODERATOR'
    | 'FINANCE'
    | 'SUPPORT'
    | 'ANALYST';
  preferredLocale: Locale;
  preferredCountry: CountryCode;
  preferredCity: string;
  preferredCurrency: CurrencyCode;
  phone?: string;
  blockedUserIds: string[];
  favoriteProductIds: string[];
  favoriteStoreIds: string[];
  savedForContactIds: string[];
  recentlyViewedIds: string[];
  telegramVerified: boolean;
  telegramPhone?: string;
  telegramUsername?: string;
  telegramCountry?: CountryCode;
  telegramVerifiedAt?: string;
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

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  iconKey: string;
  parentId: string | null;
  sortOrder: number;
}

export interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  description?: LocalizedText;
  country: CountryCode;
  region?: string;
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
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  deliveryCities?: string[];
  deliveryNote?: string;
  skuPrefix?: string;
  isFeatured?: boolean;
  isDemoSeed?: boolean;
  productCount?: number;
  avgRating?: number;
  reviewCount?: number;
  viewsCount?: number;
  contactsClickedCount?: number;
}

export interface ProductTranslationFields {
  title: string;
  description: string;
  specs: Array<{ key: string; value: string }>;
  manualOverride?: boolean;
  updatedAt: string;
}

export interface ProductItem {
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
  moderationStatus:
    | 'DRAFT'
    | 'PENDING_AI_REVIEW'
    | 'PENDING_MANUAL_REVIEW'
    | 'APPROVED'
    | 'REJECTED'
    | 'SUSPENDED';
  aiModerationNote?: string;
  manualModerationNote?: string;
  isActive: boolean;
  isDemoSeed: boolean;
  isPromoted?: boolean;
  adLabel?: string | null;
  store?: StoreSummary | null;
  categorySlug?: string;
  categoryName?: LocalizedText | null;
  subcategorySlug?: string;
  subcategoryName?: LocalizedText | null;
  subsubcategorySlug?: string;
  subsubcategoryName?: LocalizedText | null;
  avgRating?: number;
  reviewCount?: number;
  viewsCount: number;
  contactClicks: number;
  favoriteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewItem {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  isVerifiedBuyer: boolean;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface StoreReviewItem {
  id: string;
  storeId: string;
  userId?: string;
  authorName: string;
  isVerifiedBuyer: boolean;
  rating: number;
  comment: string;
  createdAt: string;
  source: 'store' | 'product';
  productSlug?: string;
  productTitle?: LocalizedText;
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

export interface AdFormatConfig {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  priceUsdPerDay: number;
  maxSlots: number;
  minDays: number;
  maxDays: number;
  isActive: boolean;
}

export interface SystemSettings {
  platformCommissionPercent: number;
  uzsPerTjs: number;
  usdToUzs: number;
  usdToTjs: number;
  exchangeRateUpdatedAt: string;
  exchangeRateDate?: string;
  exchangeRateSource: string;
  aiModerationEnabled: boolean;
  aiReceiptOcrEnabled?: boolean;
  requireTelegramVerificationForSellers?: boolean;
  defaultLocale: Locale;
}

export interface ReceiptOcrAnalysis {
  extractedAmount?: number | null;
  extractedCurrency?: string | null;
  extractedTxId?: string | null;
  extractedDate?: string | null;
  recipientCardLast4?: string | null;
  looksLikeReceipt: boolean;
  confidence: number;
  manipulationHints: string[];
  summary: string;
  analyzedAt: string;
}

export type PaymentOrderStatus =
  | 'AWAITING_TRANSFER'
  | 'AWAITING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED';

export interface ManualPaymentOrder {
  id: string;
  orderCode: string;
  purpose: 'SUBSCRIPTION' | 'AD_BOOKING';
  userId: string;
  businessId: string;
  storeId: string;
  referenceId: string;
  description: string;
  amountUsd: number;
  baseTjs: number;
  uniqueTiyin: number;
  exactAmountTjs: number;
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
  fraudScore: number;
  fraudFlags: string[];
  reviewedBy?: string;
  reviewedByChannel?: 'ADMIN_PANEL' | 'TELEGRAM_BOT';
  reviewNote?: string;
  reviewedAt?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TelegramIntegrationStatus {
  botConfigured: boolean;
  botUsername: string | null;
  webhookSecretConfigured: boolean;
  moderatorCount: number;
  alifCardConfigured: boolean;
  alifCardMask: string | null;
  alifCardHolder: string | null;
  pollingActive?: boolean;
  webhookActive?: boolean;
  mode?: 'webhook' | 'polling' | 'unconfigured' | 'idle';
}

export interface AppMeta {
  platformName: string;
  commissionPercent: number;
  regions: RegionInfo[];
  categories: Category[];
  plans: SubscriptionPlan[];
  adFormats: AdFormatConfig[];
  settings: SystemSettings;
  integrations: {
    geminiConfigured: boolean;
    sessionSecretFromEnv?: boolean;
    adminEnvConfigured?: boolean;
    telegram?: TelegramIntegrationStatus;
    payments: {
      mode: string;
      configuredProvider: string | null;
      webhookSecretPresent: boolean;
      cardMask?: string | null;
      message: string;
    };
    websocketChatReady: boolean;
  };
  needsAdminSetup: boolean;
  appVersion?: {
    minVersionCode: number;
    latestVersionCode: number;
    latestVersionName: string;
    updateUrl: string;
  };
}

export interface OrderInquiryItem {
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
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type:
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
  title: string;
  body: string;
  url: string;
  read: boolean;
  createdAt: string;
}
