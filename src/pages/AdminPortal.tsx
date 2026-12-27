import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Flag,
  LayoutDashboard,
  Megaphone,
  Package,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  X,
} from '../components/BazarIcons';
import { Link } from 'react-router-dom';
import { Pagination } from '../components/Pagination';
import { adminRoleLabel, adminStatusLabel, getAdminStrings } from '../lib/adminI18n';
import { apiUrl } from '../lib/api';
import { useApp } from '../lib/appContext';
import { formatDate } from '../lib/i18n';
import type {
  ManualPaymentOrder,
  PublicUser,
  SystemSettings,
  TelegramIntegrationStatus,
} from '../lib/types';

type AdminTab =
  | 'overview'
  | 'payments'
  | 'telegram'
  | 'verifications'
  | 'moderation'
  | 'users'
  | 'ads'
  | 'reports'
  | 'ledger'
  | 'settings'
  | 'audit';

interface AdminOverview {
  stats: {
    totalUsers: number;
    verifiedTelegramUsers: number;
    totalStores: number;
    verifiedStores: number;
    pendingVerifications: number;
    totalProducts: number;
    approvedProducts: number;
    pendingModeration: number;
    pendingPayments: number;
    awaitingTransfers: number;
    paidRevenueUsd: number;
    openReports: number;
    pendingAds: number;
  };
  users: PublicUser[];
  businesses: Array<{
    id: string;
    ownerUserId: string;
    accountType?: 'COMPANY' | 'INDIVIDUAL';
    companyForm?: string;
    legalName: string;
    registrationNumber: string;
    country: string;
    city: string;
    verificationStatus: string;
    verificationNote?: string;
    contactPhone: string;
    acceptedTermsAt?: string;
  }>;
  stores: Array<{
    id: string;
    businessId: string;
    ownerUserId: string;
    name: string;
    country: string;
    city: string;
    verificationStatus: string;
  }>;
  products: Array<{
    id: string;
    sku: string;
    brand: string;
    price: number;
    currency: string;
    moderationStatus: string;
    aiModerationNote?: string;
    manualModerationNote?: string;
    translations: { ru: { title: string } };
  }>;
  plans: Array<{
    id: string;
    code: string;
    priceUsdMonthly: number;
    maxActiveProducts: number;
    trialDays: number;
    isActive: boolean;
  }>;
  adFormats: Array<{
    id: string;
    priceUsdPerDay: number;
    maxSlots: number;
    isActive: boolean;
  }>;
  adBookings: Array<{
    id: string;
    formatId: string;
    storeId: string;
    startDate: string;
    endDate: string;
    totalPriceUsd: number;
    status: string;
    paymentOrderId?: string;
    moderationNote?: string;
  }>;
  paymentOrders: ManualPaymentOrder[];
  telegramVerifications: Array<{
    id: string;
    userId: string;
    phone: string;
    country: string;
    username?: string;
    contactConfirmed: boolean;
    attempts: number;
    maxAttempts: number;
    status: string;
    expiresAt: string;
    verifiedAt?: string;
    createdAt: string;
  }>;
  reports: Array<{
    id: string;
    targetType: string;
    targetId: string;
    reason: string;
    details: string;
    status: string;
    resolutionNote?: string;
  }>;
  financialLedger: Array<{
    id: string;
    type: string;
    referenceId: string;
    storeId: string;
    amountUsd: number;
    amountTjs?: number;
    status: string;
    provider: string;
    description: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string;
    action: string;
    targetType?: string;
    summary: string;
    createdAt: string;
  }>;
  settings: SystemSettings;
  integrations: {
    geminiConfigured: boolean;
    sessionSecretFromEnv?: boolean;
    adminEnvConfigured?: boolean;
    telegram?: TelegramIntegrationStatus;
    payments: { mode: string; message: string };
  };
}

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST'];
const ALL_ROLES = [
  'BUYER',
  'SELLER',
  'MODERATOR',
  'FINANCE',
  'SUPPORT',
  'ANALYST',
  'ADMIN',
  'SUPER_ADMIN',
] as const;

