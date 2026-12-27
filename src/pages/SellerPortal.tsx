import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Globe2,
  ImagePlus,
  Loader2,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  UserCheck,
} from '../components/BazarIcons';
import { Link } from 'react-router-dom';
import { DeliveryCitiesPicker, getCityLabel, SearchableCitySelect } from '../components/CityPicker';
import { ContactChannels } from '../components/ContactChannels';
import { EditProductModal } from '../components/EditProductModal';
import { BrandModelPickerFields, GuidedSpecsEditor } from '../components/GuidedSpecsEditor';
import { TelegramPlaneIcon } from '../components/MarketplaceIcons';
import { Pagination } from '../components/Pagination';
import { useApp } from '../lib/appContext';
import { buildSpecsFromGuidedAttrs, getDynamicFiltersForCategory } from '../lib/categoryFilters';
import { formatDate, formatMoney, LOCALE_OPTIONS, pickLocalized, t } from '../lib/i18n';
import { compressImageToDataUrl } from '../lib/media';
import { ordStatusLabel, ordT } from '../lib/orderI18n';
import { getProductPath } from '../lib/slug';
import type {
  CountryCode,
  Locale,
  ManualPaymentOrder,
  OrderInquiryItem,
  ProductItem,
  StoreSummary,
} from '../lib/types';
import { exportCatalogCsv, exportCatalogExcel, exportCatalogJson } from '../lib/exportCatalog';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { clampText, readDraft, useDraftSaver } from '../lib/usePersistentDraft';
import { uxStatusLabel, uxT } from '../lib/uxI18n';

const ONBOARDING_DRAFT_KEY = 'bazarx_draft_onboarding_v1';
const PRODUCT_DRAFT_KEY = 'bazarx_draft_product_v1';
const SELLER_PAGE_SIZE = 10;

interface CardInfo {
  configured: boolean;
  cardNumberFormatted: string | null;
  cardMask: string;
  holderName: string;
}

interface TelegramVerifyStatus {
  telegramVerified: boolean;
  telegramPhone: string | null;
  telegramUsername: string | null;
  telegramCountry: CountryCode | null;
  botConfigured: boolean;
  botUsername: string | null;
  botMode?: 'webhook' | 'polling' | 'unconfigured' | 'idle';
  pollingActive?: boolean;
  webhookActive?: boolean;
  latestSession: {
    id: string;
    phone: string;
    country: CountryCode;
    username?: string;
    status: string;
    contactConfirmed: boolean;
    expiresAt: string;
    deepLink: string | null;
  } | null;
}

interface SellerOverview {
  business: {
    id: string;
    accountType?: 'COMPANY' | 'INDIVIDUAL';
    companyForm?: string;
    legalName: string;
    registrationNumber: string;
    verificationStatus: string;
    verificationNote?: string;
    country: CountryCode;
    city: string;
    trialUsed: boolean;
  } | null;
  store: StoreSummary | null;
  quota: {
    plan?: { code: string; priceUsdMonthly: number; maxActiveProducts: number };
    subscription?: { status: string; expiresAt: string };
    activeCount: number;
    maxActive: number;
    canPublishMore: boolean;
  } | null;
  products: ProductItem[];
  adBookings: Array<{
    id: string;
    formatId: string;
    startDate: string;
    endDate: string;
    totalPriceUsd: number;
    status: string;
    country: string;
  }>;
  ledger: Array<{
    id: string;
    type: string;
    amountUsd: number;
    status: string;
    description: string;
    createdAt: string;
  }>;
}

type SellerTab = 'products' | 'orders' | 'create' | 'contacts' | 'plans' | 'ads' | 'payments' | 'telegram' | 'backup';

