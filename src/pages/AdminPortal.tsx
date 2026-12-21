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
} from 'lucide-react';
import { Link } from 'react-router-dom';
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
    legalName: string;
    registrationNumber: string;
    country: string;
    city: string;
    verificationStatus: string;
    verificationNote?: string;
    contactPhone: string;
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
const ALL_ROLES = ['BUYER', 'SELLER', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST', 'ADMIN', 'SUPER_ADMIN'] as const;

export function AdminPortal() {
  const { user, token, meta, locale, apiFetch, setSession, refreshMeta, toast } = useApp();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  // Filters & search
  const [payFilter, setPayFilter] = useState('ALL');
  const [paySearch, setPaySearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [payNote, setPayNote] = useState('');

  const [prodFilter, setProdFilter] = useState('ALL');
  const [prodSearch, setProdSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [reportFilter, setReportFilter] = useState('ALL');
  const [ledgerFilter, setLedgerFilter] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');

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
    Record<string, { priceUsdMonthly: string; maxActiveProducts: string; trialDays: string; isActive: boolean }>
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

      const pDrafts: Record<string, { priceUsdMonthly: string; maxActiveProducts: string; trialDays: string; isActive: boolean }> = {};
      for (const p of data.plans) {
        pDrafts[p.id] = {
          priceUsdMonthly: String(p.priceUsdMonthly),
          maxActiveProducts: String(p.maxActiveProducts),
          trialDays: String(p.trialDays),
          isActive: p.isActive,
        };
      }
      setPlanDrafts(pDrafts);

      const fDrafts: Record<string, { priceUsdPerDay: string; maxSlots: string; isActive: boolean }> = {};
      for (const f of data.adFormats) {
        fDrafts[f.id] = {
          priceUsdPerDay: String(f.priceUsdPerDay),
          maxSlots: String(f.maxSlots),
          isActive: f.isActive,
        };
      }
      setAdFmtDrafts(fDrafts);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Admin load failed', 'error');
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
        res.webhookUrl ? `Webhook registered: ${res.webhookUrl}` : 'Webhook updated.',
        'success'
      );
      await loadTelegramDiagnostics();
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Webhook registration failed', 'error');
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
        if (!res.ok) throw new Error(data.error || 'Setup failed');
        setSession(data.token as string, data.user as PublicUser);
        await refreshMeta();
        toast('Initial SUPER_ADMIN account created.', 'success');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Setup failed', 'error');
      }
    };

    return (
      <main className="mx-auto max-w-md px-4 sm:px-6 py-16">
        <div className="mk-card p-7 space-y-5">
          <div>
            <p className="text-xs font-mono font-bold uppercase text-[#6E737D]">First-Run Setup</p>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Create Initial Admin Account
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              No administrator exists yet (or configure ADMIN_EMAIL and ADMIN_PASSCODE in server Secrets). Claim the initial SUPER_ADMIN role once to manage verification, moderation, receipts, pricing, and audit logs.
            </p>
          </div>
          <form onSubmit={handleClaim} className="space-y-4">
            <input
              required
              placeholder="Admin name"
              value={setupName}
              onChange={(e) => setSetupName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <input
              required
              type="email"
              placeholder="Admin email"
              value={setupEmail}
              onChange={(e) => setSetupEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={setupPass}
              onChange={(e) => setSetupPass(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] py-3 text-sm font-bold text-white cursor-pointer"
            >
              Initialize SUPER_ADMIN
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
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Admin Access Required</h1>
          <p className="text-sm text-slate-600">
            Sign in with an administrator account to access verification, receipt moderation, RBAC, and platform configuration.
          </p>
          <Link to="/auth" className="inline-block rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-2.5 text-sm font-bold text-white">
            Sign in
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
      toast(`Payment order ${decision}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Payment review failed', 'error');
    }
  };

  const revokeTelegram = async (userId: string) => {
    try {
      await apiFetch(`/api/admin/telegram/${userId}/revoke`, { method: 'PATCH' });
      toast('Telegram verification revoked.', 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to revoke Telegram', 'error');
    }
  };

  const verifyBiz = async (id: string, status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await apiFetch(`/api/admin/businesses/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: bizNotes[id]?.trim() || undefined }),
      });
      toast(`Business updated to ${status}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Verification update failed', 'error');
    }
  };

  const moderateProd = async (id: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await apiFetch(`/api/admin/products/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: prodNotes[id]?.trim() || undefined }),
      });
      toast(`Product set to ${status}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Moderation update failed', 'error');
    }
  };

  const changeUserRole = async (targetUserId: string, role: string) => {
    try {
      await apiFetch(`/api/admin/users/${targetUserId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      toast(`Role updated to ${role}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Role update failed', 'error');
    }
  };

  const reviewAd = async (id: string, status: 'ACTIVE' | 'REJECTED') => {
    try {
      await apiFetch(`/api/admin/ads/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast(`Ad booking set to ${status}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Ad review failed', 'error');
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
      toast('Plan pricing updated.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save plan', 'error');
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
      toast('Ad format updated.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save ad format', 'error');
    }
  };

  const resolveReport = async (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    try {
      await apiFetch(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, resolutionNote: reportNotes[id]?.trim() || undefined }),
      });
      toast(`Report ${status}.`, 'success');
      await loadAdmin();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Report update failed', 'error');
    }
  };

  const exportLedgerCsv = async () => {
    try {
      const headers = new Headers();
      if (token) headers.set('Authorization', `Bearer ${token}`);
      const res = await fetch(apiUrl('/api/admin/ledger/export'), { headers });
      if (!res.ok) throw new Error('CSV export denied or failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bazarx-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Ledger CSV exported.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const syncRatesNow = async () => {
    setSyncingRates(true);
    try {
      await apiFetch('/api/admin/rates/sync', { method: 'POST' });
      await refreshMeta();
      await loadAdmin();
      toast('Synced live rates from Frankfurter v2.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Rate sync failed', 'error');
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
      toast('Settings saved.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; count?: number; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'payments', label: 'Payments & Receipts', count: overview?.stats.pendingPayments, icon: CreditCard },
    { id: 'telegram', label: 'Telegram Auth', icon: Send },
    { id: 'verifications', label: 'Businesses', count: overview?.stats.pendingVerifications, icon: Building2 },
    { id: 'moderation', label: 'Products', count: overview?.stats.pendingModeration, icon: Package },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'ads', label: 'Ads & Pricing', count: overview?.stats.pendingAds, icon: Megaphone },
    { id: 'reports', label: 'Reports', count: overview?.stats.openReports, icon: Flag },
    { id: 'ledger', label: 'Ledger', icon: FileText },
    { id: 'settings', label: 'Settings & Rates', icon: Settings },
    { id: 'audit', label: 'Audit Logs', icon: Activity },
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

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation (Berry-Violet rounded marketplace console) */}
        <aside className="lg:w-64 shrink-0">
          <div className="mk-card overflow-hidden lg:sticky lg:top-24">
            <div className="bg-[#111111] px-4 py-4 text-white">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/75">Operations Console</p>
              <p className="font-display text-lg font-extrabold leading-tight mt-0.5">
                BAZARX Admin
              </p>
              <p className="font-mono text-[11px] text-white/85 mt-1 truncate" title={user.email}>
                {user.role} · {user.email}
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
                        ? 'bg-[#111111] hover:bg-[#2a2a2e] text-white '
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
                          active ? 'bg-white/25 text-white' : 'bg-[#FF2E4C]/[0.1] text-[#FF2E4C] font-bold'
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-black/30 hover:text-[#111111] disabled:opacity-50 cursor-pointer "
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* 1. OVERVIEW */}
          {tab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: 'Users', value: overview.stats.totalUsers },
                  { label: 'TG Verified', value: overview.stats.verifiedTelegramUsers },
                  { label: 'Verified Stores', value: `${overview.stats.verifiedStores}/${overview.stats.totalStores}` },
                  { label: 'Pending Biz', value: overview.stats.pendingVerifications, highlight: overview.stats.pendingVerifications > 0 },
                  { label: 'Pending Receipts', value: overview.stats.pendingPayments, highlight: overview.stats.pendingPayments > 0 },
                  { label: 'Awaiting Transfer', value: overview.stats.awaitingTransfers },
                  { label: 'Paid Revenue', value: `$${overview.stats.paidRevenueUsd.toFixed(2)}` },
                  { label: 'Pending SKUs', value: overview.stats.pendingModeration, highlight: overview.stats.pendingModeration > 0 },
                  { label: 'Pending Ads', value: overview.stats.pendingAds, highlight: overview.stats.pendingAds > 0 },
                  { label: 'Open Reports', value: overview.stats.openReports, highlight: overview.stats.openReports > 0 },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-neutral-200 bg-white p-4">
                    <p className="text-[11px] uppercase tracking-wide text-neutral-500">{kpi.label}</p>
                    <p className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${kpi.highlight ? 'text-amber-800' : 'text-neutral-950'}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-neutral-200 bg-white overflow-x-auto">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                  <h2 className="font-display text-sm font-bold text-neutral-950">Integration & Security Health</h2>
                  <button
                    type="button"
                    onClick={syncRatesNow}
                    disabled={syncingRates}
                    className="inline-flex items-center gap-1.5 border border-neutral-950 px-3 py-1 text-xs font-medium hover:bg-neutral-950 hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3 w-3 ${syncingRates ? 'animate-spin' : ''}`} />
                    Sync Frankfurter v2
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-neutral-100 font-mono">
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500 w-56">Exchange Rates</td>
                      <td className="px-4 py-2.5 tabular-nums text-neutral-950">
                        1 USD = {overview.settings.usdToUzs} UZS · {overview.settings.usdToTjs} TJS · 1 TJS = {overview.settings.uzsPerTjs} UZS
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {overview.settings.exchangeRateSource} {overview.settings.exchangeRateDate ? `(${overview.settings.exchangeRateDate})` : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">Telegram Bot</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.telegram?.botConfigured
                          ? `CONFIGURED (@${overview.integrations.telegram.botUsername || 'bot'})`
                          : 'MISSING TELEGRAM_BOT_TOKEN'}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        Webhook secret: {overview.integrations.telegram?.webhookSecretConfigured ? 'YES' : 'NO'} · Moderators: {overview.integrations.telegram?.moderatorCount ?? 0}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">Alif Visa Card</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.telegram?.alifCardConfigured
                          ? overview.integrations.telegram.alifCardMask
                          : 'NOT CONFIGURED (ALIF_CARD_NUMBER)'}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        {overview.integrations.telegram?.alifCardHolder || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">Gemini Vision OCR</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        {overview.integrations.geminiConfigured ? 'CONFIGURED (advisory only)' : 'MISSING GEMINI_API_KEY'}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        OCR enabled: {overview.settings.aiReceiptOcrEnabled ? 'YES' : 'NO'}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-neutral-500">Session Secret & Admin Env</td>
                      <td className="px-4 py-2.5 text-neutral-950">
                        SESSION_SECRET: {overview.integrations.sessionSecretFromEnv ? 'ENV' : 'EPHEMERAL FALLBACK'}
                      </td>
                      <td className="px-4 py-2.5 text-neutral-500">
                        ADMIN_EMAIL/PASSCODE: {overview.integrations.adminEnvConfigured ? 'ENV' : 'DB ONLY'}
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
                    onChange={(e) => setPaySearch(e.target.value)}
                    placeholder="Search BX code, store, or TxID..."
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={payFilter}
                  onChange={(e) => setPayFilter(e.target.value)}
                  className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                >
                  <option value="ALL">ALL ({overview.paymentOrders.length})</option>
                  <option value="AWAITING_REVIEW">AWAITING_REVIEW</option>
                  <option value="AWAITING_TRANSFER">AWAITING_TRANSFER</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className={`${selectedOrder ? 'xl:col-span-7' : 'xl:col-span-12'} overflow-x-auto border border-neutral-200 bg-white`}>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3">Store</th>
                        <th className="px-4 py-3 text-right">Exact TJS</th>
                        <th className="px-4 py-3 text-right">Risk</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Inspect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredOrders.map((o) => {
                        const store = storeById.get(o.storeId);
                        const isSelected = o.id === selectedOrderId;
                        return (
                          <tr
                            key={o.id}
                            onClick={() => {
                              setSelectedOrderId(o.id);
                              setPayNote(o.reviewNote || '');
                            }}
                            className={`cursor-pointer ${isSelected ? 'bg-neutral-100' : 'hover:bg-neutral-50'}`}
                          >
                            <td className="px-4 py-3 font-mono font-semibold">{o.orderCode}</td>
                            <td className="px-4 py-3">
                              <div className="text-neutral-950 font-medium">{store?.name || o.storeId}</div>
                              <div className="text-[11px] font-mono text-neutral-500">{o.purpose}</div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                              {o.exactAmountTjs.toFixed(2)}
                            </td>
                            <td className={`px-4 py-3 text-right font-mono tabular-nums font-semibold ${
                              o.fraudScore >= 60 ? 'text-red-700' : o.fraudScore >= 25 ? 'text-amber-800' : 'text-teal-800'
                            }`}>
                              {o.fraudScore}/100
                            </td>
                            <td className="px-4 py-3 font-mono">{o.status}</td>
                            <td className="px-4 py-3 text-right font-mono underline text-neutral-700">
                              Review
                            </td>
                          </tr>
                        );
                      })}
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-neutral-500">
                            No payment orders match this filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedOrder && (
                  <div className="xl:col-span-5 border border-neutral-300 bg-white p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-3">
                      <div>
                        <p className="font-mono text-xs text-neutral-500">{selectedOrder.purpose} · {selectedOrder.status}</p>
                        <h3 className="font-display text-lg font-bold font-mono text-neutral-950">
                          {selectedOrder.orderCode}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(null)}
                        className="text-neutral-500 hover:text-neutral-950 cursor-pointer"
                        aria-label="Close review panel"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {selectedOrder.receiptImageDataUrl ? (
                      <div className="border border-neutral-200 bg-neutral-50 p-2">
                        <img
                          src={selectedOrder.receiptImageDataUrl}
                          alt={`Receipt ${selectedOrder.orderCode}`}
                          className="w-full max-h-72 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="border border-neutral-200 bg-neutral-50 p-6 text-center text-xs text-neutral-500">
                        No receipt image submitted yet.
                      </div>
                    )}

                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5 tabular-nums">
                        <span className="text-neutral-500">Expected exact TJS</span>
                        <span className="font-bold text-neutral-950">{selectedOrder.exactAmountTjs.toFixed(2)} TJS</span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5 tabular-nums">
                        <span className="text-neutral-500">OCR extracted amount</span>
                        <span className={
                          typeof selectedOrder.ocrAnalysis?.extractedAmount === 'number' &&
                          Math.abs(selectedOrder.ocrAnalysis.extractedAmount - selectedOrder.exactAmountTjs) > 0.02
                            ? 'font-bold text-red-700'
                            : 'text-neutral-950'
                        }>
                          {selectedOrder.ocrAnalysis?.extractedAmount != null
                            ? `${selectedOrder.ocrAnalysis.extractedAmount} ${selectedOrder.ocrAnalysis.extractedCurrency || 'TJS'}`
                            : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">Claimed / OCR TxID</span>
                        <span className="text-neutral-950">
                          {selectedOrder.claimedTxId || '—'} / {selectedOrder.ocrAnalysis?.extractedTxId || '—'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">Owner Telegram</span>
                        <span className={userById.get(selectedOrder.userId)?.telegramVerified ? 'text-teal-800' : 'text-amber-800'}>
                          {userById.get(selectedOrder.userId)?.telegramVerified
                            ? `VERIFIED (${userById.get(selectedOrder.userId)?.telegramPhone})`
                            : 'UNVERIFIED'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-neutral-500">Receipt SHA-256</span>
                        <span className="text-neutral-700 truncate max-w-[180px]" title={selectedOrder.receiptSha256}>
                          {selectedOrder.receiptSha256 ? `${selectedOrder.receiptSha256.slice(0, 16)}…` : '—'}
                        </span>
                      </div>
                    </div>

                    {selectedOrder.fraudFlags.length > 0 && (
                      <div className="border border-amber-300 bg-amber-50 p-3 space-y-1 text-xs">
                        <p className="inline-flex items-center gap-1.5 font-semibold text-amber-950">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Anti-Fraud Flags (Risk {selectedOrder.fraudScore}/100)
                        </p>
                        <p className="font-mono text-[11px] text-amber-900">
                          {selectedOrder.fraudFlags.join(' · ')}
                        </p>
                      </div>
                    )}

                    {selectedOrder.ocrAnalysis && (
                      <div className="border border-neutral-200 bg-neutral-50 p-3 text-xs space-y-1">
                        <p className="font-semibold text-neutral-950">
                          Advisory OCR Note (confidence {Math.round(selectedOrder.ocrAnalysis.confidence * 100)}%)
                        </p>
                        <p className="text-neutral-700">{selectedOrder.ocrAnalysis.summary}</p>
                        {selectedOrder.ocrAnalysis.manipulationHints.length > 0 && (
                          <p className="text-red-700 font-mono text-[11px]">
                            Hints: {selectedOrder.ocrAnalysis.manipulationHints.join('; ')}
                          </p>
                        )}
                      </div>
                    )}

                    {(selectedOrder.status === 'AWAITING_REVIEW' || selectedOrder.status === 'AWAITING_TRANSFER') && (
                      <div className="space-y-3 pt-2 border-t border-neutral-200">
                        <input
                          value={payNote}
                          onChange={(e) => setPayNote(e.target.value)}
                          placeholder="Moderator review note (optional)"
                          className="w-full border border-neutral-300 px-3 py-2 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => reviewPayment(selectedOrder.id, 'APPROVED')}
                            className="bg-teal-800 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-900 cursor-pointer"
                          >
                            Approve & Activate
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewPayment(selectedOrder.id, 'REJECTED')}
                            className="border border-red-700 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-700 hover:text-white cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedOrder.reviewedBy && (
                      <p className="text-[11px] font-mono text-neutral-500">
                        Reviewed by {selectedOrder.reviewedBy} via {selectedOrder.reviewedByChannel}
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
                      Telegram Bot Diagnostics
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live status from getMe / getWebhookInfo and polling loop.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={loadTelegramDiagnostics}
                      disabled={tgDiagLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-black/30 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${tgDiagLoading ? 'animate-spin' : ''}`} />
                      Check Bot
                    </button>
                    {(user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && (
                      <button
                        type="button"
                        onClick={handleRegisterWebhook}
                        disabled={tgRegistering || !tgDiag?.botConfigured}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {tgRegistering ? 'Registering…' : 'Register Webhook'}
                      </button>
                    )}
                  </div>
                </div>

                {tgDiag && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">Bot Identity</p>
                      <p className={`mt-1 font-bold ${tgDiag.botOk ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {tgDiag.botOk ? `@${tgDiag.botUsername || 'bot'}` : 'OFFLINE'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">Delivery Mode</p>
                      <p className="mt-1 font-bold text-[#111111] uppercase">{tgDiag.mode}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">Pending Updates</p>
                      <p className="mt-1 font-bold text-slate-900 tabular-nums">{tgDiag.pendingUpdateCount}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-500">Secret / Mods</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {tgDiag.webhookSecretConfigured ? 'SEC:OK' : 'SEC:NO'} · {tgDiag.moderatorCount} mod
                      </p>
                    </div>
                  </div>
                )}

                {tgDiag?.webhookUrl && (
                  <p className="text-xs font-mono text-slate-600 break-all bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                    Webhook URL: <strong className="text-slate-900">{tgDiag.webhookUrl}</strong>
                  </p>
                )}

                {(tgDiag?.lastErrorMessage || tgDiag?.lastPollError) && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-mono text-amber-950 space-y-1">
                    {tgDiag.lastErrorMessage && <p>Webhook/Bot error: {tgDiag.lastErrorMessage}</p>}
                    {tgDiag.lastPollError && <p>Poll error: {tgDiag.lastPollError}</p>}
                  </div>
                )}
              </div>

              <div className="mk-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 uppercase text-slate-500 font-bold">
                      <tr>
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Phone / Country</th>
                        <th className="px-4 py-3">Username</th>
                        <th className="px-4 py-3">Attempts</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Created</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.telegramVerifications.map((v) => {
                        const owner = userById.get(v.userId);
                        return (
                          <tr key={v.id}>
                            <td className="px-4 py-3 font-mono">{owner?.email || v.userId}</td>
                            <td className="px-4 py-3 font-mono">{v.phone} ({v.country})</td>
                            <td className="px-4 py-3 font-mono">{v.username ? `@${v.username}` : '—'}</td>
                            <td className="px-4 py-3 font-mono tabular-nums">{v.attempts}/{v.maxAttempts}</td>
                            <td className="px-4 py-3 font-mono">{v.status}</td>
                            <td className="px-4 py-3 font-mono whitespace-nowrap">{formatDate(v.createdAt, locale)}</td>
                            <td className="px-4 py-3 text-right">
                              {owner?.telegramVerified && (
                                <button
                                  type="button"
                                  onClick={() => revokeTelegram(v.userId)}
                                  className="underline text-rose-700 font-bold cursor-pointer"
                                >
                                  Revoke
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {overview.telegramVerifications.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                            No Telegram verification sessions recorded yet.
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
                    <th className="px-4 py-3">Legal Entity</th>
                    <th className="px-4 py-3">Reg # / Location</th>
                    <th className="px-4 py-3">Owner TG</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Note</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {overview.businesses.map((b) => {
                    const owner = userById.get(b.ownerUserId);
                    return (
                      <tr key={b.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-neutral-950">{b.legalName}</div>
                          <div className="font-mono text-[11px] text-neutral-500">{b.contactPhone}</div>
                        </td>
                        <td className="px-4 py-3 font-mono">{b.registrationNumber} · {b.country} · {b.city}</td>
                        <td className={`px-4 py-3 font-mono ${owner?.telegramVerified ? 'text-teal-800' : 'text-neutral-500'}`}>
                          {owner?.telegramVerified ? `VERIFIED (${owner.telegramCountry})` : 'UNVERIFIED'}
                        </td>
                        <td className="px-4 py-3 font-mono">{b.verificationStatus}</td>
                        <td className="px-4 py-3">
                          <input
                            value={bizNotes[b.id] ?? b.verificationNote ?? ''}
                            onChange={(e) => setBizNotes((p) => ({ ...p, [b.id]: e.target.value }))}
                            placeholder="Note..."
                            className="w-36 border border-neutral-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <button type="button" onClick={() => verifyBiz(b.id, 'VERIFIED')} className="underline text-teal-800 cursor-pointer">
                            Verify
                          </button>
                          <button type="button" onClick={() => verifyBiz(b.id, 'REJECTED')} className="underline text-amber-800 cursor-pointer">
                            Reject
                          </button>
                          <button type="button" onClick={() => verifyBiz(b.id, 'SUSPENDED')} className="underline text-red-700 cursor-pointer">
                            Suspend
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search SKU, title, or brand..."
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={prodFilter}
                  onChange={(e) => setProdFilter(e.target.value)}
                  className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                >
                  <option value="ALL">ALL</option>
                  <option value="PENDING_MANUAL_REVIEW">PENDING_MANUAL_REVIEW</option>
                  <option value="PENDING_AI_REVIEW">PENDING_AI_REVIEW</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">AI / Note</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.products
                      .filter((p) => prodFilter === 'ALL' || p.moderationStatus === prodFilter)
                      .filter((p) => {
                        const q = prodSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          p.sku.toLowerCase().includes(q) ||
                          p.brand.toLowerCase().includes(q) ||
                          p.translations.ru.title.toLowerCase().includes(q)
                        );
                      })
                      .map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono">{p.sku}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-neutral-950">{p.translations.ru.title}</div>
                            <div className="font-mono text-[11px] text-neutral-500 tabular-nums">
                              {p.brand} · {p.price} {p.currency}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono">{p.moderationStatus}</td>
                          <td className="px-4 py-3 space-y-1">
                            <p className="text-[11px] text-neutral-500 max-w-xs truncate">{p.aiModerationNote || '—'}</p>
                            <input
                              value={prodNotes[p.id] ?? p.manualModerationNote ?? ''}
                              onChange={(e) => setProdNotes((prev) => ({ ...prev, [p.id]: e.target.value }))}
                              placeholder="Moderator note..."
                              className="w-40 border border-neutral-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button type="button" onClick={() => moderateProd(p.id, 'APPROVED')} className="underline text-teal-800 cursor-pointer">
                              Approve
                            </button>
                            <button type="button" onClick={() => moderateProd(p.id, 'REJECTED')} className="underline text-amber-800 cursor-pointer">
                              Reject
                            </button>
                            <button type="button" onClick={() => moderateProd(p.id, 'SUSPENDED')} className="underline text-red-700 cursor-pointer">
                              Suspend
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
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
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search user email or name..."
                    className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                {!isSuperAdmin && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Only SUPER_ADMIN can modify user roles.
                  </p>
                )}
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Telegram</th>
                      <th className="px-4 py-3">Region</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.users
                      .filter((u) => {
                        const q = userSearch.trim().toLowerCase();
                        if (!q) return true;
                        return u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q);
                      })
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
                              <span className="text-neutral-400">UNVERIFIED</span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono">{u.preferredCountry} · {u.preferredCity}</td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              disabled={!isSuperAdmin || u.id === user.id}
                              onChange={(e) => changeUserRole(u.id, e.target.value)}
                              className="border border-neutral-300 bg-white px-2 py-1 font-mono text-xs disabled:opacity-50"
                            >
                              {ALL_ROLES.map((r) => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 font-mono whitespace-nowrap">{formatDate(u.createdAt, locale)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. ADS & LIVE PRICING EDITORS */}
          {tab === 'ads' && overview && (
            <div className="space-y-6">
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <div className="border-b border-neutral-200 px-4 py-3 font-display text-sm font-bold">
                  Ad Booking Queue
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Format</th>
                      <th className="px-4 py-3">Store</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3 text-right">USD</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.adBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-mono">{b.formatId}</td>
                        <td className="px-4 py-3">{storeById.get(b.storeId)?.name || b.storeId}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">{b.startDate} → {b.endDate}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">${b.totalPriceUsd}</td>
                        <td className="px-4 py-3 font-mono">{b.status}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button type="button" onClick={() => reviewAd(b.id, 'ACTIVE')} className="underline text-teal-800 cursor-pointer">
                            Activate
                          </button>
                          <button type="button" onClick={() => reviewAd(b.id, 'REJECTED')} className="underline text-red-700 cursor-pointer">
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                    {overview.adBookings.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No ad bookings yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="border border-neutral-200 bg-white overflow-x-auto">
                  <div className="border-b border-neutral-200 px-4 py-3 flex items-center gap-2 font-display text-sm font-bold">
                    <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
                    Subscription Plans (Live Editor)
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-3 py-2.5">Code</th>
                        <th className="px-3 py-2.5">$/mo</th>
                        <th className="px-3 py-2.5">Max SKU</th>
                        <th className="px-3 py-2.5">Trial</th>
                        <th className="px-3 py-2.5 text-right">Save</th>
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
                                onChange={(e) => setPlanDrafts((prev) => ({ ...prev, [p.id]: { ...d, priceUsdMonthly: e.target.value } }))}
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={1}
                                value={d.maxActiveProducts}
                                onChange={(e) => setPlanDrafts((prev) => ({ ...prev, [p.id]: { ...d, maxActiveProducts: e.target.value } }))}
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={0}
                                value={d.trialDays}
                                onChange={(e) => setPlanDrafts((prev) => ({ ...prev, [p.id]: { ...d, trialDays: e.target.value } }))}
                                className="w-16 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button type="button" onClick={() => savePlan(p.id)} className="underline text-teal-800 cursor-pointer">
                                Save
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
                    Ad Formats (Live Editor)
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                      <tr>
                        <th className="px-3 py-2.5">Format ID</th>
                        <th className="px-3 py-2.5">$/day</th>
                        <th className="px-3 py-2.5">Slots</th>
                        <th className="px-3 py-2.5 text-right">Save</th>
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
                                onChange={(e) => setAdFmtDrafts((prev) => ({ ...prev, [f.id]: { ...d, priceUsdPerDay: e.target.value } }))}
                                className="w-20 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min={1}
                                value={d.maxSlots}
                                onChange={(e) => setAdFmtDrafts((prev) => ({ ...prev, [f.id]: { ...d, maxSlots: e.target.value } }))}
                                className="w-16 border border-neutral-300 px-2 py-1 tabular-nums"
                              />
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button type="button" onClick={() => saveAdFormat(f.id)} className="underline text-teal-800 cursor-pointer">
                                Save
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
                <option value="ALL">ALL</option>
                <option value="OPEN">OPEN</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="DISMISSED">DISMISSED</option>
              </select>
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Target</th>
                      <th className="px-4 py-3">Reason & Details</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Resolution Note</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.reports
                      .filter((r) => reportFilter === 'ALL' || r.status === reportFilter)
                      .map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-mono">{r.targetType}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-neutral-950">{r.reason}</div>
                            <div className="text-neutral-500 max-w-xs truncate">{r.details}</div>
                          </td>
                          <td className="px-4 py-3 font-mono">{r.status}</td>
                          <td className="px-4 py-3">
                            <input
                              value={reportNotes[r.id] ?? r.resolutionNote ?? ''}
                              onChange={(e) => setReportNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
                              placeholder="Note..."
                              className="w-36 border border-neutral-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button type="button" onClick={() => resolveReport(r.id, 'RESOLVED')} className="underline text-teal-800 cursor-pointer">
                              Resolve
                            </button>
                            <button type="button" onClick={() => resolveReport(r.id, 'DISMISSED')} className="underline text-neutral-500 cursor-pointer">
                              Dismiss
                            </button>
                          </td>
                        </tr>
                      ))}
                    {overview.reports.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-neutral-500">No reports filed.</td>
                      </tr>
                    )}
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
                    onChange={(e) => setLedgerFilter(e.target.value)}
                    className="border border-neutral-300 bg-white px-3 py-2 text-xs font-mono"
                  >
                    <option value="ALL">ALL</option>
                    <option value="PAID">PAID</option>
                    <option value="PENDING_MANUAL_REVIEW">PENDING_MANUAL_REVIEW</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                  <div className="flex gap-5 text-xs font-mono tabular-nums text-neutral-700">
                    <span>Paid: <strong className="text-teal-800">${ledgerPaidTotal.toFixed(2)}</strong></span>
                    <span>Pending: <strong className="text-amber-800">${ledgerPendingTotal.toFixed(2)}</strong></span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportLedgerCsv}
                  className="inline-flex items-center gap-2 bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Ref</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3 text-right">USD</th>
                      <th className="px-4 py-3 text-right">TJS</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {ledgerFiltered.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-mono whitespace-nowrap">{formatDate(l.createdAt, locale)}</td>
                        <td className="px-4 py-3 font-mono">{l.referenceId}</td>
                        <td className="px-4 py-3 font-mono">{l.type}</td>
                        <td className="px-4 py-3">{l.description}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">${l.amountUsd.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">{l.amountTjs != null ? l.amountTjs.toFixed(2) : '—'}</td>
                        <td className="px-4 py-3 font-mono">{l.status}</td>
                      </tr>
                    ))}
                    {ledgerFiltered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-neutral-500">
                          No ledger entries match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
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
                      Live Exchange Rates (Frankfurter v2)
                    </h2>
                    <p className="text-xs text-neutral-500 font-mono mt-1">
                      Source: {overview.settings.exchangeRateSource}
                      {overview.settings.exchangeRateDate ? ` · ${overview.settings.exchangeRateDate}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={syncRatesNow}
                    disabled={syncingRates}
                    className="inline-flex items-center gap-1.5 bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncingRates ? 'animate-spin' : ''}`} />
                    Sync Now
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Manual UZS per 1 TJS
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
                      Manual USD to TJS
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
                  Save Manual Fallback Override
                </button>
              </div>

              <div className="border border-neutral-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-neutral-950">
                  Moderation & Verification Policies
                </h2>
                {[
                  {
                    key: 'aiModerationEnabled' as const,
                    label: 'Gemini AI Product Listing Moderation',
                    desc: 'Screen newly submitted product listings via Gemini before queuing.',
                    value: Boolean(overview.settings.aiModerationEnabled),
                  },
                  {
                    key: 'aiReceiptOcrEnabled' as const,
                    label: 'Gemini Vision Receipt OCR (advisory only)',
                    desc: 'Extract TJS amount, TxID, and manipulation hints for moderators. Never auto-approves.',
                    value: Boolean(overview.settings.aiReceiptOcrEnabled),
                  },
                  {
                    key: 'requireTelegramVerificationForSellers' as const,
                    label: 'Require Telegram Verification (+992 / +998)',
                    desc: 'Policy flag shown in console and tracked for seller verification workflows.',
                    value: Boolean(overview.settings.requireTelegramVerificationForSellers),
                  },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-3 cursor-pointer">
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
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search actor, action, or summary..."
                  className="w-full border border-neutral-300 bg-white pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <div className="overflow-x-auto border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {overview.auditLogs
                      .filter((a) => {
                        const q = auditSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          a.actorEmail.toLowerCase().includes(q) ||
                          a.action.toLowerCase().includes(q) ||
                          a.summary.toLowerCase().includes(q)
                        );
                      })
                      .map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-mono whitespace-nowrap">{formatDate(a.createdAt, locale)}</td>
                          <td className="px-4 py-3 font-mono">{a.actorEmail}</td>
                          <td className="px-4 py-3 font-mono">{a.action}</td>
                          <td className="px-4 py-3">{a.summary}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