export function AdminPortal() {
  const { user, token, meta, locale, apiFetch, setSession, refreshMeta, toast } = useApp();
  const t = useMemo(() => getAdminStrings(locale), [locale]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  // Filters & search
  const [payFilter, setPayFilter] = useState('ALL');
  const [paySearch, setPaySearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [payNote, setPayNote] = useState('');

  const [prodFilter, setProdFilter] = useState('ALL');
  const [prodSearch, setProdSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [reportFilter, setReportFilter] = useState('ALL');
  const [ledgerFilter, setLedgerFilter] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  // Pagination per admin tab
  const ADMIN_PAGE_SIZE = 15;
  const [payPage, setPayPage] = useState(1);
  const [bizPage, setBizPage] = useState(1);
  const [prodPage, setProdPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [ledgerPage, setLedgerPage] = useState(1);
  const [auditPage, setAuditPage] = useState(1);

  // Shared inline notes for decisions
  const [bizNotes, setBizNotes] = useState<Record<string, string>>({});
  const [prodNotes, setProdNotes] = useState<Record<string, string>>({});
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});

  // Settings drafts
  const [uzsRateDraft, setUzsRateDraft] = useState('');
  const [usdTjsDraft, setUsdTjsDraft] = useState('');
  const [syncingRates, setSyncingRates] = useState(false);

  // Plan & Ad Format inline drafts
  const [planDrafts, setPlanDrafts] = useState<
    Record<
      string,
      { priceUsdMonthly: string; maxActiveProducts: string; trialDays: string; isActive: boolean }
    >
  >({});
  const [adFmtDrafts, setAdFmtDrafts] = useState<
    Record<string, { priceUsdPerDay: string; maxSlots: string; isActive: boolean }>
  >({});

  // First-run SUPER_ADMIN claim form (when no admin exists in DB)
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPass, setSetupPass] = useState('');

  // Live Telegram Bot Diagnostics
  const [tgDiag, setTgDiag] = useState<{
    botConfigured: boolean;
    botOk: boolean;
    botUsername: string | null;
    botFirstName: string | null;
    webhookSecretConfigured: boolean;
    moderatorCount: number;
    pollingActive: boolean;
    webhookUrl: string | null;
    pendingUpdateCount: number;
    lastErrorMessage: string | null;
    lastPollError: string | null;
    mode: 'webhook' | 'polling' | 'unconfigured' | 'idle';
    suggestedWebhookUrl: string | null;
  } | null>(null);
  const [tgDiagLoading, setTgDiagLoading] = useState(false);
  const [tgRegistering, setTgRegistering] = useState(false);

  const isAdmin = Boolean(user && ADMIN_ROLES.includes(user.role));
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const loadAdmin = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await apiFetch<AdminOverview>('/api/admin/overview');
      setOverview(data);
      setUzsRateDraft(String(data.settings.uzsPerTjs));
      setUsdTjsDraft(String(data.settings.usdToTjs));

      const pDrafts: Record<
        string,
        { priceUsdMonthly: string; maxActiveProducts: string; trialDays: string; isActive: boolean }
      > = {};
      for (const p of data.plans) {
        pDrafts[p.id] = {
          priceUsdMonthly: String(p.priceUsdMonthly),
          maxActiveProducts: String(p.maxActiveProducts),
          trialDays: String(p.trialDays),
          isActive: p.isActive,
        };
      }
      setPlanDrafts(pDrafts);

      const fDrafts: Record<
        string,
        { priceUsdPerDay: string; maxSlots: string; isActive: boolean }
      > = {};
      for (const f of data.adFormats) {
        fDrafts[f.id] = {
          priceUsdPerDay: String(f.priceUsdPerDay),
          maxSlots: String(f.maxSlots),
          isActive: f.isActive,
        };
      }
      setAdFmtDrafts(fDrafts);
    } catch (err) {
      toast(err instanceof Error ? err.message : t.adminLoadFailed, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadTelegramDiagnostics = async () => {
    if (!isAdmin) return;
    setTgDiagLoading(true);
    try {
      const diag = await apiFetch<NonNullable<typeof tgDiag>>('/api/admin/telegram/status');
      setTgDiag(diag);
    } catch {
      // ignore if role lacks access
    } finally {
      setTgDiagLoading(false);
    }
  };

  const handleRegisterWebhook = async () => {
    setTgRegistering(true);
    try {
      const res = await apiFetch<{ webhookUrl?: string; ok?: boolean; description?: string }>(
        '/api/admin/telegram/webhook/register',
        { method: 'POST', body: JSON.stringify({}) }
      );
      toast(
        res.webhookUrl ? `${t.toastWebhookRegistered}: ${res.webhookUrl}` : t.toastWebhookUpdated,
        'success'
      );
      await loadTelegramDiagnostics();
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastWebhookFailed, 'error');
    } finally {
      setTgRegistering(false);
    }
  };

  useEffect(() => {
    loadAdmin();
    loadTelegramDiagnostics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const userById = useMemo(() => {
    const m = new Map<string, PublicUser>();
    for (const u of overview?.users || []) m.set(u.id, u);
    return m;
  }, [overview?.users]);

  const storeById = useMemo(() => {
    const m = new Map<string, AdminOverview['stores'][number]>();
    for (const s of overview?.stores || []) m.set(s.id, s);
    return m;
  }, [overview?.stores]);

  const filteredOrders = useMemo(() => {
    const q = paySearch.trim().toLowerCase();
    return (overview?.paymentOrders || []).filter((o) => {
      if (payFilter !== 'ALL' && o.status !== payFilter) return false;
      if (!q) return true;
      const storeName = storeById.get(o.storeId)?.name?.toLowerCase() || '';
      return (
        o.orderCode.toLowerCase().includes(q) ||
        storeName.includes(q) ||
        (o.claimedTxId || '').toLowerCase().includes(q) ||
        (o.ocrAnalysis?.extractedTxId || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.paymentOrders, payFilter, paySearch, storeById]);

  const selectedOrder = useMemo(
    () => (overview?.paymentOrders || []).find((o) => o.id === selectedOrderId) || null,
    [overview?.paymentOrders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrder) {
      setReceiptPreviewUrl(null);
      return;
    }
    if (selectedOrder.receiptImageDataUrl) {
      setReceiptPreviewUrl(selectedOrder.receiptImageDataUrl);
      return;
    }
    if (!selectedOrder.receiptStoragePath) {
      setReceiptPreviewUrl(null);
      return;
    }
    let alive = true;
    let objectUrl: string | null = null;
    fetch(apiUrl(`/api/admin/payments/${selectedOrder.id}/receipt`), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!alive || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setReceiptPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (alive) setReceiptPreviewUrl(null);
      });
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedOrder, token]);

  // First-run Admin Setup if no admin account exists yet
  if (meta?.needsAdminSetup && !isAdmin) {
    const handleClaim = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        const res = await fetch(apiUrl('/api/auth/admin-setup'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: setupName, email: setupEmail, password: setupPass }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.setupFailed);
        setSession(data.token as string, data.user as PublicUser);
        await refreshMeta();
        toast(t.setupSuccess, 'success');
      } catch (err) {
        toast(err instanceof Error ? err.message : t.setupFailed, 'error');
      }
    };

    return (
      <main className="mx-auto max-w-md px-4 sm:px-6 py-16">
        <div className="mk-card p-7 space-y-5">
          <div>
            <p className="text-xs font-mono font-bold uppercase text-[#6E737D]">
              {t.firstRunEyebrow}
            </p>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              {t.firstRunTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-600">{t.firstRunDesc}</p>
          </div>
          <form onSubmit={handleClaim} className="space-y-4">
            <input
              required
              placeholder={t.adminNamePlaceholder}
              value={setupName}
              onChange={(e) => setSetupName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <input
              required
              type="email"
              placeholder={t.adminEmailPlaceholder}
              value={setupEmail}
              onChange={(e) => setSetupEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder={t.adminPassPlaceholder}
              value={setupPass}
              onChange={(e) => setSetupPass(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] py-3 text-sm font-bold text-white cursor-pointer"
            >
              {t.initSuperAdmin}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!isAdmin || !user) {
    return (
      <main className="mx-auto max-w-xl px-4 sm:px-6 py-20 text-center">
        <div className="mk-card p-10 space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            {t.accessDeniedTitle}
          </h1>
          <p className="text-sm text-slate-600">{t.accessDeniedDesc}</p>
          <Link
            to="/auth"
            className="inline-block rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-2.5 text-sm font-bold text-white"
          >
            {t.signIn}
          </Link>
        </div>
      </main>
    );
  }

  // Actions
  const reviewPayment = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    try {
      await apiFetch(`/api/admin/payments/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ decision, note: payNote.trim() || undefined }),
      });
      setPayNote('');
      toast(`${t.toastPaymentUpdated}: ${adminStatusLabel(locale, decision)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastPaymentFailed, 'error');
    }
  };

  const revokeTelegram = async (userId: string) => {
    try {
      await apiFetch(`/api/admin/telegram/${userId}/revoke`, { method: 'PATCH' });
      toast(t.toastTgRevoked, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastTgRevokeFailed, 'error');
    }
  };

  const verifyBiz = async (id: string, status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await apiFetch(`/api/admin/businesses/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: bizNotes[id]?.trim() || undefined }),
      });
      toast(`${t.toastBizUpdated}: ${adminStatusLabel(locale, status)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastBizFailed, 'error');
    }
  };

  const moderateProd = async (id: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await apiFetch(`/api/admin/products/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: prodNotes[id]?.trim() || undefined }),
      });
      toast(`${t.toastProdUpdated}: ${adminStatusLabel(locale, status)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastProdFailed, 'error');
    }
  };

  const changeUserRole = async (targetUserId: string, role: string) => {
    try {
      await apiFetch(`/api/admin/users/${targetUserId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      toast(`${t.toastRoleUpdated}: ${adminRoleLabel(locale, role)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastRoleFailed, 'error');
    }
  };

  const reviewAd = async (id: string, status: 'ACTIVE' | 'REJECTED') => {
    try {
      await apiFetch(`/api/admin/ads/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast(`${t.toastAdUpdated}: ${adminStatusLabel(locale, status)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastAdFailed, 'error');
    }
  };

  const savePlan = async (planId: string) => {
    const d = planDrafts[planId];
    if (!d) return;
    try {
      await apiFetch(`/api/admin/plans/${planId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          priceUsdMonthly: Number(d.priceUsdMonthly),
          maxActiveProducts: Number(d.maxActiveProducts),
          trialDays: Number(d.trialDays),
          isActive: d.isActive,
        }),
      });
      await refreshMeta();
      await loadAdmin();
      toast(t.toastPlanSaved, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastPlanFailed, 'error');
    }
  };

  const saveAdFormat = async (fmtId: string) => {
    const d = adFmtDrafts[fmtId];
    if (!d) return;
    try {
      await apiFetch(`/api/admin/ad-formats/${fmtId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          priceUsdPerDay: Number(d.priceUsdPerDay),
          maxSlots: Number(d.maxSlots),
          isActive: d.isActive,
        }),
      });
      await refreshMeta();
      await loadAdmin();
      toast(t.toastAdFmtSaved, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastAdFmtFailed, 'error');
    }
  };

  const resolveReport = async (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    try {
      await apiFetch(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, resolutionNote: reportNotes[id]?.trim() || undefined }),
      });
      toast(`${t.toastReportUpdated}: ${adminStatusLabel(locale, status)}`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastReportFailed, 'error');
    }
  };

  const exportLedgerCsv = async () => {
    try {
      const headers = new Headers();
      if (token) headers.set('Authorization', `Bearer ${token}`);
      const res = await fetch(apiUrl('/api/admin/ledger/export'), { headers });
      if (!res.ok) throw new Error(t.toastCsvFailed);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bazarx-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast(t.toastCsvExported, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastCsvFailed, 'error');
    }
  };

  const syncRatesNow = async () => {
    setSyncingRates(true);
    try {
      await apiFetch('/api/admin/rates/sync', { method: 'POST' });
      await refreshMeta();
      await loadAdmin();
      toast(t.toastRatesSynced, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastRatesSyncFailed, 'error');
    } finally {
      setSyncingRates(false);
    }
  };

  const saveSettings = async (patch: Partial<SystemSettings>) => {
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await refreshMeta();
      await loadAdmin();
      toast(t.toastSettingsSaved, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : t.toastSettingsFailed, 'error');
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: t.tabOverview, icon: LayoutDashboard },
    { id: 'payments', label: t.tabPayments, count: overview?.stats.pendingPayments, icon: CreditCard },
    { id: 'telegram', label: t.tabTelegram, icon: Send },
    {
      id: 'verifications',
      label: t.tabVerifications,
      count: overview?.stats.pendingVerifications,
      icon: Building2,
    },
    {
      id: 'moderation',
      label: t.tabModeration,
      count: overview?.stats.pendingModeration,
      icon: Package,
    },
    { id: 'users', label: t.tabUsers, icon: Users },
    { id: 'ads', label: t.tabAds, count: overview?.stats.pendingAds, icon: Megaphone },
    { id: 'reports', label: t.tabReports, count: overview?.stats.openReports, icon: Flag },
    { id: 'ledger', label: t.tabLedger, icon: FileText },
    { id: 'settings', label: t.tabSettings, icon: Settings },
    { id: 'audit', label: t.tabAudit, icon: Activity },
  ];

  const ledgerFiltered = (overview?.financialLedger || []).filter(
    (l) => ledgerFilter === 'ALL' || l.status === ledgerFilter
  );
  const ledgerPaidTotal = ledgerFiltered
    .filter((l) => l.status === 'PAID')
    .reduce((acc, l) => acc + l.amountUsd, 0);
  const ledgerPendingTotal = ledgerFiltered
    .filter((l) => l.status === 'PENDING_MANUAL_REVIEW' || l.status === 'PENDING')
    .reduce((acc, l) => acc + l.amountUsd, 0);

  const tgModeLabel = (mode: NonNullable<typeof tgDiag>['mode']) => {
    if (mode === 'webhook') return t.tgModeWebhook;
    if (mode === 'polling') return t.tgModePolling;
    if (mode === 'idle') return t.tgModeIdle;
    return t.tgModeUnconfigured;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0">
          <div className="mk-card overflow-hidden lg:sticky lg:top-24">
            <div className="bg-[#111111] px-4 py-4 text-white">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                {t.consoleEyebrow}
              </p>
              <p className="font-display text-lg font-extrabold leading-tight mt-0.5">
                {t.consoleTitle}
              </p>
              <p className="font-mono text-[11px] text-white/85 mt-1 truncate" title={user.email}>
                {adminRoleLabel(locale, user.role)} · {user.email}
              </p>
            </div>
            <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar p-2 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#111111] hover:bg-[#2a2a2e] text-white'
                        : 'text-slate-700 hover:bg-[#F0F1F4] hover:text-[#111111]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {item.label}
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`rounded-lg px-1.5 py-0.5 font-mono tabular-nums text-[10px] ${
                          active
                            ? 'bg-white/25 text-white'
                            : 'bg-[#FF3B30]/[0.1] text-[#FF3B30] font-bold'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <button
              type="button"
              onClick={() => {
                loadAdmin();
                loadTelegramDiagnostics();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-black/30 hover:text-[#111111] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              {t.refresh}
            </button>
          </div>

          {/* 1. OVERVIEW */}
          {tab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: t.kpiUsers, value: overview.stats.totalUsers },
                  { label: t.kpiTgVerified, value: overview.stats.verifiedTelegramUsers },
                  {
                    label: t.kpiVerifiedStores,
                    value: `${overview.stats.verifiedStores}/${overview.stats.totalStores}`,
                  },
                  {
                    label: t.kpiPendingBiz,
                    value: overview.stats.pendingVerifications,
                    highlight: overview.stats.pendingVerifications > 0,
                  },
                  {
                    label: t.kpiPendingReceipts,
                    value: overview.stats.pendingPayments,
                    highlight: overview.stats.pendingPayments > 0,
                  },
                  { label: t.kpiAwaitingTransfer, value: overview.stats.awaitingTransfers },
                  {
                    label: t.kpiPaidRevenue,
                    value: `$${overview.stats.paidRevenueUsd.toFixed(2)}`,
                  },
                  {
                    label: t.kpiPendingSkus,
                    value: overview.stats.pendingModeration,
                    highlight: overview.stats.pendingModeration > 0,
                  },
                  {
                    label: t.kpiPendingAds,
                    value: overview.stats.pendingAds,
                    highlight: overview.stats.pendingAds > 0,
                  },
                  {
                    label: t.kpiOpenReports,
                    value: overview.stats.openReports,
                    highlight: overview.stats.openReports > 0,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-neutral-200 bg-white p-4">
                    <p className="text-[11px] uppercase tracking-wide text-neutral-500">
                      {kpi.label}
                    </p>
                    <p
                      className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
                        kpi.highlight ? 'text-amber-800' : 'text-neutral-950'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-neutral-200 bg-white overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3">
                  <h2 className="font-display text-sm font-bold text-neutral-950">
                    {t.healthTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={syncRatesNow}
                    disabled={syncingRates}
                    className="inline-flex items-center gap-1.5 border border-neutral-950 px-3 py-1 text-xs font-medium hover:bg-neutral-950 hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3 w-3 ${syncingRates ? 'animate-spin' : ''}`} />
                    {t.syncRatesBtn}
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-neutral-100 font-mono">
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500 w-56">{t.healthRates}</td>
                      <td className="px-4 py-2.5 tabular-nums text-neutral-950">
                        1 USD = {overview.settings.usdToUzs} UZS · {overview.settings.usdToTjs} TJS ·
                        1 TJS = {overview.settings.uzsPerTjs} UZS
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {overview.settings.exchangeRateSource}{' '}
                        {overview.settings.exchangeRateDate
                          ? `(${overview.settings.exchangeRateDate})`
                          : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">{t.healthTelegram}</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.telegram?.botConfigured
                          ? `${t.configured} (@${overview.integrations.telegram.botUsername || 'bot'})`
                          : `${t.missing} TELEGRAM_BOT_TOKEN`}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {t.webhookSecretLabel}:{' '}
                        {overview.integrations.telegram?.webhookSecretConfigured ? t.yes : t.no} ·{' '}
                        {t.moderatorsLabel}: {overview.integrations.telegram?.moderatorCount ?? 0}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">{t.healthAlifCard}</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.telegram?.alifCardConfigured
                          ? overview.integrations.telegram.alifCardMask
                          : `${t.notConfigured} (ALIF_CARD_NUMBER)`}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {overview.integrations.telegram?.alifCardHolder || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">{t.healthGemini}</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.geminiConfigured
                          ? `${t.configured} (${t.advisoryOnly})`
                          : `${t.missing} GEMINI_API_KEY`}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {t.ocrEnabledLabel}: {overview.settings.aiReceiptOcrEnabled ? t.yes : t.no}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">{t.healthSessionEnv}</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        SESSION_SECRET:{' '}
                        {overview.integrations.sessionSecretFromEnv
                          ? t.envSource
                          : t.ephemeralFallback}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        ADMIN_EMAIL/PASSCODE:{' '}
                        {overview.integrations.adminEnvConfigured ? t.envSource : t.dbOnly}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. PAYMENTS & ANTI-FRAUD */}
          {tab === 'payments' && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={paySearch}
                    onChange={(e) => {
                      setPaySearch(e.target.value);
                      setPayPage(1);
                    }}
                    placeholder={t.searchPayPlaceholder}
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={payFilter}
                  onChange={(e) => {
                    setPayFilter(e.target.value);
                    setPayPage(1);
                  }}
                  className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                >
                  <option value="ALL">
                    {t.filterAll} ({overview.paymentOrders.length})
                  </option>
                  <option value="AWAITING_REVIEW">
                    {adminStatusLabel(locale, 'AWAITING_REVIEW')}
                  </option>
                  <option value="AWAITING_TRANSFER">
                    {adminStatusLabel(locale, 'AWAITING_TRANSFER')}
                  </option>
                  <option value="APPROVED">{adminStatusLabel(locale, 'APPROVED')}</option>
                  <option value="REJECTED">{adminStatusLabel(locale, 'REJECTED')}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div
                  className={`${
                    selectedOrder ? 'xl:col-span-7' : 'xl:col-span-12'
                  } overflow-x-auto border border-neutral-200 bg-white`}
                >
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-4 py-3">{t.colOrder}</th>
                        <th className="px-4 py-3">{t.colStore}</th>
                        <th className="px-4 py-3 text-right">{t.colExactTjs}</th>
                        <th className="px-4 py-3 text-right">{t.colRisk}</th>
                        <th className="px-4 py-3">{t.colStatus}</th>
                        <th className="px-4 py-3 text-right">{t.colInspect}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredOrders
                        .slice((payPage - 1) * ADMIN_PAGE_SIZE, payPage * ADMIN_PAGE_SIZE)
                        .map((o) => {
                        const store = storeById.get(o.storeId);
                        const isSelected = o.id === selectedOrderId;
                        return (
                          <tr
                            key={o.id}
                            onClick={() => {
                              setSelectedOrderId(o.id);
                              setPayNote(o.reviewNote || '');
                            }}
                            className={`cursor-pointer ${
                              isSelected ? 'bg-neutral-100' : 'hover:bg-neutral-50'
                            }`}
                          >
                            <td className="px-4 py-3 font-mono font-semibold">{o.orderCode}</td>
                            <td className="px-4 py-3">
                              <div className="text-neutral-950 font-medium">
                                {store?.name || o.storeId}
                              </div>
                              <div className="text-[11px] font-mono text-neutral-500">
                                {adminStatusLabel(locale, o.purpose)}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                              {o.exactAmountTjs.toFixed(2)}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono tabular-nums font-semibold ${
                                o.fraudScore >= 60
                                  ? 'text-red-700'
                                  : o.fraudScore >= 25
                                    ? 'text-amber-800'
                                    : 'text-teal-800'
                              }`}
                            >
                              {o.fraudScore}/100
                            </td>
                            <td className="px-4 py-3 font-mono">
                              {adminStatusLabel(locale, o.status)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono underline text-neutral-700">
                              {t.reviewAction}
                            </td>
                          </tr>
                        );
                      })}
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-neutral-500">
                            {t.emptyPayments}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    page={payPage}
                    totalPages={Math.max(1, Math.ceil(filteredOrders.length / ADMIN_PAGE_SIZE))}
                    totalItems={filteredOrders.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    locale={locale}
                    onPageChange={setPayPage}
                    scrollToTop={false}
                    className="px-4 pb-4 border-t border-neutral-100"
                  />
                </div>

                {selectedOrder && (
                  <div className="xl:col-span-5 border border-neutral-300 bg-white p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-3">
                      <div>
                        <p className="font-mono text-xs text-neutral-500">
                          {adminStatusLabel(locale, selectedOrder.purpose)} ·{' '}
                          {adminStatusLabel(locale, selectedOrder.status)}
                        </p>
                        <h3 className="font-display text-lg font-bold font-mono text-neutral-950">
                          {selectedOrder.orderCode}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(null)}
                        className="text-neutral-500 hover:text-neutral-950 cursor-pointer"
                        aria-label={t.closeReviewAria}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {receiptPreviewUrl ? (
                      <div className="border border-neutral-200 bg-neutral-50 p-2">
                        <img
                          src={receiptPreviewUrl}
                          alt={`${t.receiptAlt} ${selectedOrder.orderCode}`}
                          className="w-full max-h-72 object-contain"
                        />
                      </div>
                    ) : selectedOrder.receiptSentToTelegram ? (
                      <div className="border border-emerald-200 bg-emerald-50 p-5 text-center text-xs text-emerald-900 space-y-1">
                        <p className="font-semibold">Чек отправлен напрямую в Telegram модераторам</p>
                        <p className="text-[11px] opacity-80">
                          Изображение чека не сохраняется в Firebase Storage — хранится только SHA-256 хеш для защиты от дубликатов.
                        </p>
                      </div>
                    ) : (
                      <div className="border border-neutral-200 bg-neutral-50 p-6 text-center text-xs text-neutral-500">
                        {t.noReceiptImage}
                      </div>
                    )}

                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5 tabular-nums">
                        <span className="text-neutral-500">{t.expectedExactTjs}</span>
                        <span className="font-bold text-neutral-950">
                          {selectedOrder.exactAmountTjs.toFixed(2)} TJS
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5 tabular-nums">
                        <span className="text-neutral-500">{t.ocrExtractedAmount}</span>
                        <span
                          className={
                            typeof selectedOrder.ocrAnalysis?.extractedAmount === 'number' &&
                            Math.abs(
                              selectedOrder.ocrAnalysis.extractedAmount -
                                selectedOrder.exactAmountTjs
                            ) > 0.02
                              ? 'font-bold text-red-700'
                              : 'text-neutral-950'
                          }
                        >
                          {selectedOrder.ocrAnalysis?.extractedAmount != null
                            ? `${selectedOrder.ocrAnalysis.extractedAmount} ${
                                selectedOrder.ocrAnalysis.extractedCurrency || 'TJS'
                              }`
                            : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">{t.claimedOcrTxId}</span>
                        <span className="text-neutral-950">
                          {selectedOrder.claimedTxId || '—'} /{' '}
                          {selectedOrder.ocrAnalysis?.extractedTxId || '—'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">{t.ownerTelegram}</span>
                        <span
                          className={
                            userById.get(selectedOrder.userId)?.telegramVerified
                              ? 'text-teal-800'
                              : 'text-amber-800'
                          }
                        >
                          {userById.get(selectedOrder.userId)?.telegramVerified
                            ? `${t.verified} (${userById.get(selectedOrder.userId)?.telegramPhone})`
                            : t.unverified}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">{t.receiptSha256}</span>
                        <span
                          className="text-neutral-700 truncate max-w-[180px]"
                          title={selectedOrder.receiptSha256}
                        >
                          {typeof selectedOrder.receiptSha256 === 'string' && selectedOrder.receiptSha256
                            ? `${selectedOrder.receiptSha256.slice(0, 16)}…`
                            : '—'}
                        </span>
                      </div>
                    </div>

                    {selectedOrder.fraudFlags.length > 0 && (
                      <div className="border border-amber-300 bg-amber-50 p-3 space-y-1 text-xs">
                        <p className="inline-flex items-center gap-1.5 font-semibold text-amber-950">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t.fraudFlagsTitle} ({t.colRisk}: {selectedOrder.fraudScore}/100)
                        </p>
                        <p className="font-mono text-[11px] text-amber-900">
                          {selectedOrder.fraudFlags.join(' · ')}
                        </p>
                      </div>
                    )}

                    {selectedOrder.ocrAnalysis && (
                      <div className="border border-neutral-200 bg-neutral-50 p-3 text-xs space-y-1">
                        <p className="font-semibold text-neutral-950">
                          {t.advisoryOcrNote} ({t.confidenceLabel}{' '}
                          {Math.round(selectedOrder.ocrAnalysis.confidence * 100)}%)
                        </p>
                        <p className="text-neutral-700">{selectedOrder.ocrAnalysis.summary}</p>
                        {selectedOrder.ocrAnalysis.manipulationHints.length > 0 && (
                          <p className="text-red-700 font-mono text-[11px]">
                            {t.hintsLabel}:{' '}
                            {selectedOrder.ocrAnalysis.manipulationHints.join('; ')}
                          </p>
                        )}
                      </div>
                    )}

                    {(selectedOrder.status === 'AWAITING_REVIEW' ||
                      selectedOrder.status === 'AWAITING_TRANSFER') && (
                      <div className="space-y-3 pt-2 border-t border-neutral-200">
                        <input
                          value={payNote}
                          onChange={(e) => setPayNote(e.target.value)}
                          placeholder={t.moderatorNoteOptional}
                          className="w-full border border-neutral-300 px-3 py-2 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => reviewPayment(selectedOrder.id, 'APPROVED')}
                            className="bg-teal-800 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-900 cursor-pointer"
                          >
                            {t.approveActivate}
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewPayment(selectedOrder.id, 'REJECTED')}
                            className="border border-red-700 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-700 hover:text-white cursor-pointer"
                          >
                            {t.reject}
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedOrder.reviewedBy && (
                      <p className="text-[11px] font-mono text-neutral-500">
                        {t.reviewedByPrefix} {selectedOrder.reviewedBy} {t.viaChannel}{' '}
                        {selectedOrder.reviewedByChannel}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. TELEGRAM DIAGNOSTICS & VERIFICATIONS */}
          {tab === 'telegram' && overview && (
            <div className="space-y-5">
              {/* Live Bot Diagnostics Card */}
              <div className="mk-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-display text-base font-extrabold text-slate-900">
                      {t.tgDiagTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{t.tgDiagDesc}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={loadTelegramDiagnostics}
                      disabled={tgDiagLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-black/30 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${tgDiagLoading ? 'animate-spin' : ''}`}
                      />
                      {t.checkBot}
                    </button>
                    {(user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && (
                      <button
                        type="button"
                        onClick={handleRegisterWebhook}
                        disabled={tgRegistering || !tgDiag?.botConfigured}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {tgRegistering ? t.registeringWebhook : t.registerWebhook}
                      </button>
                    )}
                  </div>
                </div>

                {tgDiag && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">{t.tgBotIdentity}</p>
                      <p
                        className={`mt-1 font-bold ${
                          tgDiag.botOk ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {tgDiag.botOk ? `@${tgDiag.botUsername || 'bot'}` : t.tgOffline}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">{t.tgDeliveryMode}</p>
                      <p
                        className={`mt-1 font-bold ${
                          tgDiag.mode === 'webhook' || tgDiag.mode === 'polling'
                            ? 'text-[#0F8A43]'
                            : 'text-amber-800'
                        }`}
                      >
                        {tgModeLabel(tgDiag.mode)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">{t.tgPendingUpdates}</p>
                      <p className="mt-1 font-bold text-slate-900 tabular-nums">
                        {tgDiag.pendingUpdateCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">{t.tgSecretMods}</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {tgDiag.webhookSecretConfigured ? t.tgSecOk : t.tgSecNo} ·{' '}
                        {tgDiag.moderatorCount} {t.tgModCount}
                      </p>
                    </div>
                  </div>
                )}

                {tgDiag?.webhookUrl ? (
                  <p className="text-xs font-mono text-slate-600 break-all bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                    {t.tgWebhookUrlLabel}:{' '}
                    <strong className="text-slate-900">{tgDiag.webhookUrl}</strong>
                  </p>
                ) : (
                  tgDiag?.suggestedWebhookUrl && (
                    <p className="text-xs font-mono text-slate-600 break-all bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                      {t.tgSuggestedWebhookLabel}:{' '}
                      <strong className="text-slate-900">{tgDiag.suggestedWebhookUrl}</strong>
                    </p>
                  )
                )}

                {tgDiag?.mode === 'idle' && tgDiag.botConfigured && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                    {t.tgModeHintIdle}
                  </div>
                )}

                {(tgDiag?.lastErrorMessage || tgDiag?.lastPollError) && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-mono text-amber-950 space-y-1">
                    {tgDiag.lastErrorMessage && (
                      <p>
                        {t.tgBotErrorLabel}: {tgDiag.lastErrorMessage}
                      </p>
                    )}
                    {tgDiag.lastPollError && (
                      <p>
                        {t.tgPollErrorLabel}: {tgDiag.lastPollError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mk-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 uppercase text-slate-500 font-bold">
                      <tr>
                        <th className="px-4 py-3">{t.colUser}</th>
                        <th className="px-4 py-3">{t.colPhoneCountry}</th>
                        <th className="px-4 py-3">{t.colUsername}</th>
                        <th className="px-4 py-3">{t.colAttempts}</th>
                        <th className="px-4 py-3">{t.colStatus}</th>
                        <th className="px-4 py-3">{t.colCreated}</th>
                        <th className="px-4 py-3 text-right">{t.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.telegramVerifications.map((v) => {
                        const owner = userById.get(v.userId);
                        return (
                          <tr key={v.id}>
                            <td className="px-4 py-3 font-mono">{owner?.email || v.userId}</td>
                            <td className="px-4 py-3 font-mono">
                              {v.phone} ({v.country})
                            </td>
                            <td className="px-4 py-3 font-mono">
                              {v.username ? `@${v.username}` : '—'}
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums">
                              {v.attempts}/{v.maxAttempts}
                            </td>
                            <td className="px-4 py-3 font-mono">
                              {adminStatusLabel(locale, v.status)}
                            </td>
                            <td className="px-4 py-3 font-mono whitespace-nowrap">
                              {formatDate(v.createdAt, locale)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {owner?.telegramVerified && (
                                <button
                                  type="button"
                                  onClick={() => revokeTelegram(v.userId)}
                                  className="underline text-rose-700 font-bold cursor-pointer"
                                >
                                  {t.revoke}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {overview.telegramVerifications.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                            {t.emptyTgSessions}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. BUSINESS VERIFICATION */}
          {tab === 'verifications' && overview && (
            <div className="overflow-x-auto border border-neutral-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                  <tr>
                    <th className="px-4 py-3">{t.colLegalEntity}</th>
                    <th className="px-4 py-3">{t.colRegLocation}</th>
                    <th className="px-4 py-3">{t.colOwnerTg}</th>
                    <th className="px-4 py-3">{t.colStatus}</th>
                    <th className="px-4 py-3">{t.colNote}</th>
                    <th className="px-4 py-3 text-right">{t.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {overview.businesses
                    .slice((bizPage - 1) * ADMIN_PAGE_SIZE, bizPage * ADMIN_PAGE_SIZE)
                    .map((b) => {
                    const owner = userById.get(b.ownerUserId);
                    return (
                      <tr key={b.id}>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-neutral-950">{b.legalName}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200">
                              {b.accountType === 'INDIVIDUAL'
                                ? 'Физлицо'
                                : `Компания${b.companyForm ? ` · ${b.companyForm}` : ''}`}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-neutral-500">
                            {b.contactPhone}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {b.registrationNumber} · {b.country} · {b.city}
                        </td>
                        <td
                          className={`px-4 py-3 font-mono ${
                            owner?.telegramVerified ? 'text-teal-800' : 'text-neutral-500'
                          }`}
                        >
                          {owner?.telegramVerified
                            ? `${t.verified} (${owner.telegramCountry})`
                            : t.unverified}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {adminStatusLabel(locale, b.verificationStatus)}
                        </td>
                        <td className="px-4 py-3">
                          <input
                            value={bizNotes[b.id] ?? b.verificationNote ?? ''}
                            onChange={(e) =>
                              setBizNotes((p) => ({ ...p, [b.id]: e.target.value }))
                            }
                            placeholder={t.notePlaceholder}
                            className="w-36 border border-neutral-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => verifyBiz(b.id, 'VERIFIED')}
                            className="underline text-teal-800 cursor-pointer"
                          >
                            {t.verifyBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyBiz(b.id, 'REJECTED')}
                            className="underline text-amber-800 cursor-pointer"
                          >
                            {t.reject}
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyBiz(b.id, 'SUSPENDED')}
                            className="underline text-red-700 cursor-pointer"
                          >
                            {t.suspendBtn}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {overview.businesses.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-neutral-500">
                        {t.emptyBusinesses}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <Pagination
                page={bizPage}
                totalPages={Math.max(1, Math.ceil(overview.businesses.length / ADMIN_PAGE_SIZE))}
                totalItems={overview.businesses.length}
                pageSize={ADMIN_PAGE_SIZE}
                locale={locale}
                onPageChange={setBizPage}
                scrollToTop={false}
                className="px-4 pb-4 border-t border-neutral-100"
              />
            </div>
          )}

          {/* 5. PRODUCT MODERATION */}
          {tab === 'moderation' && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={prodSearch}
                    onChange={(e) => {
                      setProdSearch(e.target.value);
                      setProdPage(1);
                    }}
                    placeholder={t.searchProdPlaceholder}
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={prodFilter}
                  onChange={(e) => {
                    setProdFilter(e.target.value);
                    setProdPage(1);
                  }}
                  className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                >
                  <option value="ALL">{t.filterAll}</option>
                  <option value="PENDING_MANUAL_REVIEW">
                    {adminStatusLabel(locale, 'PENDING_MANUAL_REVIEW')}
                  </option>
                  <option value="PENDING_AI_REVIEW">
                    {adminStatusLabel(locale, 'PENDING_AI_REVIEW')}
                  </option>
                  <option value="APPROVED">{adminStatusLabel(locale, 'APPROVED')}</option>
                  <option value="REJECTED">{adminStatusLabel(locale, 'REJECTED')}</option>
                  <option value="SUSPENDED">{adminStatusLabel(locale, 'SUSPENDED')}</option>
                </select>
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colSku}</th>
                      <th className="px-4 py-3">{t.colProduct}</th>
                      <th className="px-4 py-3">{t.colStatus}</th>
                      <th className="px-4 py-3">{t.colAiNote}</th>
                      <th className="px-4 py-3 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {(() => {
                      const rows = overview.products
                        .filter((p) => prodFilter === 'ALL' || p.moderationStatus === prodFilter)
                        .filter((p) => {
                          const q = prodSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            p.sku.toLowerCase().includes(q) ||
                            p.brand.toLowerCase().includes(q) ||
                            p.translations.ru.title.toLowerCase().includes(q)
                          );
                        });
                      if (rows.length === 0) {
                        return (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-neutral-500">
                              {t.emptyProducts}
                            </td>
                          </tr>
                        );
                      }
                      const pageRows = rows.slice(
                        (prodPage - 1) * ADMIN_PAGE_SIZE,
                        prodPage * ADMIN_PAGE_SIZE
                      );
                      return pageRows.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono">{p.sku}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-neutral-950">
                              {p.translations.ru.title}
                            </div>
                            <div className="font-mono text-[11px] text-neutral-500 tabular-nums">
                              {p.brand} · {p.price} {p.currency}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {adminStatusLabel(locale, p.moderationStatus)}
                          </td>
                          <td className="px-4 py-3 space-y-1">
                            <p className="text-[11px] text-neutral-500 max-w-xs truncate">
                              {p.aiModerationNote || '—'}
                            </p>
                            <input
                              value={prodNotes[p.id] ?? p.manualModerationNote ?? ''}
                              onChange={(e) =>
                                setProdNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder={t.modNotePlaceholder}
                              className="w-40 border border-neutral-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => moderateProd(p.id, 'APPROVED')}
                              className="underline text-teal-800 cursor-pointer"
                            >
                              {t.approveBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => moderateProd(p.id, 'REJECTED')}
                              className="underline text-amber-800 cursor-pointer"
                            >
                              {t.reject}
                            </button>
                            <button
                              type="button"
                              onClick={() => moderateProd(p.id, 'SUSPENDED')}
                              className="underline text-red-700 cursor-pointer"
                            >
                              {t.suspendBtn}
                            </button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
                {(() => {
                  const totalFilteredProducts = overview.products
                    .filter((p) => prodFilter === 'ALL' || p.moderationStatus === prodFilter)
                    .filter((p) => {
                      const q = prodSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        p.sku.toLowerCase().includes(q) ||
                        p.brand.toLowerCase().includes(q) ||
                        p.translations.ru.title.toLowerCase().includes(q)
                      );
                    }).length;
                  return (
                    <Pagination
                      page={prodPage}
                      totalPages={Math.max(1, Math.ceil(totalFilteredProducts / ADMIN_PAGE_SIZE))}
                      totalItems={totalFilteredProducts}
                      pageSize={ADMIN_PAGE_SIZE}
                      locale={locale}
                      onPageChange={setProdPage}
                      scrollToTop={false}
                      className="px-4 pb-4 border-t border-neutral-100"
                    />
                  );
                })()}
              </div>
            </div>
          )}

          {/* 6. USERS & RBAC ROLES */}
          {tab === 'users' && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setUserPage(1);
                    }}
                    placeholder={t.searchUserPlaceholder}
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                {!isSuperAdmin && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {t.onlySuperAdminNote}
                  </p>
                )}
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colUser}</th>
                      <th className="px-4 py-3">{t.colTelegram}</th>
                      <th className="px-4 py-3">{t.colRegion}</th>
                      <th className="px-4 py-3">{t.colRole}</th>
                      <th className="px-4 py-3">{t.colJoined}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {(() => {
                      const rows = overview.users.filter((u) => {
                        const q = userSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)
                        );
                      });
                      if (rows.length === 0) {
                        return (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-neutral-500">
                              {t.emptyUsers}
                            </td>
                          </tr>
                        );
                      }
                      return rows
                        .slice((userPage - 1) * ADMIN_PAGE_SIZE, userPage * ADMIN_PAGE_SIZE)
                        .map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3">
                            <div className="font-medium text-neutral-950">{u.name}</div>
                            <div className="font-mono text-[11px] text-neutral-500">{u.email}</div>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {u.telegramVerified ? (
                              <span className="inline-flex items-center gap-1 text-teal-800">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {u.telegramPhone}
                              </span>
                            ) : (
                              <span className="text-neutral-400">{t.unverified}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {u.preferredCountry} · {u.preferredCity}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              disabled={!isSuperAdmin || u.id === user.id}
                              onChange={(e) => changeUserRole(u.id, e.target.value)}
                              className="border border-neutral-300 bg-white px-2 py-1 font-mono text-xs disabled:opacity-50"
                            >
                              {ALL_ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {adminRoleLabel(locale, r)}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 font-mono whitespace-nowrap">
                            {formatDate(u.createdAt, locale)}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
                {(() => {
                  const totalFilteredUsers = overview.users.filter((u) => {
                    const q = userSearch.trim().toLowerCase();
                    if (!q) return true;
                    return u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q);
                  }).length;
                  return (
                    <Pagination
                      page={userPage}
                      totalPages={Math.max(1, Math.ceil(totalFilteredUsers / ADMIN_PAGE_SIZE))}
                      totalItems={totalFilteredUsers}
                      pageSize={ADMIN_PAGE_SIZE}
                      locale={locale}
                      onPageChange={setUserPage}
                      scrollToTop={false}
                      className="px-4 pb-4 border-t border-neutral-100"
                    />
                  );
                })()}
              </div>
            </div>
          )}

          {/* 7. ADS & LIVE PRICING EDITORS */}
          {tab === 'ads' && overview && (
            <div className="space-y-6">
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <div className="border-b border-neutral-200 px-4 py-3 font-display text-sm font-bold">
                  {t.adQueueTitle}
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colFormat}</th>
                      <th className="px-4 py-3">{t.colStore}</th>
                      <th className="px-4 py-3">{t.colDates}</th>
                      <th className="px-4 py-3 text-right">{t.colUsd}</th>
                      <th className="px-4 py-3">{t.colStatus}</th>
                      <th className="px-4 py-3 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.adBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-mono">{b.formatId}</td>
                        <td className="px-4 py-3">
                          {storeById.get(b.storeId)?.name || b.storeId}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums">
                          {b.startDate} → {b.endDate}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          ${b.totalPriceUsd}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {adminStatusLabel(locale, b.status)}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => reviewAd(b.id, 'ACTIVE')}
                            className="underline text-teal-800 cursor-pointer"
                          >
                            {t.activateBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewAd(b.id, 'REJECTED')}
                            className="underline text-red-700 cursor-pointer"
                          >
                            {t.reject}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {overview.adBookings.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                          {t.emptyAds}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="border border-neutral-200 bg-white overflow-x-auto">
                  <div className="border-b border-neutral-200 px-4 py-3 flex items-center gap-2 font-display text-sm font-bold">
                    <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
                    {t.plansEditorTitle}
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-3 py-2.5">{t.colCode}</th>
                        <th className="px-3 py-2.5">{t.colPerMonth}</th>
                        <th className="px-3 py-2.5">{t.colMaxSku}</th>
                        <th className="px-3 py-2.5">{t.colTrial}</th>
                        <th className="px-3 py-2.5 text-right">{t.colSave}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-mono">
                      {overview.plans.map((p) => {
                        const d = planDrafts[p.id];
                        if (!d) return null;
                        return (
                          <tr key={p.id}>
                            <td className="px-3 py-2 font-semibold">{p.code}</td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={0}
                                value={d.priceUsdMonthly}
                                onChange={(e) =>
                                  setPlanDrafts((prev) => ({
                                    ...prev,
                                    [p.id]: { ...d, priceUsdMonthly: e.target.value },
                                  }))
                                }
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={1}
                                value={d.maxActiveProducts}
                                onChange={(e) =>
                                  setPlanDrafts((prev) => ({
                                    ...prev,
                                    [p.id]: { ...d, maxActiveProducts: e.target.value },
                                  }))
                                }
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={0}
                                value={d.trialDays}
                                onChange={(e) =>
                                  setPlanDrafts((prev) => ({
                                    ...prev,
                                    [p.id]: { ...d, trialDays: e.target.value },
                                  }))
                                }
                                className="w-16 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button
                                type="button"
                                onClick={() => savePlan(p.id)}
                                className="underline text-teal-800 cursor-pointer"
                              >
                                {t.saveBtn}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="border border-neutral-200 bg-white overflow-x-auto">
                  <div className="border-b border-neutral-200 px-4 py-3 flex items-center gap-2 font-display text-sm font-bold">
                    <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
                    {t.adFormatsEditorTitle}
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-3 py-2.5">{t.colFormatId}</th>
                        <th className="px-3 py-2.5">{t.colPerDay}</th>
                        <th className="px-3 py-2.5">{t.colSlots}</th>
                        <th className="px-3 py-2.5 text-right">{t.colSave}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-mono">
                      {overview.adFormats.map((f) => {
                        const d = adFmtDrafts[f.id];
                        if (!d) return null;
                        return (
                          <tr key={f.id}>
                            <td className="px-3 py-2 font-semibold">{f.id}</td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={0}
                                value={d.priceUsdPerDay}
                                onChange={(e) =>
                                  setAdFmtDrafts((prev) => ({
                                    ...prev,
                                    [f.id]: { ...d, priceUsdPerDay: e.target.value },
                                  }))
                                }
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={1}
                                value={d.maxSlots}
                                onChange={(e) =>
                                  setAdFmtDrafts((prev) => ({
                                    ...prev,
                                    [f.id]: { ...d, maxSlots: e.target.value },
                                  }))
                                }
                                className="w-16 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button
                                type="button"
                                onClick={() => saveAdFormat(f.id)}
                                className="underline text-teal-800 cursor-pointer"
                              >
                                {t.saveBtn}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8. REPORTS */}
          {tab === 'reports' && overview && (
            <div className="space-y-4">
              <select
                value={reportFilter}
                onChange={(e) => setReportFilter(e.target.value)}
                className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
              >
                <option value="ALL">{t.filterAll}</option>
                <option value="OPEN">{adminStatusLabel(locale, 'OPEN')}</option>
                <option value="RESOLVED">{adminStatusLabel(locale, 'RESOLVED')}</option>
                <option value="DISMISSED">{adminStatusLabel(locale, 'DISMISSED')}</option>
              </select>
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colTarget}</th>
                      <th className="px-4 py-3">{t.colReasonDetails}</th>
                      <th className="px-4 py-3">{t.colStatus}</th>
                      <th className="px-4 py-3">{t.colResolutionNote}</th>
                      <th className="px-4 py-3 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {(() => {
                      const rows = overview.reports.filter(
                        (r) => reportFilter === 'ALL' || r.status === reportFilter
                      );
                      if (rows.length === 0) {
                        return (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-neutral-500">
                              {t.emptyReports}
                            </td>
                          </tr>
                        );
                      }
                      return rows.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-mono">{r.targetType}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-neutral-950">{r.reason}</div>
                            <div className="text-neutral-500 max-w-xs truncate">{r.details}</div>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {adminStatusLabel(locale, r.status)}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              value={reportNotes[r.id] ?? r.resolutionNote ?? ''}
                              onChange={(e) =>
                                setReportNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                              }
                              placeholder={t.notePlaceholder}
                              className="w-36 border border-neutral-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => resolveReport(r.id, 'RESOLVED')}
                              className="underline text-teal-800 cursor-pointer"
                            >
                              {t.resolveBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => resolveReport(r.id, 'DISMISSED')}
                              className="underline text-neutral-500 cursor-pointer"
                            >
                              {t.dismissBtn}
                            </button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. FINANCIAL LEDGER & CSV EXPORT */}
          {tab === 'ledger' && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <select
                    value={ledgerFilter}
                    onChange={(e) => {
                      setLedgerFilter(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                  >
                    <option value="ALL">{t.filterAll}</option>
                    <option value="PAID">{adminStatusLabel(locale, 'PAID')}</option>
                    <option value="PENDING_MANUAL_REVIEW">
                      {adminStatusLabel(locale, 'PENDING_MANUAL_REVIEW')}
                    </option>
                    <option value="REJECTED">{adminStatusLabel(locale, 'REJECTED')}</option>
                  </select>
                  <div className="flex gap-5 text-xs font-mono tabular-nums text-neutral-700">
                    <span>
                      {t.paidTotalLabel}:{' '}
                      <strong className="text-teal-800">${ledgerPaidTotal.toFixed(2)}</strong>
                    </span>
                    <span>
                      {t.pendingTotalLabel}:{' '}
                      <strong className="text-amber-800">${ledgerPendingTotal.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportLedgerCsv}
                  className="inline-flex items-center gap-2 bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.exportCsv}
                </button>
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colDate}</th>
                      <th className="px-4 py-3">{t.colRef}</th>
                      <th className="px-4 py-3">{t.colType}</th>
                      <th className="px-4 py-3">{t.colDescription}</th>
                      <th className="px-4 py-3 text-right">{t.colUsd}</th>
                      <th className="px-4 py-3 text-right">{t.colTjs}</th>
                      <th className="px-4 py-3">{t.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {ledgerFiltered
                      .slice((ledgerPage - 1) * ADMIN_PAGE_SIZE, ledgerPage * ADMIN_PAGE_SIZE)
                      .map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-mono whitespace-nowrap">
                          {formatDate(l.createdAt, locale)}
                        </td>
                        <td className="px-4 py-3 font-mono">{l.referenceId}</td>
                        <td className="px-4 py-3 font-mono">
                          {adminStatusLabel(locale, l.type)}
                        </td>
                        <td className="px-4 py-3">{l.description}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          ${l.amountUsd.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {l.amountTjs != null ? l.amountTjs.toFixed(2) : '—'}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {adminStatusLabel(locale, l.status)}
                        </td>
                      </tr>
                    ))}
                    {ledgerFiltered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-neutral-500">
                          {t.emptyLedger}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <Pagination
                  page={ledgerPage}
                  totalPages={Math.max(1, Math.ceil(ledgerFiltered.length / ADMIN_PAGE_SIZE))}
                  totalItems={ledgerFiltered.length}
                  pageSize={ADMIN_PAGE_SIZE}
                  locale={locale}
                  onPageChange={setLedgerPage}
                  scrollToTop={false}
                  className="px-4 pb-4 border-t border-neutral-100"
                />
              </div>
            </div>
          )}

          {/* 10. SETTINGS & FRANKFURTER V2 RATES */}
          {tab === 'settings' && overview && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border border-neutral-200 bg-white p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-neutral-950">
                      {t.ratesCardTitle}
                    </h2>
                    <p className="text-xs text-neutral-500 font-mono mt-1">
                      {t.sourceLabel}: {overview.settings.exchangeRateSource}
                      {overview.settings.exchangeRateDate
                        ? ` · ${overview.settings.exchangeRateDate}`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={syncRatesNow}
                    disabled={syncingRates}
                    className="inline-flex items-center gap-1.5 bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncingRates ? 'animate-spin' : ''}`} />
                    {t.syncNow}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      {t.manualUzsPerTjs}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={uzsRateDraft}
                      onChange={(e) => setUzsRateDraft(e.target.value)}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      {t.manualUsdToTjs}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={usdTjsDraft}
                      onChange={(e) => setUsdTjsDraft(e.target.value)}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    saveSettings({
                      uzsPerTjs: Number(uzsRateDraft),
                      usdToTjs: Number(usdTjsDraft),
                    })
                  }
                  className="border border-neutral-950 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-950 hover:text-white cursor-pointer"
                >
                  {t.saveManualRates}
                </button>
              </div>

              <div className="border border-neutral-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-neutral-950">
                  {t.policiesTitle}
                </h2>
                {[
                  {
                    key: 'aiModerationEnabled' as const,
                    label: t.policyAiModTitle,
                    desc: t.policyAiModDesc,
                    value: Boolean(overview.settings.aiModerationEnabled),
                  },
                  {
                    key: 'aiReceiptOcrEnabled' as const,
                    label: t.policyOcrTitle,
                    desc: t.policyOcrDesc,
                    value: Boolean(overview.settings.aiReceiptOcrEnabled),
                  },
                  {
                    key: 'requireTelegramVerificationForSellers' as const,
                    label: t.policyTgReqTitle,
                    desc: t.policyTgReqDesc,
                    value: Boolean(overview.settings.requireTelegramVerificationForSellers),
                  },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-3 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-semibold text-neutral-950">{opt.label}</p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">{opt.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={opt.value}
                      onChange={(e) => saveSettings({ [opt.key]: e.target.checked })}
                      className="mt-1 h-4 w-4 accent-neutral-950"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 11. AUDIT LOGS */}
          {tab === 'audit' && overview && (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={auditSearch}
                  onChange={(e) => {
                    setAuditSearch(e.target.value);
                    setAuditPage(1);
                  }}
                  placeholder={t.searchAuditPlaceholder}
                  className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">{t.colTimestamp}</th>
                      <th className="px-4 py-3">{t.colActor}</th>
                      <th className="px-4 py-3">{t.colAction}</th>
                      <th className="px-4 py-3">{t.colSummary}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {(() => {
                      const rows = overview.auditLogs.filter((a) => {
                        const q = auditSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          a.actorEmail.toLowerCase().includes(q) ||
                          a.action.toLowerCase().includes(q) ||
                          a.summary.toLowerCase().includes(q)
                        );
                      });
                      if (rows.length === 0) {
                        return (
                          <tr>
                            <td colSpan={4} className="px-4 py-10 text-center text-neutral-500">
                              {t.emptyAudit}
                            </td>
                          </tr>
                        );
                      }
                      return rows
                        .slice((auditPage - 1) * ADMIN_PAGE_SIZE, auditPage * ADMIN_PAGE_SIZE)
                        .map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-mono whitespace-nowrap">
                            {formatDate(a.createdAt, locale)}
                          </td>
                          <td className="px-4 py-3 font-mono">{a.actorEmail}</td>
                          <td className="px-4 py-3 font-mono">{a.action}</td>
                          <td className="px-4 py-3">{a.summary}</td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
                {(() => {
                  const totalFilteredAudit = overview.auditLogs.filter((a) => {
                    const q = auditSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      a.actorEmail.toLowerCase().includes(q) ||
                      a.action.toLowerCase().includes(q) ||
                      a.summary.toLowerCase().includes(q)
                    );
                  }).length;
                  return (
                    <Pagination
                      page={auditPage}
                      totalPages={Math.max(1, Math.ceil(totalFilteredAudit / ADMIN_PAGE_SIZE))}
                      totalItems={totalFilteredAudit}
                      pageSize={ADMIN_PAGE_SIZE}
                      locale={locale}
                      onPageChange={setAuditPage}
                      scrollToTop={false}
                      className="px-4 pb-4 border-t border-neutral-100"
                    />
                  );
                })()}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