export function SellerPortal() {
  const { user, meta, locale, apiFetch, refreshUser, toast } = useApp();
  const [overview, setOverview] = useState<SellerOverview | null>(null);
  const [tab, setTab] = useState<SellerTab>('products');
  const [loading, setLoading] = useState(false);

  // Telegram verification (+992 / +998 strictly)
  const [tgStatus, setTgStatus] = useState<TelegramVerifyStatus | null>(null);
  const [tgPhone, setTgPhone] = useState('');
  const [tgUsername, setTgUsername] = useState('');
  const [tgCode, setTgCode] = useState('');
  const [tgBusy, setTgBusy] = useState(false);

  // Alif Visa semi-automated payments & receipts
  const [paymentOrders, setPaymentOrders] = useState<ManualPaymentOrder[]>([]);
  const [cardInfo, setCardInfo] = useState<CardInfo | null>(null);
  const [payBotUsername, setPayBotUsername] = useState<string | null>(null);
  const [txIdDrafts, setTxIdDrafts] = useState<Record<string, string>>({});
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null);

  // Incoming buyer order inquiries
  const [orders, setOrders] = useState<OrderInquiryItem[]>([]);
  const [orderStatusBusyId, setOrderStatusBusyId] = useState<string | null>(null);
  const [productsPage, setProductsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  // Saved onboarding draft hydration (survives accidental refresh / battery death)
  const obDraft = useMemo(() => readDraft<Record<string, unknown>>(ONBOARDING_DRAFT_KEY), []);
  const prodDraft = useMemo(() => readDraft<Record<string, unknown>>(PRODUCT_DRAFT_KEY), []);

  // Onboarding form
  const [obAccountType, setObAccountType] = useState<'COMPANY' | 'INDIVIDUAL'>(
    obDraft?.accountType === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'COMPANY'
  );
  const [obCompanyForm, setObCompanyForm] = useState(
    typeof obDraft?.companyForm === 'string' ? obDraft.companyForm : 'IP'
  );
  const [obLegalName, setObLegalName] = useState(
    typeof obDraft?.legalName === 'string' ? obDraft.legalName.slice(0, 160) : ''
  );
  const [obRegNum, setObRegNum] = useState(
    typeof obDraft?.regNum === 'string' ? obDraft.regNum.slice(0, 60) : ''
  );
  const [obCountry, setObCountry] = useState<CountryCode>(
    obDraft?.country === 'UZ' ? 'UZ' : 'TJ'
  );
  const [obCity, setObCity] = useState(
    typeof obDraft?.city === 'string' && obDraft.city ? obDraft.city : 'dushanbe'
  );
  const [obDeliveryCities, setObDeliveryCities] = useState<string[]>(
    Array.isArray(obDraft?.deliveryCities) && obDraft.deliveryCities.length > 0
      ? (obDraft.deliveryCities as string[])
      : ['dushanbe']
  );
  const [obDeliveryNote, setObDeliveryNote] = useState(
    typeof obDraft?.deliveryNote === 'string' ? obDraft.deliveryNote.slice(0, 200) : ''
  );
  const [obPhone, setObPhone] = useState(
    typeof obDraft?.phone === 'string' ? obDraft.phone.slice(0, 32) : ''
  );
  const [obStoreName, setObStoreName] = useState(
    typeof obDraft?.storeName === 'string' ? obDraft.storeName.slice(0, 80) : ''
  );
  const [obDesc, setObDesc] = useState(
    typeof obDraft?.desc === 'string' ? obDraft.desc.slice(0, 800) : ''
  );
  const [obAddress, setObAddress] = useState(
    typeof obDraft?.address === 'string' ? obDraft.address.slice(0, 160) : ''
  );
  const [obDocName, setObDocName] = useState(
    typeof obDraft?.docName === 'string' ? obDraft.docName.slice(0, 120) : ''
  );
  const [obTelegram, setObTelegram] = useState(
    typeof obDraft?.telegram === 'string' ? obDraft.telegram.slice(0, 160) : ''
  );
  const [obWhatsapp, setObWhatsapp] = useState(
    typeof obDraft?.whatsapp === 'string' ? obDraft.whatsapp.slice(0, 160) : ''
  );
  const [obInstagram, setObInstagram] = useState(
    typeof obDraft?.instagram === 'string' ? obDraft.instagram.slice(0, 160) : ''
  );
  const [obTiktok, setObTiktok] = useState(
    typeof obDraft?.tiktok === 'string' ? obDraft.tiktok.slice(0, 160) : ''
  );
  const [obWebsite, setObWebsite] = useState(
    typeof obDraft?.website === 'string' ? obDraft.website.slice(0, 200) : ''
  );
  const [obAcceptedTerms, setObAcceptedTerms] = useState(false);
  const [obShowOptional, setObShowOptional] = useState(
    Boolean(obDraft?.desc || obDraft?.address || obDraft?.deliveryNote || obDraft?.telegram)
  );
  const [obDescWarning, setObDescWarning] = useState(false);
  const [obError, setObError] = useState<string | null>(null);
  const [obSubmitting, setObSubmitting] = useState(false);

  // Store contact channels & delivery editor
  const [cCountry, setCCountry] = useState<CountryCode>('TJ');
  const [cCity, setCCity] = useState('dushanbe');
  const [cDeliveryCities, setCDeliveryCities] = useState<string[]>([]);
  const [cDeliveryNote, setCDeliveryNote] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cTelegram, setCTelegram] = useState('');
  const [cWhatsapp, setCWhatsapp] = useState('');
  const [cInstagram, setCInstagram] = useState('');
  const [cTiktok, setCTiktok] = useState('');
  const [cWebsite, setCWebsite] = useState('');
  const [cAddress, setCAddress] = useState('');
  const [cHours, setCHours] = useState('');
  const [cSaving, setCSaving] = useState(false);

  // Create Product form (restores text draft automatically)
  const [pTitle, setPTitle] = useState(
    typeof prodDraft?.title === 'string' ? prodDraft.title.slice(0, 160) : ''
  );
  const [pDesc, setPDesc] = useState(
    typeof prodDraft?.desc === 'string' ? prodDraft.desc.slice(0, 3000) : ''
  );
  const [pBrand, setPBrand] = useState(
    typeof prodDraft?.brand === 'string' ? prodDraft.brand.slice(0, 80) : ''
  );
  const [pModel, setPModel] = useState(
    typeof prodDraft?.model === 'string' ? prodDraft.model.slice(0, 120) : ''
  );
  const [pPrice, setPPrice] = useState(
    typeof prodDraft?.price === 'string' ? prodDraft.price : ''
  );
  const [pCategoryId, setPCategoryId] = useState(
    typeof prodDraft?.categoryId === 'string' && prodDraft.categoryId
      ? prodDraft.categoryId
      : 'cat_electronics'
  );
  const [pSubcategoryId, setPSubcategoryId] = useState(
    typeof prodDraft?.subcategoryId === 'string' ? prodDraft.subcategoryId : ''
  );
  const [pSubsubcategoryId, setPSubsubcategoryId] = useState(
    typeof prodDraft?.subsubcategoryId === 'string' ? prodDraft.subsubcategoryId : ''
  );
  const [pGuidedAttrs, setPGuidedAttrs] = useState<Record<string, string[]>>({});
  const [pExtraSpecs, setPExtraSpecs] = useState<Array<{ key: string; value: string }>>([]);
  const [pAvailability, setPAvailability] = useState<'IN_STOCK' | 'LIMITED' | 'PREORDER'>(
    prodDraft?.availability === 'LIMITED' || prodDraft?.availability === 'PREORDER'
      ? prodDraft.availability
      : 'IN_STOCK'
  );
  const [pImages, setPImages] = useState<string[]>([]);
  const [pSourceLocale, setPSourceLocale] = useState<Locale>(locale);
  const [pTranslations, setPTranslations] = useState<
    Record<string, { title: string; description: string; specs: Array<{ key: string; value: string }>; manualOverride?: boolean }>
  >({});
  const [pDescWarning, setPDescWarning] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const obDraftSaver = useDraftSaver(
    ONBOARDING_DRAFT_KEY,
    {
      accountType: obAccountType,
      companyForm: obCompanyForm,
      legalName: obLegalName,
      regNum: obRegNum,
      country: obCountry,
      city: obCity,
      deliveryCities: obDeliveryCities,
      deliveryNote: obDeliveryNote,
      phone: obPhone,
      storeName: obStoreName,
      desc: obDesc,
      address: obAddress,
      docName: obDocName,
      telegram: obTelegram,
      whatsapp: obWhatsapp,
      instagram: obInstagram,
      tiktok: obTiktok,
      website: obWebsite,
    },
    Boolean(user && !overview?.business)
  );

  const prodDraftSaver = useDraftSaver(
    PRODUCT_DRAFT_KEY,
    {
      title: pTitle,
      desc: pDesc,
      brand: pBrand,
      model: pModel,
      price: pPrice,
      categoryId: pCategoryId,
      subcategoryId: pSubcategoryId,
      subsubcategoryId: pSubsubcategoryId,
      availability: pAvailability,
    },
    Boolean(user && overview?.business)
  );

  // Ad Booking form
  const [adFormatId, setAdFormatId] = useState('VIP_PRODUCT');
  const [adCountry, setAdCountry] = useState<'ALL' | 'UZ' | 'TJ'>('ALL');
  const [adProductId, setAdProductId] = useState('');
  const [adStart, setAdStart] = useState(new Date().toISOString().slice(0, 10));
  const [adEnd, setAdEnd] = useState(new Date(Date.now() + 6 * 86_400_000).toISOString().slice(0, 10));
  const [paymentNote, setPaymentNote] = useState<string | null>(null);

  const rootCats = useMemo(
    () => (meta?.categories || []).filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder),
    [meta?.categories]
  );
  const subCats = useMemo(
    () =>
      (meta?.categories || [])
        .filter((c) => c.parentId === pCategoryId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [meta?.categories, pCategoryId]
  );
  const subSubCats = useMemo(
    () =>
      (meta?.categories || [])
        .filter((c) => c.parentId === pSubcategoryId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [meta?.categories, pSubcategoryId]
  );
  const pCatSlug = useMemo(
    () => (meta?.categories || []).find((c) => c.id === pCategoryId)?.slug || '',
    [meta?.categories, pCategoryId]
  );
  const pSubSlug = useMemo(
    () => (meta?.categories || []).find((c) => c.id === pSubcategoryId)?.slug || '',
    [meta?.categories, pSubcategoryId]
  );
  const pSubSubSlug = useMemo(
    () => (meta?.categories || []).find((c) => c.id === pSubsubcategoryId)?.slug || '',
    [meta?.categories, pSubsubcategoryId]
  );
  const pSpecGroups = useMemo(
    () => getDynamicFiltersForCategory(pCatSlug, pSubSlug, pSubSubSlug),
    [pCatSlug, pSubSlug, pSubSubSlug]
  );

  useEffect(() => {
    if (rootCats.length > 0 && !rootCats.some((c) => c.id === pCategoryId)) {
      setPCategoryId(rootCats[0].id);
      setPSubcategoryId('');
    }
  }, [rootCats, pCategoryId]);

  useEffect(() => {
    setPSourceLocale(locale);
  }, [locale]);

  const loadOverview = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [data, payData, tgData, ordersData] = await Promise.all([
        apiFetch<SellerOverview>('/api/seller/overview'),
        apiFetch<{ orders: ManualPaymentOrder[]; cardInfo: CardInfo | null; botUsername: string | null }>(
          '/api/seller/payments'
        ).catch(() => ({ orders: [], cardInfo: null, botUsername: null })),
        apiFetch<TelegramVerifyStatus>('/api/telegram/verify/status').catch(() => null),
        apiFetch<{ items: OrderInquiryItem[] }>('/api/seller/orders').catch(() => ({ items: [] })),
      ]);
      setOverview(data);
      setOrders(ordersData.items || []);
      if (data.store) {
        setCCountry(data.store.country);
        setCCity(data.store.city || 'dushanbe');
        setCDeliveryCities(data.store.deliveryCities || []);
        setCDeliveryNote(data.store.deliveryNote || '');
        setCPhone(data.store.contacts.phone || '');
        setCTelegram(data.store.contacts.telegram || '');
        setCWhatsapp(data.store.contacts.whatsapp || '');
        setCInstagram(data.store.contacts.instagram || '');
        setCTiktok(data.store.contacts.tiktok || '');
        setCWebsite(data.store.contacts.website || '');
        setCAddress(data.store.address || '');
        setCHours(data.store.workingHours || '');
      }
      setPaymentOrders(payData.orders || []);
      setCardInfo(payData.cardInfo || null);
      setPayBotUsername(payData.botUsername || null);
      if (tgData) {
        setTgStatus(tgData);
        if (!tgPhone && tgData.latestSession?.phone) setTgPhone(tgData.latestSession.phone);
        if (!obPhone && tgData.telegramPhone) setObPhone(tgData.telegramPhone);
        if (!obTelegram && tgData.telegramUsername) setObTelegram(`@${tgData.telegramUsername.replace(/^@/, '')}`);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Auto-poll Telegram verification status every 3s while waiting for user to share contact in bot
  const isWaitingForBot = Boolean(
    user &&
      !tgStatus?.telegramVerified &&
      !user.telegramVerified &&
      tgStatus?.latestSession?.status === 'PENDING_BOT'
  );

  useEffect(() => {
    if (!isWaitingForBot) return;
    let active = true;
    const poll = async () => {
      try {
        const next = await apiFetch<TelegramVerifyStatus>('/api/telegram/verify/status');
        if (!active) return;
        setTgStatus(next);
        if (next.telegramVerified) {
          await refreshUser();
          toast(t(locale, 'sellerTgVerified'), 'success');
        } else if (next.latestSession?.status === 'OTP_SENT') {
          toast('OTP code sent in Telegram!', 'success');
        }
      } catch {
        // Silent retry on next tick
      }
    };
    const timer = window.setInterval(poll, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWaitingForBot]);

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(t(locale, 'copied'), 'success');
    } catch {
      toast('Clipboard unavailable', 'error');
    }
  };

  const handleRefreshTgStatus = async () => {
    try {
      const next = await apiFetch<TelegramVerifyStatus>('/api/telegram/verify/status');
      setTgStatus(next);
      if (next.telegramVerified) await refreshUser();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Status check failed', 'error');
    }
  };

  const handleStartTgVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setTgBusy(true);
    try {
      const res = await apiFetch<{
        deepLink: string | null;
        note: string;
        botConfigured: boolean;
      }>('/api/telegram/verify/start', {
        method: 'POST',
        body: JSON.stringify({ phone: tgPhone, username: tgUsername || undefined }),
      });
      toast(res.botConfigured ? t(locale, 'sellerTgWaiting') : res.note, res.botConfigured ? 'success' : 'info');
      await handleRefreshTgStatus();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to start Telegram verification', 'error');
    } finally {
      setTgBusy(false);
    }
  };

  const handleConfirmTgCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setTgBusy(true);
    try {
      await apiFetch('/api/telegram/verify/confirm', {
        method: 'POST',
        body: JSON.stringify({ code: tgCode.trim() }),
      });
      setTgCode('');
      await refreshUser();
      await loadOverview();
      toast(t(locale, 'sellerTgVerified'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invalid verification code', 'error');
    } finally {
      setTgBusy(false);
    }
  };

  const handleReceiptPick = async (orderId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOrderId(orderId);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1080, 0.78);
      if (dataUrl.length > 880_000) {
        throw new Error('Image is still too large after compression.');
      }
      await apiFetch(`/api/seller/payments/${orderId}/receipt`, {
        method: 'POST',
        body: JSON.stringify({
          imageDataUrl: dataUrl,
          claimedTxId: txIdDrafts[orderId]?.trim() || undefined,
        }),
      });
      toast(t(locale, 'saved'), 'success');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Receipt upload failed', 'error');
    } finally {
      setUploadingOrderId(null);
      e.target.value = '';
    }
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <div className="mk-card p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111111] text-white ">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t(locale, 'sellerPortalTitle')}
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {t(locale, 'sellerBannerDesc')}
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-7 py-3 text-sm font-bold text-white transition"
          >
            {t(locale, 'signIn')}
          </Link>
        </div>
      </main>
    );
  }

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setObError(null);

    const storeNameTrim = obStoreName.trim();
    const legalTrim = obLegalName.trim();
    const regTrim = obRegNum.trim();
    const phoneTrim = obPhone.trim();

    if (storeNameTrim.length < 2) {
      setObError('Укажите название магазина (минимум 2 символа).');
      return;
    }
    if (legalTrim.length < 2) {
      setObError(
        obAccountType === 'INDIVIDUAL'
          ? 'Укажите ваше ФИО (минимум 2 символа).'
          : 'Укажите название компании (ИП / ООО / МЧЖ / ҶДММ).'
      );
      return;
    }
    if (regTrim.length < 3) {
      setObError(
        obAccountType === 'INDIVIDUAL'
          ? 'Укажите ПИНФЛ или серию и номер паспорта.'
          : 'Укажите ИНН или регистрационный номер компании.'
      );
      return;
    }
    if (phoneTrim.length < 5) {
      setObError('Укажите корректный номер телефона для связи.');
      return;
    }
    if (!obCity.trim()) {
      setObError('Выберите город.');
      return;
    }
    if (!obAcceptedTerms) {
      setObError('Подтвердите согласие с условиями использования площадки.');
      return;
    }

    setObSubmitting(true);
    try {
      await apiFetch('/api/seller/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          accountType: obAccountType,
          companyForm: obAccountType === 'COMPANY' ? obCompanyForm : undefined,
          legalName: legalTrim,
          registrationNumber: regTrim,
          country: obCountry,
          city: obCity.trim(),
          deliveryCities: obDeliveryCities.length > 0 ? obDeliveryCities : [obCity.trim()],
          deliveryNote: obDeliveryNote.trim() || undefined,
          contactPhone: phoneTrim,
          storeName: storeNameTrim,
          storeDescription: obDesc.trim(),
          address: obAddress.trim(),
          telegram: obTelegram.trim() || undefined,
          whatsapp: obWhatsapp.trim() || undefined,
          instagram: obInstagram.trim() || undefined,
          tiktok: obTiktok.trim() || undefined,
          website: obWebsite.trim() || undefined,
          documentName: obDocName.trim() || undefined,
          acceptedTerms: true,
        }),
      });
      obDraftSaver.clear();
      toast(t(locale, 'saved'), 'success');
      await loadOverview();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Не удалось отправить заявку';
      setObError(msg);
      toast(msg, 'error');
    } finally {
      setObSubmitting(false);
    }
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    setCSaving(true);
    try {
      await apiFetch('/api/seller/store/contacts', {
        method: 'PATCH',
        body: JSON.stringify({
          country: cCountry,
          city: cCity,
          deliveryCities: cDeliveryCities,
          deliveryNote: cDeliveryNote.trim(),
          phone: cPhone.trim() || undefined,
          telegram: cTelegram.trim(),
          whatsapp: cWhatsapp.trim(),
          instagram: cInstagram.trim(),
          tiktok: cTiktok.trim(),
          website: cWebsite.trim(),
          address: cAddress.trim() || undefined,
          workingHours: cHours.trim() || undefined,
        }),
      });
      toast(uxT(locale, 'sellerContactsSaved'), 'success');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save contacts', 'error');
    } finally {
      setCSaving(false);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderInquiryItem['status'],
  ) => {
    setOrderStatusBusyId(orderId);
    try {
      await apiFetch(`/api/seller/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      toast(t(locale, 'saved'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    } finally {
      setOrderStatusBusyId(null);
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    try {
      const next: string[] = [];
      for (const f of files) {
        next.push(await compressImageToDataUrl(f, 1000, 0.78));
      }
      setPImages((prev) => [...prev, ...next].slice(0, 6));
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Compression failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleAutoTranslate = async () => {
    if (!pTitle.trim() || !pDesc.trim()) {
      toast('Enter product title and description first.', 'info');
      return;
    }
    setTranslating(true);
    try {
      const res = await apiFetch<{
        translations: Record<
          Locale,
          { title: string; description: string; specs: Array<{ key: string; value: string }> }
        >;
      }>('/api/ai/translate', {
        method: 'POST',
        body: JSON.stringify({
          sourceLocale: pSourceLocale,
          title: pTitle,
          description: pDesc,
          brand: pBrand,
          model: pModel,
          specs: buildSpecsFromGuidedAttrs(pSpecGroups, pGuidedAttrs, pSourceLocale, pExtraSpecs),
        }),
      });
      setPTranslations((prev) => {
        const merged = { ...prev };
        for (const loc of ['ru', 'tg', 'uz-Latn', 'uz-Cyrl', 'en'] as Locale[]) {
          if (!prev[loc]?.manualOverride && res.translations[loc]) {
            merged[loc] = { ...res.translations[loc], manualOverride: false };
          }
        }
        return merged;
      });
      toast('5-language translations ready.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Auto-translation unavailable', 'error');
    } finally {
      setTranslating(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overview?.store) return;
    if (pImages.length === 0) {
      toast('Upload at least one photo.', 'error');
      return;
    }
    const compiledSpecs = buildSpecsFromGuidedAttrs(
      pSpecGroups,
      pGuidedAttrs,
      pSourceLocale,
      pExtraSpecs
    );
    setSubmitting(true);
    try {
      const res = await apiFetch<{ product: ProductItem }>('/api/seller/products', {
        method: 'POST',
        body: JSON.stringify({
          categoryId: pCategoryId,
          subcategoryId: pSubcategoryId || undefined,
          subsubcategoryId: pSubsubcategoryId || undefined,
          brand: pBrand,
          model: pModel,
          price: Number(pPrice),
          currency: overview.store.country === 'TJ' ? 'TJS' : 'UZS',
          availability: pAvailability,
          originalLocale: pSourceLocale,
          title: pTitle,
          description: pDesc,
          specs: compiledSpecs,
          images: pImages,
          submitForReview: true,
          manualTranslations: Object.keys(pTranslations).length > 0 ? pTranslations : undefined,
        }),
      });
      if (res.product.moderationStatus === 'APPROVED') {
        toast(uxT(locale, 'autoModApprovedToast'), 'success');
      } else if (res.product.moderationStatus === 'REJECTED') {
        toast(
          `${uxT(locale, 'autoModRejectedToast')}${res.product.aiModerationNote || ''}`,
          'error',
        );
      } else {
        toast(t(locale, 'saved'), 'success');
      }
      setPTitle('');
      setPDesc('');
      setPBrand('');
      setPModel('');
      setPPrice('');
      setPSubsubcategoryId('');
      setPGuidedAttrs({});
      setPExtraSpecs([]);
      setPImages([]);
      setPTranslations({});
      setPDescWarning(false);
      prodDraftSaver.clear();
      setTab('products');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Product creation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await apiFetch(`/api/seller/products/${id}`, { method: 'DELETE' });
      toast(t(locale, 'delete'), 'success');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  };

  const handleSubscribe = async (planId: string) => {
    setPaymentNote(null);
    try {
      const res = await apiFetch<{
        mode: string;
        paymentOrder?: ManualPaymentOrder | null;
      }>('/api/seller/subscriptions/subscribe', {
        method: 'POST',
        body: JSON.stringify({ planId }),
      });
      if (res.mode === 'TRIAL_ACTIVATED') {
        toast('STARTER 7-day trial activated!', 'success');
      } else if (res.paymentOrder) {
        setPaymentNote(
          `${res.paymentOrder.orderCode}: ${res.paymentOrder.exactAmountTjs.toFixed(2)} TJS → Alif Visa`
        );
        toast(res.paymentOrder.orderCode, 'success');
        setTab('payments');
      }
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Subscription error', 'error');
    }
  };

  const handleBookAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentNote(null);
    try {
      const res = await apiFetch<{ paymentOrder?: ManualPaymentOrder }>('/api/seller/ads/book', {
        method: 'POST',
        body: JSON.stringify({
          formatId: adFormatId,
          country: adCountry,
          productId: adProductId || undefined,
          startDate: adStart,
          endDate: adEnd,
        }),
      });
      if (res.paymentOrder) {
        setPaymentNote(
          `${res.paymentOrder.orderCode}: ${res.paymentOrder.exactAmountTjs.toFixed(2)} TJS → Alif Visa`
        );
        setTab('payments');
      }
      toast(t(locale, 'saved'), 'success');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Booking conflict or error', 'error');
    }
  };

  const handleExportBackup = async () => {
    try {
      const payload = await apiFetch<Record<string, unknown>>('/api/seller/backup');
      exportCatalogJson(payload, new Date().toISOString().slice(0, 10));
      toast(t(locale, 'saved'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const handleExportCsv = () => {
    try {
      exportCatalogCsv(overview?.products || [], new Date().toISOString().slice(0, 10));
      toast(t(locale, 'saved'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const handleExportExcel = async () => {
    try {
      await exportCatalogExcel(overview?.products || [], new Date().toISOString().slice(0, 10));
      toast(t(locale, 'saved'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await apiFetch<{ restored: number; note: string }>('/api/seller/restore', {
        method: 'POST',
        body: JSON.stringify({ products: parsed.products || [] }),
      });
      toast(`${res.restored} (${res.note})`, 'success');
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Restore failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  // Onboarding View if no business submitted yet
  if (!loading && !overview?.business) {
    const isIndividual = obAccountType === 'INDIVIDUAL';
    const obCopy = {
      ru: {
        step1: '1. Кто продаёт?',
        companyTitle: 'Компания',
        companyDesc: 'ИП, ООО, МЧЖ, ҶДММ и др.',
        personTitle: 'Физлицо',
        personDesc: 'По ПИНФЛ или паспорту',
        formLabel: 'Форма собственности',
        storeLabel: 'Название магазина',
        storePlaceholder: 'Например: TechStore Dushanbe',
        legalCompanyLabel: 'Юридическое название',
        legalCompanyPlaceholder: 'Например: ООО «TechStore» или ИП Иванов',
        legalPersonLabel: 'ФИО полностью',
        legalPersonPlaceholder: 'Например: Иванов Иван Иванович',
        regCompanyLabel: 'ИНН / рег. номер',
        regCompanyPlaceholder: 'Например: 123456789',
        regPersonLabel: 'ПИНФЛ / серия и номер паспорта',
        regPersonPlaceholder: 'Например: AA1234567 или 14 цифр ПИНФЛ',
        optionalToggle: 'Дополнительно (необязательно): доставка, описание, адрес, соцсети',
        termsText: 'Я принимаю',
        termsLink: 'условия использования',
        termsTail:
          '. Понимаю, что BAZARX — это площадка-каталог и не несёт ответственности за товары, цены и сделки, но следит за качеством и удобством.',
        submit: 'Отправить магазин на проверку',
        submitting: 'Отправка…',
        fastHint: 'Заполните 5 обязательных полей — остальное можно добавить позже.',
      },
      en: {
        step1: '1. Seller type',
        companyTitle: 'Company',
        companyDesc: 'IE, LLC, MCHJ, JDMM, etc.',
        personTitle: 'Individual',
        personDesc: 'PINFL or passport ID',
        formLabel: 'Legal form',
        storeLabel: 'Store name',
        storePlaceholder: 'e.g. TechStore Dushanbe',
        legalCompanyLabel: 'Legal company name',
        legalCompanyPlaceholder: 'e.g. LLC TechStore',
        legalPersonLabel: 'Full name',
        legalPersonPlaceholder: 'e.g. John Doe',
        regCompanyLabel: 'Tax ID / Reg #',
        regCompanyPlaceholder: 'e.g. 123456789',
        regPersonLabel: 'PINFL / Passport number',
        regPersonPlaceholder: 'e.g. AA1234567',
        optionalToggle: 'Optional: delivery, description, address, social links',
        termsText: 'I agree to the',
        termsLink: 'Terms of Use',
        termsTail:
          '. I understand BAZARX is a catalog platform and is not responsible for listings or deals, while striving to maintain quality and convenience.',
        submit: 'Submit store for review',
        submitting: 'Submitting…',
        fastHint: 'Fill 5 required fields — everything else can be added later.',
      },
      tg: {
        step1: '1. Кӣ мефурӯшад?',
        companyTitle: 'Ширкат',
        companyDesc: 'СИ, ҶДММ ва дигарон',
        personTitle: 'Шахси воқеӣ',
        personDesc: 'Бо ПИНФЛ ё шиноснома',
        formLabel: 'Шакли ҳуқуқӣ',
        storeLabel: 'Номи мағоза',
        storePlaceholder: 'Масалан: TechStore Dushanbe',
        legalCompanyLabel: 'Номи ҳуқуқии ширкат',
        legalCompanyPlaceholder: 'Масалан: ҶДММ «TechStore»',
        legalPersonLabel: 'Ному насаби пурра',
        legalPersonPlaceholder: 'Масалан: Аҳмадов Али',
        regCompanyLabel: 'РМА / рақами бақайдгирӣ',
        regCompanyPlaceholder: 'Масалан: 123456789',
        regPersonLabel: 'ПИНФЛ / рақами шиноснома',
        regPersonPlaceholder: 'Масалан: A1234567',
        optionalToggle: 'Иловагӣ (ихтиёрӣ): расонидан, тавсиф, суроға, шабакаҳо',
        termsText: 'Ман',
        termsLink: 'шартҳои истифодаро',
        termsTail:
          ' қабул мекунам. Мефаҳмам, ки BAZARX барои мол ва муомилаҳо ҷавобгар нест, аммо барои сифат ва қулайӣ мекӯшад.',
        submit: 'Фиристодани мағоза ба санҷиш',
        submitting: 'Фиристода истодааст…',
        fastHint: '5 майдони асосиро пур кунед — боқиро баъдтар илова кардан мумкин аст.',
      },
      'uz-Latn': {
        step1: '1. Kim sotadi?',
        companyTitle: 'Kompaniya',
        companyDesc: 'YaTT, MChJ, OOO va boshqalar',
        personTitle: 'Jismoniy shaxs',
        personDesc: 'PINFL yoki pasport bo‘yicha',
        formLabel: 'Huquqiy shakl',
        storeLabel: 'Do‘kon nomi',
        storePlaceholder: 'Masalan: TechStore Tashkent',
        legalCompanyLabel: 'Kompaniyaning yuridik nomi',
        legalCompanyPlaceholder: 'Masalan: MChJ TechStore',
        legalPersonLabel: 'To‘liq ism-sharif (F.I.Sh.)',
        legalPersonPlaceholder: 'Masalan: Karimov Ali',
        regCompanyLabel: 'STIR / ro‘yxatga olish raqami',
        regCompanyPlaceholder: 'Masalan: 123456789',
        regPersonLabel: 'JShShIR (PINFL) / pasport raqami',
        regPersonPlaceholder: 'Masalan: AB1234567',
        optionalToggle: 'Qo‘shimcha (ixtiyoriy): yetkazib berish, tavsif, manzil, tarmoqlar',
        termsText: 'Men',
        termsLink: 'foydalanish shartlariga',
        termsTail:
          ' roziman. BAZARX tovarlar va kelishuvlar uchun javobgar emasligini, ammo sifat va qulaylikni saqlashga harakat qilishini tushunaman.',
        submit: 'Do‘konni tekshiruvga yuborish',
        submitting: 'Yuborilmoqda…',
        fastHint: '5 ta asosiy maydonni to‘ldiring — qolganini keyin qo‘shishingiz mumkin.',
      },
      'uz-Cyrl': {
        step1: '1. Ким сотади?',
        companyTitle: 'Компания',
        companyDesc: 'ЯТТ, МЧЖ, ООО ва бошқалар',
        personTitle: 'Жисмоний шахс',
        personDesc: 'ПИНФЛ ёки паспорт бўйича',
        formLabel: 'Ҳуқуқий шакл',
        storeLabel: 'Дўкон номи',
        storePlaceholder: 'Масалан: TechStore Tashkent',
        legalCompanyLabel: 'Компаниянинг юридик номи',
        legalCompanyPlaceholder: 'Масалан: МЧЖ TechStore',
        legalPersonLabel: 'Тўлиқ исм-шариф (Ф.И.Ш.)',
        legalPersonPlaceholder: 'Масалан: Каримов Али',
        regCompanyLabel: 'СТИР / рўйхатга олиш рақами',
        regCompanyPlaceholder: 'Масалан: 123456789',
        regPersonLabel: 'ЖШШИР (ПИНФЛ) / паспорт рақами',
        regPersonPlaceholder: 'Масалан: AB1234567',
        optionalToggle: 'Қўшимча (ихтиёрий): етказиб бериш, тавсиф, манзил, тармоқлар',
        termsText: 'Мен',
        termsLink: 'фойдаланиш шартларига',
        termsTail:
          ' розиман. BAZARX товарлар ва келишувлар учун жавобгар эмаслигини, аммо сифат ва қулайликни сақлашга ҳаракат қилишини тушунаман.',
        submit: 'Дўконни текширувга юбориш',
        submitting: 'Юборилмоқда…',
        fastHint: '5 та асосий майдонни тўлдиринг — қолганини кейин қўшишингиз мумкин.',
      },
    }[locale];

    return (
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-6 sm:py-10 space-y-5">
        <div className="rounded-[16px] bg-[#111111] dark:bg-[#19191D] dark:border dark:border-white/10 p-5 sm:p-7 text-white space-y-2">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1 text-xs font-bold">
            <Store className="h-3.5 w-3.5" />
            {t(locale, 'heroStatCommission')}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            {t(locale, 'sellerOnboardTitle')}
          </h1>
          <p className="text-sm text-white/80">{obCopy.fastHint}</p>
        </div>

        <form onSubmit={handleOnboarding} noValidate className="mk-card border border-black/[0.06] dark:border-white/10 p-5 sm:p-7 space-y-5">
          {/* 1. Account type selector: Company vs Individual */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {obCopy.step1}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setObAccountType('COMPANY');
                  setObError(null);
                }}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  !isIndividual
                    ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                    : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-white'
                }`}
              >
                <Building2 className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">{obCopy.companyTitle}</div>
                  <div className={`text-xs mt-0.5 ${!isIndividual ? 'opacity-80' : 'text-slate-500 dark:text-zinc-400'}`}>
                    {obCopy.companyDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setObAccountType('INDIVIDUAL');
                  if (!obLegalName.trim() && user.name) setObLegalName(user.name);
                  if (!obPhone.trim() && (user.phone || user.telegramPhone)) {
                    setObPhone(user.phone || user.telegramPhone || '');
                  }
                  setObError(null);
                }}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isIndividual
                    ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                    : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-white'
                }`}
              >
                <UserCheck className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">{obCopy.personTitle}</div>
                  <div className={`text-xs mt-0.5 ${isIndividual ? 'opacity-80' : 'text-slate-500 dark:text-zinc-400'}`}>
                    {obCopy.personDesc}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Essential fields only */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {obCopy.storeLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={obStoreName}
                onChange={(e) => {
                  setObStoreName(clampText(e.target.value, 80).value);
                  if (obError) setObError(null);
                }}
                placeholder={obCopy.storePlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white transition"
              />
            </div>

            {!isIndividual && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {obCopy.formLabel}
                </label>
                <select
                  value={obCompanyForm}
                  onChange={(e) => setObCompanyForm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white"
                >
                  <option value="IP">ИП / ЯТТ / СИ</option>
                  <option value="OOO">ООО</option>
                  <option value="MCHJ">МЧЖ</option>
                  <option value="JDMM">ҶДММ</option>
                  <option value="OTHER">Другое</option>
                </select>
              </div>
            )}

            <div className={isIndividual ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {isIndividual ? obCopy.legalPersonLabel : obCopy.legalCompanyLabel}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={obLegalName}
                onChange={(e) => {
                  setObLegalName(clampText(e.target.value, 160).value);
                  if (obError) setObError(null);
                }}
                placeholder={
                  isIndividual ? obCopy.legalPersonPlaceholder : obCopy.legalCompanyPlaceholder
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {isIndividual ? obCopy.regPersonLabel : obCopy.regCompanyLabel}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={obRegNum}
                onChange={(e) => {
                  setObRegNum(clampText(e.target.value, 60).value);
                  if (obError) setObError(null);
                }}
                placeholder={
                  isIndividual ? obCopy.regPersonPlaceholder : obCopy.regCompanyPlaceholder
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm font-mono outline-none focus:border-[#111111] focus:bg-white transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(locale, 'countryLabel')}
              </label>
              <select
                value={obCountry}
                onChange={(e) => {
                  const c = e.target.value as CountryCode;
                  setObCountry(c);
                  const nextCity = c === 'TJ' ? 'dushanbe' : 'tashkent';
                  setObCity(nextCity);
                  setObDeliveryCities([nextCity]);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white"
              >
                <option value="TJ">TJ (TJS)</option>
                <option value="UZ">UZ (UZS)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(locale, 'cityLabel')} <span className="text-rose-500">*</span>
              </label>
              <SearchableCitySelect
                country={obCountry}
                value={obCity}
                onChange={(slug, c) => {
                  setObCity(slug);
                  if (c) setObCountry(c);
                  setObDeliveryCities((prev) => (prev.length <= 1 ? [slug] : prev));
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(locale, 'sellerPhone')} <span className="text-rose-500">*</span>
              </label>
              <input
                required
                value={obPhone}
                onChange={(e) => {
                  setObPhone(e.target.value);
                  if (obError) setObError(null);
                }}
                placeholder="+992 / +998"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
              />
            </div>
          </div>

          {/* 3. Collapsible optional fields */}
          <div className="border-t border-black/[0.06] dark:border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setObShowOptional((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl bg-slate-50 dark:bg-white/5 px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <span>{obCopy.optionalToggle}</span>
              {obShowOptional ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>

            {obShowOptional && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-black/[0.06] bg-[#F5F5F7]/70 p-3.5 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#111111]">{ordT(locale, 'deliveryTitle')}</p>
                    <p className="text-[11px] text-[#6E737D] mt-0.5">{ordT(locale, 'deliveryDesc')}</p>
                  </div>
                  <DeliveryCitiesPicker
                    value={obDeliveryCities}
                    onChange={setObDeliveryCities}
                    defaultCountry={obCountry}
                  />
                  <input
                    value={obDeliveryNote}
                    onChange={(e) => setObDeliveryNote(clampText(e.target.value, 200).value)}
                    placeholder={ordT(locale, 'deliveryNotePlaceholder')}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t(locale, 'sellerAddress')}
                  </label>
                  <input
                    value={obAddress}
                    onChange={(e) => setObAddress(clampText(e.target.value, 160).value)}
                    placeholder="Улица, дом, рынок (или «онлайн»)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {t(locale, 'sellerStoreDesc')}
                    </label>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        obDesc.length >= 800 ? 'text-amber-600 font-bold' : 'text-[#8C919B]'
                      }`}
                    >
                      {obDesc.length} / 800
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={obDesc}
                    onChange={(e) => {
                      const next = clampText(e.target.value, 800);
                      setObDesc(next.value);
                      setObDescWarning(next.truncated || next.value.length >= 800);
                    }}
                    placeholder="Коротко о ваших товарах (до 800 символов)"
                    className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white ${
                      obDescWarning
                        ? 'border-amber-400 focus:border-amber-500'
                        : 'border-slate-200 focus:border-[#111111]'
                    }`}
                  />
                  {obDescWarning && (
                    <p className="mt-1 text-[11px] font-medium text-amber-700">
                      Больше 800 символов нельзя — лишний текст автоматически урезан.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={obTelegram}
                    onChange={(e) => setObTelegram(e.target.value)}
                    placeholder="Telegram @shop"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    value={obWhatsapp}
                    onChange={(e) => setObWhatsapp(e.target.value)}
                    placeholder="WhatsApp +992..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    value={obInstagram}
                    onChange={(e) => setObInstagram(e.target.value)}
                    placeholder="Instagram @shop"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    value={obTiktok}
                    onChange={(e) => setObTiktok(e.target.value)}
                    placeholder="TikTok @shop"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    value={obWebsite}
                    onChange={(e) => setObWebsite(e.target.value)}
                    placeholder="Сайт https://example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    value={obDocName}
                    onChange={(e) => setObDocName(e.target.value)}
                    placeholder="Свидетельство / PDF (если есть)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Terms of Use & Disclaimer checkbox */}
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={obAcceptedTerms}
              onChange={(e) => {
                setObAcceptedTerms(e.target.checked);
                if (obError) setObError(null);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#111111]"
            />
            <span className="leading-relaxed">
              {obCopy.termsText}{' '}
              <Link to="/legal" className="font-semibold underline text-[#111111]">
                {obCopy.termsLink}
              </Link>
              {obCopy.termsTail}
            </span>
          </label>

          {(obDraftSaver.savedAt || obStoreName || obDesc) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8C919B]">
              <span>Черновик автоматически сохраняется на вашем устройстве.</span>
              <button
                type="button"
                onClick={() => {
                  obDraftSaver.clear();
                  setObLegalName('');
                  setObRegNum('');
                  setObPhone('');
                  setObStoreName('');
                  setObDesc('');
                  setObAddress('');
                  setObDeliveryNote('');
                  setObDocName('');
                  setObTelegram('');
                  setObWhatsapp('');
                  setObInstagram('');
                  setObTiktok('');
                  setObWebsite('');
                  setObDescWarning(false);
                  setObError(null);
                }}
                className="underline hover:text-[#111111] cursor-pointer"
              >
                Очистить черновик
              </button>
            </div>
          )}

          {obError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{obError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={obSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] disabled:opacity-60 px-7 py-3.5 text-sm font-bold text-white cursor-pointer transition"
          >
            {obSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {obSubmitting ? obCopy.submitting : obCopy.submit}
          </button>
        </form>
      </main>
    );
  }

  const bizStatus = overview?.business?.verificationStatus || 'PENDING_VERIFICATION';
  const isVerified = bizStatus === 'VERIFIED';
  const openPaymentCount = paymentOrders.filter(
    (o) => o.status === 'AWAITING_TRANSFER' || o.status === 'AWAITING_REVIEW'
  ).length;
  const tgVerified = Boolean(tgStatus?.telegramVerified || user.telegramVerified);

  const newOrdersCount = orders.filter((o) => o.status === 'NEW').length;

  const tabs: Array<{ id: SellerTab; label: string }> = [
    { id: 'products', label: `${t(locale, 'sellerTabProducts')} (${overview?.products.length ?? 0})` },
    {
      id: 'orders',
      label: `${ordT(locale, 'sellerTabOrders')} (${newOrdersCount > 0 ? `${newOrdersCount} / ` : ''}${orders.length})`,
    },
    { id: 'create', label: t(locale, 'sellerAddProduct') },
    { id: 'contacts', label: uxT(locale, 'sellerTabContacts') },
    { id: 'telegram', label: tgVerified ? `✓ ${t(locale, 'sellerTabTelegram')}` : t(locale, 'sellerTabTelegram') },
    { id: 'payments', label: `${t(locale, 'sellerTabPayments')} (${openPaymentCount})` },
    { id: 'plans', label: t(locale, 'sellerTabSubscription') },
    { id: 'ads', label: t(locale, 'sellerTabAds') },
    { id: 'backup', label: t(locale, 'sellerTabBackup') },
  ];

  const statusBadgeText =
    bizStatus === 'VERIFIED'
      ? t(locale, 'sellerStatusVerified')
      : bizStatus === 'REJECTED'
        ? t(locale, 'sellerStatusRejected')
        : t(locale, 'sellerStatusPending');

  return (
    <main className="mx-auto max-w-7xl px-3 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Vibrant Marketplace Seller Banner */}
      <section className="rounded-[16px] bg-[#111111] p-5 sm:p-7 text-white ">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 ${
                  isVerified ? 'bg-emerald-400/25 text-emerald-100' : 'bg-amber-400/25 text-amber-100'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {statusBadgeText}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 ${
                  tgVerified ? 'bg-[#0F8A43] text-white' : 'bg-white/15 text-white/90'
                }`}
              >
                <TelegramPlaneIcon className="h-3.5 w-3.5" />
                {tgVerified
                  ? `${t(locale, 'sellerTgVerified')} (${tgStatus?.telegramCountry || user.telegramCountry || ''})`
                  : 'TG'}
              </span>
              {overview?.store?.skuPrefix && (
                <span className="rounded-xl bg-white/15 px-2.5 py-1 font-mono">
                  {overview.store.skuPrefix}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                {overview?.store?.name || t(locale, 'sellerPortalTitle')}
              </h1>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {getUxCopy(locale).backToStorefront}
              </Link>
            </div>
          </div>

          {overview?.quota && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
              <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-white/75">
                  {t(locale, 'sellerActiveQuota')}
                </p>
                <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums">
                  {overview.quota.activeCount}/{overview.quota.maxActive}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-white/75">
                  {t(locale, 'sellerViews')}
                </p>
                <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums">
                  {overview.store?.viewsCount ?? 0}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-white/75">
                  {t(locale, 'sellerClicks')}
                </p>
                <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums">
                  {overview.store?.contactsClickedCount ?? 0}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {!isVerified && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <span>{t(locale, 'sellerStatusPending')} ({bizStatus})</span>
        </div>
      )}

      {paymentNote && (
        <div className="rounded-2xl border border-black/[0.1] bg-[#F0F1F4] p-4 text-xs sm:text-sm font-semibold text-[#111111]">
          {paymentNote}
        </div>
      )}

      {!tgVerified && tab !== 'telegram' && (
        <div className="mk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-black/[0.08]">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#229ED9]/[0.1] text-[#229ED9]">
              <TelegramPlaneIcon className="h-5 w-5" />
            </div>
            <div className="text-xs sm:text-sm text-slate-700">
              <p className="font-bold text-slate-900">{t(locale, 'sellerTgTitle')}</p>
              <p className="text-slate-600 mt-0.5">{t(locale, 'sellerTgDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTab('telegram')}
            className="shrink-0 rounded-xl bg-[#229ED9] px-4 py-2 text-xs font-bold text-white hover:bg-[#1b8ec4] cursor-pointer transition"
          >
            {t(locale, 'sellerTabTelegram')}
          </button>
        </div>
      )}

      {(overview?.products.length ?? 0) === 0 && (
        <section className="mk-card p-4 sm:p-5 border border-black/[0.06] space-y-3">
          <h2 className="text-[13px] font-bold text-[#111111]">{uxT(locale, 'quickStartTitle')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                done: tgVerified,
                title: uxT(locale, 'qsStep1Title'),
                desc: uxT(locale, 'qsStep1Desc'),
                target: 'telegram' as SellerTab,
              },
              {
                done: Boolean(cPhone || cTelegram || cWhatsapp || cInstagram || cTiktok),
                title: uxT(locale, 'qsStep2Title'),
                desc: uxT(locale, 'qsStep2Desc'),
                target: 'contacts' as SellerTab,
              },
              {
                done: (overview?.products.length ?? 0) > 0,
                title: uxT(locale, 'qsStep3Title'),
                desc: uxT(locale, 'qsStep3Desc'),
                target: 'create' as SellerTab,
              },
            ].map((step, i) => (
              <button
                key={step.target}
                type="button"
                onClick={() => setTab(step.target)}
                className="text-left rounded-[14px] border border-black/[0.07] bg-[#F5F5F7]/70 hover:bg-[#F0F1F4] p-3.5 transition-colors cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="font-mono text-[#8C919B]">0{i + 1}</span>
                  <span className={step.done ? 'text-[#0F8A43]' : 'text-[#6E737D]'}>
                    {step.done ? `✓ ${uxT(locale, 'qsDone')}` : uxT(locale, 'qsGo')}
                  </span>
                </div>
                <p className="text-[13px] font-bold text-[#111111]">{step.title}</p>
                <p className="text-[12px] text-[#6E737D] leading-snug">{step.desc}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Horizontal Scrollable Pill Tabs (Mobile-First) */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`whitespace-nowrap rounded-2xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              tab === item.id
                ? 'bg-[#111111] hover:bg-[#2a2a2e] text-white '
                : 'bg-white text-slate-700 border border-slate-200/80 hover:border-black/30 hover:text-[#111111]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB: PRODUCTS */}
      {tab === 'products' && (
        <div className="mk-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">{t(locale, 'skuLabel')}</th>
                  <th className="px-4 py-3">{t(locale, 'sellerProductTitle')}</th>
                  <th className="px-4 py-3 text-right">{t(locale, 'priceLabel')}</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">{t(locale, 'sellerViews')}</th>
                  <th className="px-4 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(overview?.products || [])
                  .slice((productsPage - 1) * SELLER_PAGE_SIZE, productsPage * SELLER_PAGE_SIZE)
                  .map((p) => (
                  <tr key={p.id} className="hover:bg-[#F5F5F7] transition">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={getProductPath(p)}
                        className="font-semibold text-slate-900 hover:text-[#6E737D] transition"
                      >
                        {p.translations[locale]?.title || p.translations.ru.title}
                      </Link>
                      {p.moderationStatus === 'REJECTED' && p.aiModerationNote && (
                        <p className="text-[11px] text-red-600 mt-0.5">{p.aiModerationNote}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#111111]">
                      {formatMoney(p.price, p.currency, locale)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`font-semibold ${
                          p.moderationStatus === 'APPROVED'
                            ? 'text-[#0F8A43]'
                            : p.moderationStatus === 'REJECTED'
                              ? 'text-[#DC2626]'
                              : 'text-[#6E737D]'
                        }`}
                      >
                        {uxStatusLabel(locale, p.moderationStatus)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                      {p.viewsCount}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-[#111111]/10 hover:text-[#111111] cursor-pointer transition"
                          aria-label="Редактировать"
                          title="Редактировать товар"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition"
                          aria-label={t(locale, 'delete')}
                          title={t(locale, 'delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(overview?.products.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center space-y-3">
                      <p className="text-sm text-slate-600">{t(locale, 'sellerProductsEmpty')}</p>
                      <button
                        type="button"
                        onClick={() => setTab('create')}
                        className="inline-flex items-center gap-1.5 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        {t(locale, 'sellerAddProduct')}
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination
              page={productsPage}
              totalPages={Math.max(1, Math.ceil((overview?.products.length || 0) / SELLER_PAGE_SIZE))}
              totalItems={overview?.products.length || 0}
              pageSize={SELLER_PAGE_SIZE}
              locale={locale}
              onPageChange={setProductsPage}
              scrollToTop={false}
            />
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="mk-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#111111]">
              {ordT(locale, 'sellerOrdersTitle')}
            </h2>
            <span className="text-xs font-mono text-[#6E737D] tabular-nums">
              {orders.length}
            </span>
          </div>

          {orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6E737D]">
              {ordT(locale, 'sellerOrdersEmpty')}
            </p>
          ) : (
            <div className="space-y-3">
              {orders
                .slice((ordersPage - 1) * SELLER_PAGE_SIZE, ordersPage * SELLER_PAGE_SIZE)
                .map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-[14px] border border-black/[0.07] bg-[#F5F5F7]/60 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#111111] bg-white border border-black/[0.08] px-2 py-0.5 rounded-[7px]">
                        {ord.orderCode}
                      </span>
                      <span className="font-mono text-[#6E737D]">
                        {t(locale, 'skuLabel')}: {ord.productSku}
                      </span>
                      <span className="rounded-[6px] bg-black/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111111]">
                        {ord.channel}
                      </span>
                      <span className="text-[#8C919B]">
                        {formatDate(ord.createdAt, locale)}
                      </span>
                    </div>

                    <p className="text-[14px] font-bold text-[#111111]">{ord.productTitle}</p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E737D]">
                      <span className="tabular-nums font-semibold text-[#111111]">
                        {ord.quantity} × {formatMoney(ord.unitPrice, ord.currency, locale)} ={' '}
                        {formatMoney(ord.totalPrice, ord.currency, locale)}
                      </span>
                      {ord.buyerCity && (
                        <span>
                          {ordT(locale, 'orderCityLabel')}:{' '}
                          <strong className="text-[#111111]">
                            {getCityLabel(meta?.regions || [], ord.buyerCity, locale) || ord.buyerCity}
                          </strong>
                        </span>
                      )}
                      {ord.buyerName && <span>{ord.buyerName}</span>}
                    </div>

                    {ord.comment && (
                      <p className="text-[12px] text-[#374151] italic">«{ord.comment}»</p>
                    )}
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <select
                      disabled={orderStatusBusyId === ord.id}
                      value={ord.status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(
                          ord.id,
                          e.target.value as OrderInquiryItem['status'],
                        )
                      }
                      className="rounded-[10px] border border-black/[0.1] bg-white px-3 h-9 text-[12px] font-semibold text-[#111111] focus:outline-none disabled:opacity-50"
                    >
                      {(['NEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map(
                        (st) => (
                          <option key={st} value={st}>
                            {ordStatusLabel(locale, st)}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>
              ))}
              <Pagination
                page={ordersPage}
                totalPages={Math.max(1, Math.ceil(orders.length / SELLER_PAGE_SIZE))}
                totalItems={orders.length}
                pageSize={SELLER_PAGE_SIZE}
                locale={locale}
                onPageChange={setOrdersPage}
                scrollToTop={false}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB: CREATE PRODUCT */}
      {tab === 'create' && (
        <form onSubmit={handleCreateProduct} className="mk-card max-w-3xl p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#E4E4E7] mb-1.5">
                {t(locale, 'categoryLabel')}
              </label>
              <select
                value={pCategoryId}
                onChange={(e) => {
                  setPCategoryId(e.target.value);
                  setPSubcategoryId('');
                  setPSubsubcategoryId('');
                  setPGuidedAttrs({});
                }}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.14] bg-slate-50 dark:bg-[#2C2C2E] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
              >
                {rootCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickLocalized(c.name, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#E4E4E7] mb-1.5">
                {t(locale, 'subcategoryLabel')}
              </label>
              <select
                value={pSubcategoryId}
                onChange={(e) => {
                  setPSubcategoryId(e.target.value);
                  setPSubsubcategoryId('');
                }}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.14] bg-slate-50 dark:bg-[#2C2C2E] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
              >
                <option value="">{t(locale, 'chooseSubcategory')}</option>
                {subCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickLocalized(c.name, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#E4E4E7] mb-1.5">
                {locale === 'en'
                  ? 'Product type'
                  : locale === 'tg'
                    ? 'Навъи мол'
                    : locale === 'uz-Latn'
                      ? 'Mahsulot turi'
                      : locale === 'uz-Cyrl'
                        ? 'Маҳсулот тури'
                        : 'Тип товара'}
              </label>
              <select
                value={pSubsubcategoryId}
                onChange={(e) => setPSubsubcategoryId(e.target.value)}
                disabled={subSubCats.length === 0}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.14] bg-slate-50 dark:bg-[#2C2C2E] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF] disabled:opacity-50"
              >
                <option value="">—</option>
                {subSubCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickLocalized(c.name, locale)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <BrandModelPickerFields
            categorySlug={pCatSlug}
            subcategorySlug={pSubSlug}
            subsubcategorySlug={pSubSubSlug}
            brand={pBrand}
            model={pModel}
            onBrandChange={setPBrand}
            onModelChange={setPModel}
            locale={locale}
          />

          {pSpecGroups.length > 0 && (
            <GuidedSpecsEditor
              groups={pSpecGroups}
              values={pGuidedAttrs}
              onChange={setPGuidedAttrs}
              extraSpecs={pExtraSpecs}
              onExtraSpecsChange={setPExtraSpecs}
              locale={locale}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(locale, 'sellerProductPrice')} ({overview?.store?.country === 'TJ' ? 'TJS' : 'UZS'})
              </label>
              <input
                required
                type="number"
                min={1}
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums outline-none focus:border-[#111111] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(locale, 'availabilityLabel')}
              </label>
              <select
                value={pAvailability}
                onChange={(e) => setPAvailability(e.target.value as 'IN_STOCK' | 'LIMITED' | 'PREORDER')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
              >
                <option value="IN_STOCK">{t(locale, 'inStock')}</option>
                <option value="LIMITED">{t(locale, 'limited')}</option>
                <option value="PREORDER">{t(locale, 'preorder')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Lang</label>
              <select
                value={pSourceLocale}
                onChange={(e) => setPSourceLocale(e.target.value as Locale)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
              >
                {LOCALE_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                {t(locale, 'sellerProductTitle')}
              </label>
              <span className="font-mono text-[11px] text-[#8C919B] tabular-nums">
                {pTitle.length} / 160
              </span>
            </div>
            <input
              required
              minLength={3}
              value={pTitle}
              onChange={(e) => setPTitle(clampText(e.target.value, 160).value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                {t(locale, 'sellerProductDesc')}
              </label>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  pDesc.length >= 3000 ? 'text-amber-600 font-bold' : 'text-[#8C919B]'
                }`}
              >
                {pDesc.length} / 3000
              </span>
            </div>
            <textarea
              required
              minLength={10}
              rows={4}
              value={pDesc}
              onChange={(e) => {
                const next = clampText(e.target.value, 3000);
                setPDesc(next.value);
                setPDescWarning(next.truncated || next.value.length >= 3000);
              }}
              className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white ${
                pDescWarning
                  ? 'border-amber-400 focus:border-amber-500'
                  : 'border-slate-200 focus:border-[#111111]'
              }`}
            />
            {pDescWarning && (
              <p className="mt-1 text-[11px] font-medium text-amber-700">
                Больше 3000 символов нельзя — лишний текст автоматически урезан.
              </p>
            )}
          </div>

          {(prodDraftSaver.savedAt || pTitle || pDesc) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8C919B]">
              <span>Черновик товара сохраняется автоматически (кроме фото).</span>
              <button
                type="button"
                onClick={() => {
                  prodDraftSaver.clear();
                  setPTitle('');
                  setPDesc('');
                  setPBrand('');
                  setPModel('');
                  setPPrice('');
                  setPDescWarning(false);
                }}
                className="underline hover:text-[#111111] cursor-pointer"
              >
                Очистить черновик
              </button>
            </div>
          )}

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              {t(locale, 'sellerProductImage')}
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-black/20 bg-[#F5F5F7] px-4 py-3 text-xs font-bold text-[#111111] hover:bg-[#F0F1F4] cursor-pointer transition">
              <ImagePlus className="h-4 w-4" />
              {t(locale, 'sellerProductImage')}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImagePick}
                className="hidden"
              />
            </label>
            <p className="text-[11px] text-[#6E737D]">
              Фото хранятся только на вашем устройстве и загружаются в Storage исключительно после нажатия кнопки создания товара.
            </p>
            {pImages.length > 0 && (
              <div className="flex gap-2.5 flex-wrap pt-1">
                {pImages.map((src, i) => (
                  <div key={i} className="relative group">
                    <img
                      src={src}
                      alt=""
                      className="h-18 w-20 rounded-xl object-cover border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label="Удалить фото"
                      className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white shadow hover:bg-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#111111]">
                RU · TG · UZ-Latn · UZ-Cyrl · EN
              </span>
              <button
                type="button"
                onClick={handleAutoTranslate}
                disabled={translating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.1] px-3.5 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer transition"
              >
                <Globe2 className="h-3.5 w-3.5" />
                {translating ? t(locale, 'aiThinking') : t(locale, 'sellerAutoTranslate')}
              </button>
            </div>
            {Object.keys(pTranslations).length > 0 && (
              <div className="space-y-2 pt-1">
                {LOCALE_OPTIONS.map((opt) => {
                  const row = pTranslations[opt.code];
                  if (!row) return null;
                  return (
                    <div key={opt.code} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                      <span className="sm:col-span-2 font-mono font-bold text-[#6E737D]">{opt.short}</span>
                      <input
                        value={row.title}
                        onChange={(e) =>
                          setPTranslations((prev) => ({
                            ...prev,
                            [opt.code]: { ...row, title: e.target.value, manualOverride: true },
                          }))
                        }
                        className="sm:col-span-10 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 outline-none focus:border-[#111111]"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[12px] text-[#0F8A43] font-medium bg-[#0F8A43]/[0.07] rounded-xl px-3.5 py-2.5">
            {uxT(locale, 'autoModNote')}
          </p>

          <button
            type="submit"
            disabled={!isVerified || submitting}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            {submitting ? t(locale, 'loading') : t(locale, 'sellerPublishBtn')}
          </button>
        </form>
      )}

      {/* TAB: CONTACT CHANNELS & SOCIALS */}
      {tab === 'contacts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleSaveContacts} className="lg:col-span-7 mk-card p-5 sm:p-7 space-y-5">
            <div className="flex items-start gap-3 border-b border-black/[0.06] pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
                <Phone className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#111111]">
                  {uxT(locale, 'sellerContactsTitle')}
                </h2>
                <p className="text-[13px] text-[#6E737D] mt-0.5 leading-snug">
                  {uxT(locale, 'sellerContactsDesc')}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-[#111111]">
                  {ordT(locale, 'cityAndDeliveryTitle')}
                </h3>
                <p className="text-[11px] text-[#6E737D] mt-0.5">
                  {ordT(locale, 'deliveryDesc')}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t(locale, 'countryLabel')}
                  </label>
                  <select
                    value={cCountry}
                    onChange={(e) => {
                      const c = e.target.value as CountryCode;
                      setCCountry(c);
                      setCCity(c === 'TJ' ? 'dushanbe' : 'tashkent');
                    }}
                    className="w-full rounded-[10px] border border-slate-200 bg-white px-3 h-[42px] text-sm outline-none focus:border-[#111111]"
                  >
                    <option value="UZ">UZ (UZS)</option>
                    <option value="TJ">TJ (TJS)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t(locale, 'cityLabel')}
                  </label>
                  <SearchableCitySelect
                    country={cCountry}
                    value={cCity}
                    onChange={(slug, c) => {
                      setCCity(slug);
                      if (c) setCCountry(c);
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  {ordT(locale, 'deliveryTitle')}
                </label>
                <DeliveryCitiesPicker
                  value={cDeliveryCities}
                  onChange={setCDeliveryCities}
                  defaultCountry={cCountry}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {ordT(locale, 'deliveryNoteLabel')}
                </label>
                <input
                  value={cDeliveryNote}
                  onChange={(e) => setCDeliveryNote(e.target.value)}
                  placeholder={ordT(locale, 'deliveryNotePlaceholder')}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerPhoneLabel')}{' '}
                  <span className="font-normal text-[#0F8A43]">({uxT(locale, 'sellerAutoTag')})</span>
                </label>
                <input
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  placeholder="+992900112233"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerTelegramLabel')}{' '}
                  <span className="font-normal text-[#0F8A43]">({uxT(locale, 'sellerAutoTag')})</span>
                </label>
                <input
                  value={cTelegram}
                  onChange={(e) => setCTelegram(e.target.value)}
                  placeholder="@shop_name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerWhatsappLabel')}{' '}
                  <span className="font-normal text-[#8C919B]">({uxT(locale, 'sellerOptionalTag')})</span>
                </label>
                <input
                  value={cWhatsapp}
                  onChange={(e) => setCWhatsapp(e.target.value)}
                  placeholder="+992900112233"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerInstagramLabel')}{' '}
                  <span className="font-normal text-[#8C919B]">({uxT(locale, 'sellerOptionalTag')})</span>
                </label>
                <input
                  value={cInstagram}
                  onChange={(e) => setCInstagram(e.target.value)}
                  placeholder="@shop_name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerTiktokLabel')}{' '}
                  <span className="font-normal text-[#8C919B]">({uxT(locale, 'sellerOptionalTag')})</span>
                </label>
                <input
                  value={cTiktok}
                  onChange={(e) => setCTiktok(e.target.value)}
                  placeholder="@shop_name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerWebsiteLabel')}{' '}
                  <span className="font-normal text-[#8C919B]">({uxT(locale, 'sellerOptionalTag')})</span>
                </label>
                <input
                  value={cWebsite}
                  onChange={(e) => setCWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerAddressLabel')}
                </label>
                <input
                  value={cAddress}
                  onChange={(e) => setCAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uxT(locale, 'sellerHoursLabel')}
                </label>
                <input
                  value={cHours}
                  onChange={(e) => setCHours(e.target.value)}
                  placeholder="09:00 – 20:00"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cSaving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition"
            >
              {cSaving ? t(locale, 'loading') : uxT(locale, 'sellerSaveContacts')}
            </button>
          </form>

          <div className="lg:col-span-5 mk-card p-5 sm:p-6 space-y-4">
            <h3 className="text-[14px] font-bold text-[#111111]">
              {uxT(locale, 'sellerPreviewTitle')}
            </h3>
            <ContactChannels
              contacts={{
                phone: cPhone,
                telegram: cTelegram.startsWith('http')
                  ? cTelegram
                  : cTelegram.trim()
                    ? `https://t.me/${cTelegram.trim().replace(/^@/, '')}`
                    : undefined,
                whatsapp: cWhatsapp.startsWith('http')
                  ? cWhatsapp
                  : cWhatsapp.replace(/\D/g, '').length >= 7
                    ? `https://wa.me/${cWhatsapp.replace(/\D/g, '')}`
                    : undefined,
                instagram: cInstagram.startsWith('http')
                  ? cInstagram
                  : cInstagram.trim()
                    ? `https://instagram.com/${cInstagram.trim().replace(/^@/, '')}`
                    : undefined,
                tiktok: cTiktok.startsWith('http')
                  ? cTiktok
                  : cTiktok.trim()
                    ? `https://www.tiktok.com/@${cTiktok.trim().replace(/^@/, '')}`
                    : undefined,
                website: cWebsite.startsWith('http')
                  ? cWebsite
                  : cWebsite.trim()
                    ? `https://${cWebsite.trim()}`
                    : undefined,
              }}
              onOpenChat={() => {}}
              showHeading
              showNote
              showPhoneCopy={false}
            />
          </div>
        </div>
      )}

      {/* TAB: TELEGRAM VERIFICATION (Strictly +992 TJ & +998 UZ) */}
      {tab === 'telegram' && (
        <div className="mk-card max-w-2xl p-5 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#229ED9] text-white ">
                <TelegramPlaneIcon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {t(locale, 'sellerTgTitle')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">{t(locale, 'sellerTgDesc')}</p>
              </div>
            </div>
            {tgVerified && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
                {t(locale, 'sellerTgVerified')}
              </span>
            )}
          </div>

          {tgVerified ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1 text-xs sm:text-sm font-mono text-emerald-950">
              <p>
                {tgStatus?.telegramPhone || user.telegramPhone} ({tgStatus?.telegramCountry || user.telegramCountry})
              </p>
              {(tgStatus?.telegramUsername || user.telegramUsername) && (
                <p>@{tgStatus?.telegramUsername || user.telegramUsername}</p>
              )}
            </div>
          ) : (
            <>
              {tgStatus && !tgStatus.botConfigured && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>{t(locale, 'sellerTgBotMissing')}</span>
                </div>
              )}

              {tgStatus && tgStatus.botConfigured && tgStatus.botMode === 'idle' && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-rose-950">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{t(locale, 'sellerTgIdleWarn')}</span>
                </div>
              )}

              {tgStatus && tgStatus.botConfigured && tgStatus.botUsername && (
                <div className="rounded-2xl bg-[#229ED9]/[0.06] border border-[#229ED9]/20 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[#111111]">
                  <span className="font-mono font-semibold">
                    @{tgStatus.botUsername}
                  </span>
                  <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#1b8ec4]">
                    {tgStatus.botMode === 'webhook'
                      ? 'WEBHOOK'
                      : tgStatus.botMode === 'polling'
                        ? 'POLLING'
                        : 'IDLE'}
                  </span>
                </div>
              )}

              <form onSubmit={handleStartTgVerify} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t(locale, 'sellerTgPhoneLabel')}
                    </label>
                    <input
                      required
                      value={tgPhone}
                      onChange={(e) => setTgPhone(e.target.value)}
                      placeholder="+992900112233"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t(locale, 'sellerTgUsernameLabel')}
                    </label>
                    <input
                      value={tgUsername}
                      onChange={(e) => setTgUsername(e.target.value)}
                      placeholder="@username"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={tgBusy}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-xs sm:text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition"
                >
                  <TelegramPlaneIcon className="h-4 w-4" />
                  {tgBusy ? t(locale, 'loading') : t(locale, 'sellerTgStartBtn')}
                </button>
              </form>

              {tgStatus?.latestSession &&
                (tgStatus.latestSession.status === 'PENDING_BOT' ||
                  tgStatus.latestSession.status === 'OTP_SENT') && (
                  <div className="border-t border-slate-100 pt-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-mono text-xs text-slate-600">
                          {tgStatus.latestSession.phone} ({tgStatus.latestSession.country}) ·{' '}
                          <strong className="text-[#111111]">{tgStatus.latestSession.status}</strong>
                        </p>
                        {tgStatus.latestSession.status === 'PENDING_BOT' && (
                          <p className="inline-flex items-center gap-1.5 text-xs text-[#1b8ec4] font-medium">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            {t(locale, 'sellerTgAutoPoll')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleRefreshTgStatus}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-black/30 cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        {t(locale, 'refresh')}
                      </button>
                    </div>

                    {tgStatus.latestSession.deepLink && (
                      <a
                        href={tgStatus.latestSession.deepLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#229ED9] px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1b8ec4] transition"
                      >
                        <TelegramPlaneIcon className="h-4 w-4" />
                        {t(locale, 'sellerTgOpenBot')}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t(locale, 'sellerTgWaiting')}
                    </p>

                    <form onSubmit={handleConfirmTgCode} className="space-y-2.5 pt-2">
                      <label className="block text-xs font-bold text-slate-900">
                        {t(locale, 'sellerTgCodePlaceholder')}
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        <input
                          required
                          pattern="\d{6}"
                          maxLength={6}
                          value={tgCode}
                          onChange={(e) => setTgCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="000000"
                          className="w-44 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-mono font-bold tracking-[0.25em] tabular-nums text-center outline-none focus:border-[#111111] focus:bg-white"
                        />
                        <button
                          type="submit"
                          disabled={tgBusy || tgCode.length !== 6}
                          className="rounded-2xl bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer transition"
                        >
                          {t(locale, 'sellerTgConfirmBtn')}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
            </>
          )}
        </div>
      )}

      {/* TAB: PAYMENTS & RECEIPTS */}
      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 mk-card p-5 sm:p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <CreditCard className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                {t(locale, 'sellerPayTitle')}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t(locale, 'sellerPayDesc')}
            </p>

            {cardInfo?.configured && cardInfo.cardNumberFormatted ? (
              <div className="rounded-2xl bg-[#111111] p-5 text-white space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                  {t(locale, 'sellerPayCardLabel')}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-bold tracking-wider tabular-nums">
                    {cardInfo.cardNumberFormatted}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(cardInfo.cardNumberFormatted!.replace(/\s/g, ''))}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/20 px-2.5 py-1.5 text-xs font-bold hover:bg-white/30 cursor-pointer transition"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {t(locale, 'copy')}
                  </button>
                </div>
                <p className="text-xs font-medium text-white/85">{cardInfo.holderName}</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                ALIF_CARD_NUMBER / ALIF_CARD_HOLDER
              </div>
            )}

            {payBotUsername && (
              <a
                href={`https://t.me/${payBotUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#229ED9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1b8ec4] transition"
              >
                <TelegramPlaneIcon className="h-4 w-4" />
                @{payBotUsername}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <div className="border-t border-slate-100 pt-3 text-[11px] text-slate-500 font-mono tabular-nums space-y-1">
              <p>1 USD = {meta?.settings.usdToTjs ?? '—'} TJS</p>
              <p>{meta?.settings.exchangeRateSource || 'Frankfurter v2'}</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {paymentOrders.length === 0 ? (
              <div className="mk-card p-10 text-center text-sm text-slate-500">
                {t(locale, 'sellerPayEmpty')}
              </div>
            ) : (
              paymentOrders.map((order) => {
                const canUpload = order.status === 'AWAITING_TRANSFER' || order.status === 'AWAITING_REVIEW';
                return (
                  <div key={order.id} className="mk-card p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-mono text-xs">
                          <span className="font-bold text-[#111111]">{order.orderCode}</span>
                          <button
                            type="button"
                            onClick={() => copyText(order.orderCode)}
                            className="text-slate-400 hover:text-[#6E737D] cursor-pointer"
                            aria-label={t(locale, 'copy')}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {order.purpose}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-800">{order.description}</p>
                      </div>

                      <div className="text-left sm:text-right font-mono tabular-nums shrink-0">
                        <div className="flex sm:justify-end items-center gap-1.5">
                          <span className="text-xl font-extrabold text-[#111111]">
                            {order.exactAmountTjs.toFixed(2)} TJS
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(order.exactAmountTjs.toFixed(2))}
                            className="text-slate-400 hover:text-[#6E737D] cursor-pointer"
                            aria-label={t(locale, 'copy')}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] font-bold text-slate-600 mt-0.5">{order.status}</p>
                      </div>
                    </div>

                    {order.receiptSubmittedAt && (
                      <div className="rounded-xl bg-slate-50 px-3 py-2 flex flex-wrap justify-between gap-2 text-xs font-mono text-slate-600">
                        <span>{order.receiptSource || 'WEB'} · {formatDate(order.receiptSubmittedAt, locale)}</span>
                        <span>Risk: {order.fraudScore}/100</span>
                      </div>
                    )}

                    {canUpload && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-7">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {t(locale, 'sellerPayTxId')}
                          </label>
                          <input
                            value={txIdDrafts[order.id] ?? order.claimedTxId ?? ''}
                            onChange={(e) =>
                              setTxIdDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            placeholder="ALF-9843120"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono outline-none focus:border-[#111111] focus:bg-white"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition">
                            <Upload className="h-3.5 w-3.5" />
                            {uploadingOrderId === order.id
                              ? t(locale, 'loading')
                              : t(locale, 'sellerPayUploadReceipt')}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={uploadingOrderId === order.id}
                              onChange={(e) => handleReceiptPick(order.id, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                        <p className="sm:col-span-12 text-[11px] text-[#6E737D]">
                          Чек отправляется напрямую модераторам в Telegram и не сохраняется в Firebase Storage.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB: SUBSCRIPTIONS */}
      {tab === 'plans' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {(meta?.plans || []).map((plan) => {
            const isPopular = plan.code === 'PRO';
            return (
              <div
                key={plan.id}
                className={`mk-card flex flex-col p-5 space-y-4 ${
                  isPopular ? 'ring-2 ring-[#111111]' : ''
                }`}
              >
                <div>
                  <p className="font-mono text-xs font-bold text-[#6E737D]">{plan.code}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-slate-900">
                    ${plan.priceUsdMonthly}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
                    ≤ {plan.maxActiveProducts} SKU
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i}>• {pickLocalized(f, locale)}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={!isVerified}
                  onClick={() => handleSubscribe(plan.id)}
                  className="w-full rounded-xl bg-[#111111] hover:bg-[#2a2a2e] py-2.5 text-xs font-bold text-white disabled:opacity-40 cursor-pointer transition"
                >
                  {plan.code === 'STARTER' && !overview?.business?.trialUsed
                    ? '7d Trial'
                    : t(locale, 'submit')}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: ADS */}
      {tab === 'ads' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleBookAd} className="lg:col-span-5 mk-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {t(locale, 'sellerAdsTitle')}
            </h2>
            <select
              value={adFormatId}
              onChange={(e) => setAdFormatId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]"
            >
              {(meta?.adFormats || []).map((f) => (
                <option key={f.id} value={f.id}>
                  {pickLocalized(f.name, locale)} — ${f.priceUsdPerDay}/d ({f.maxSlots})
                </option>
              ))}
            </select>
            <select
              value={adProductId}
              onChange={(e) => setAdProductId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]"
            >
              <option value="">{t(locale, 'openStore')}</option>
              {(overview?.products || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.translations[locale]?.title || p.translations.ru.title}
                </option>
              ))}
            </select>
            <select
              value={adCountry}
              onChange={(e) => setAdCountry(e.target.value as 'ALL' | 'UZ' | 'TJ')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]"
            >
              <option value="ALL">{t(locale, 'allCountries')}</option>
              <option value="UZ">UZ</option>
              <option value="TJ">TJ</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={adStart}
                onChange={(e) => setAdStart(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
              />
              <input
                type="date"
                value={adEnd}
                onChange={(e) => setAdEnd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={!isVerified}
              className="w-full rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] py-3 text-xs sm:text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
            >
              {t(locale, 'sellerBookAd')}
            </button>
          </form>

          <div className="lg:col-span-7 mk-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50 uppercase text-slate-500 font-bold">
                  <tr>
                    <th className="px-4 py-3">Format</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3 text-right">USD</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(overview?.adBookings || []).map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-mono font-bold text-[#111111]">{b.formatId}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">{b.startDate} → {b.endDate}</td>
                      <td className="px-4 py-3 font-mono">{b.country}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">${b.totalPriceUsd}</td>
                      <td className="px-4 py-3 font-mono">{b.status}</td>
                    </tr>
                  ))}
                  {(overview?.adBookings.length ?? 0) === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">—</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: BACKUP */}
      {tab === 'backup' && (
        <div className="mk-card max-w-2xl p-5 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {t(locale, 'sellerTabBackup')}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E737D]">
              {getUxCopy(locale).exportSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F8A43] hover:bg-[#0c7237] px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors"
            >
              <Download className="h-4 w-4" />
              {getUxCopy(locale).exportExcel}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors"
            >
              <Download className="h-4 w-4" />
              {getUxCopy(locale).exportCsv}
            </button>
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 hover:border-black/30 cursor-pointer transition-colors"
            >
              <Download className="h-4 w-4" />
              {getUxCopy(locale).exportJson}
            </button>
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 hover:border-black/30 cursor-pointer transition-colors">
              <Upload className="h-4 w-4" />
              JSON
              <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>
          {overview && overview.ledger.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              {overview.ledger.map((l) => (
                <div key={l.id} className="flex justify-between text-xs font-mono text-slate-700">
                  <span>{l.description} · {formatDate(l.createdAt, locale)}</span>
                  <span className="font-bold">${l.amountUsd} ({l.status})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          categories={meta?.categories || []}
          locale={locale}
          apiFetch={apiFetch}
          toast={toast}
          onClose={() => setEditingProduct(null)}
          onSaved={(updated) => {
            setOverview((prev) =>
              prev
                ? {
                    ...prev,
                    products: prev.products.map((item) =>
                      item.id === updated.id ? updated : item
                    ),
                  }
                : prev
            );
            void loadOverview();
          }}
        />
      )}
    </main>
  );
}
