import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  Heart,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Sun,
  Trash2,
  User,
} from '../components/BazarIcons';
import { DeleteAccountModal } from '../components/DeleteAccountModal';
import { FlagIcon, flagCodeForLocale } from '../components/FlagIcon';
import { apiUrl, isStaticWithoutApi } from '../lib/api';
import { useApp } from '../lib/appContext';
import { LOCALE_OPTIONS, t } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { CountryCode, Locale } from '../lib/types';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST'];

export function AccountPage() {
  const {
    user,
    token,
    locale,
    setLocale,
    countryFilter,
    setCountryFilter,
    theme,
    toggleTheme,
    setSession,
    favoriteIds,
    cartCount,
    unreadNotifications,
    pushSupported,
    pushSubscribed,
    pushPermission,
    enablePushNotifications,
  } = useApp();
  const ux = getUxCopy(locale);
  const pwaCopy = getPwaCopy(locale);
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  const deleteLabel =
    locale === 'en'
      ? 'Delete account forever'
      : locale === 'tg'
        ? 'Нест кардани ҳисоб'
        : locale === 'uz-Latn'
          ? 'Akkauntni butunlay o‘chirish'
          : locale === 'uz-Cyrl'
            ? 'Аккаунтни бутунлай ўчириш'
            : 'Удалить аккаунт навсегда';

  const privacyLabel =
    locale === 'en'
      ? 'Privacy Policy'
      : locale === 'tg'
        ? 'Сиёсати махфият'
        : locale === 'uz-Latn'
          ? 'Maxfiylik siyosati'
          : locale === 'uz-Cyrl'
            ? 'Махфийлик сиёсати'
            : 'Политика конфиденциальности';

  const handleLogout = async () => {
    try {
      if (!isStaticWithoutApi()) {
        await fetch(apiUrl('/api/auth/logout'), {
          method: 'POST',
          credentials: 'include',
          headers: {
            'X-Requested-With': 'BAZARX',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
      }
    } finally {
      setSession(null, null);
      navigate('/');
    }
  };

  return (
    <main className="mk-container py-5 sm:py-8 max-w-4xl space-y-6">
      {/* Profile Hero Card */}
      <section className="mk-card p-5 sm:p-6 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08]">
        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] font-display text-xl font-extrabold">
                {(user.name || user.email || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white truncate">
                    {user.name}
                  </h1>
                  <span className="rounded-[6px] bg-[#F0F1F4] dark:bg-white/[0.1] px-2 py-0.5 text-[11px] font-semibold text-[#4B5563] dark:text-[#E4E4E7]">
                    {user.role}
                  </span>
                </div>
                <p className="text-[13px] text-[#6E737D] dark:text-[#A1A1AA] truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] px-4 text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F5F5F7] dark:hover:bg-white/[0.08] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {t(locale, 'signOut')}
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white">
                <User className="h-7 w-7" strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white">
                  {ux.accountTitle}
                </h1>
                <p className="text-[13px] text-[#6E737D] dark:text-[#A1A1AA]">
                  {ux.accountSubtitle}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                to="/auth"
                className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]"
              >
                {t(locale, 'signIn')}
              </Link>
              <Link
                to="/auth?mode=register"
                className="inline-flex h-10 items-center justify-center rounded-[10px] border border-black/[0.12] dark:border-white/[0.16] px-4 text-[13px] font-semibold text-[#111111] dark:text-white"
              >
                {t(locale, 'authTitleRegister')}
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Quick Access Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Link
          to="/favorites"
          className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3"
        >
          <div className="space-y-1">
            <Heart className="h-5 w-5 text-[#FF3B30]" strokeWidth={1.9} />
            <h2 className="font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1">
              {t(locale, 'navFavorites')}
            </h2>
            <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">{ux.accountFavsDesc}</p>
          </div>
          <span className="rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] px-2.5 py-0.5 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums">
            {favoriteIds.length}
          </span>
        </Link>

        <Link
          to="/favorites?tab=cart"
          className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3"
        >
          <div className="space-y-1">
            <ShoppingBag className="h-5 w-5 text-[#111111] dark:text-white" strokeWidth={1.9} />
            <h2 className="font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1">
              {ux.cartTitle}
            </h2>
            <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">{ux.accountCartDesc}</p>
          </div>
          <span className="rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] px-2.5 py-0.5 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums">
            {cartCount}
          </span>
        </Link>

        <Link
          to="/chat"
          className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3"
        >
          <div className="space-y-1">
            <MessageSquare className="h-5 w-5 text-[#0F8A43]" strokeWidth={1.9} />
            <h2 className="font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1">
              {ux.accountOrdersLink}
            </h2>
            <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">{ux.accountOrdersDesc}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-[#8C919B] shrink-0 mt-1" />
        </Link>
      </section>

      {/* Telegram Verification + Push Status (for signed-in users) */}
      {user && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <Link
            to="/chat"
            className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <BadgeCheck
                  className={`h-5 w-5 shrink-0 ${
                    user.telegramVerified ? 'text-[#0F8A43]' : 'text-[#8C919B]'
                  }`}
                />
                <h2 className="text-[14px] font-bold text-[#111111] dark:text-white">
                  {ux.accountTgTitle}
                </h2>
              </div>
              <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
                {user.telegramVerified ? ux.accountTgVerified : ux.accountTgPending}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8C919B] shrink-0" />
          </Link>

          <div className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 shrink-0 text-[#111111] dark:text-white" />
                <h2 className="text-[14px] font-bold text-[#111111] dark:text-white">
                  {ux.accountNotifTitle}
                </h2>
                {unreadNotifications > 0 && (
                  <span className="rounded-full bg-[#FF3B30] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
                {pushSubscribed && pushPermission === 'granted'
                  ? pwaCopy.notifPushActive
                  : pwaCopy.notifRealtimeTg}
              </p>
            </div>
            {pushSupported && !(pushSubscribed && pushPermission === 'granted') && (
              <button
                type="button"
                onClick={() => void enablePushNotifications()}
                className="shrink-0 rounded-[8px] bg-[#111111] dark:bg-white px-3 py-1.5 text-[12px] font-semibold text-white dark:text-[#111111] cursor-pointer"
              >
                ON
              </button>
            )}
          </div>
        </section>
      )}

      {/* Preferences with round flags */}
      <section className="mk-card p-5 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-4">
        <h2 className="font-display text-[16px] font-bold text-[#111111] dark:text-white">
          {ux.accountPreferences}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
              Language
            </label>
            <div className="flex items-center gap-2 h-11 rounded-[10px] border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3">
              <FlagIcon code={flagCodeForLocale(locale)} size={18} />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="w-full bg-transparent text-[13px] font-semibold text-[#111111] dark:text-white focus:outline-none cursor-pointer"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
              {t(locale, 'allCountries')}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['ALL', 'UZ', 'TJ'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCountryFilter(code as CountryCode | 'ALL')}
                  className={`inline-flex h-11 items-center justify-center gap-1 rounded-[10px] border text-[12px] font-semibold cursor-pointer ${
                    countryFilter === code
                      ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                      : 'border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#111111] dark:text-white'
                  }`}
                >
                  <FlagIcon code={code === 'ALL' ? 'all' : code === 'UZ' ? 'uz' : 'tg'} size={14} />
                  <span>{code === 'ALL' ? 'ALL' : code}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
              Theme
            </label>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[10px] border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[13px] font-semibold text-[#111111] dark:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
            </button>
          </div>
        </div>
      </section>

      {/* Separate Business Entry Card + App / Admin Links */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="mk-card p-5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <Store className="h-6 w-6 opacity-90" strokeWidth={1.85} />
            <h2 className="font-display text-[17px] font-extrabold">{ux.accountSellerCardTitle}</h2>
            <p className="text-[13px] opacity-80 leading-relaxed">{ux.accountSellerCardDesc}</p>
          </div>
          <Link
            to={user?.role === 'SELLER' ? '/seller' : '/for-sellers'}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-[10px] bg-white dark:bg-[#111111] px-4 text-[13px] font-bold text-[#111111] dark:text-white"
          >
            <span>{user?.role === 'SELLER' ? ux.accountOpenSeller : ux.sellOnBazarx}</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to="/app"
            className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20"
          >
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-[#111111] dark:text-white" />
              <span className="text-[14px] font-semibold text-[#111111] dark:text-white">
                {pwaCopy.appFooter}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8C919B]" />
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-[#0F8A43]" />
                <span className="text-[14px] font-semibold text-[#111111] dark:text-white">
                  {t(locale, 'navAdmin')}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-[#8C919B]" />
            </Link>
          )}

          <Link
            to="/privacy"
            className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20 dark:hover:border-white/20"
          >
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-[#525866] dark:text-[#A1A1AA]" />
              <span className="text-[14px] font-semibold text-[#111111] dark:text-white">
                {privacyLabel}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8C919B]" />
          </Link>

          {user ? (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-red-200 dark:border-red-500/30 flex items-center justify-between gap-3 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="h-5 w-5 text-[#DC2626] dark:text-red-400" />
                <span className="text-[14px] font-semibold text-[#DC2626] dark:text-red-400">
                  {deleteLabel}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-[#DC2626]/70" />
            </button>
          ) : (
            <Link
              to="/delete-account"
              className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20 dark:hover:border-white/20"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="h-5 w-5 text-[#DC2626] dark:text-red-400" />
                <span className="text-[14px] font-semibold text-[#111111] dark:text-white">
                  {deleteLabel}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-[#8C919B]" />
            </Link>
          )}
        </div>
      </section>

      <DeleteAccountModal open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </main>
  );
}
