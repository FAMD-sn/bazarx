import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { FlagIcon, flagCodeForCountry } from '../components/FlagIcon';
import { apiUrl, isStaticWithoutApi, safeParseJson, STATIC_BACKEND_MESSAGE } from '../lib/api';
import { useApp } from '../lib/appContext';
import { translateApiError } from '../lib/errorI18n';
import { t } from '../lib/i18n';
import type { CountryCode, PublicUser } from '../lib/types';

export function AuthPage() {
  const { locale, setSession, toast, meta, refreshMeta } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role')?.toUpperCase() === 'SELLER' ? 'SELLER' : 'BUYER';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'BUYER' | 'SELLER'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState<CountryCode>('UZ');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsAdminSetup = Boolean(meta?.needsAdminSetup);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (isStaticWithoutApi()) {
      setError(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
      setBusy(false);
      return;
    }
    try {
      const endpoint = needsAdminSetup
        ? '/api/auth/admin-setup'
        : mode === 'login'
          ? '/api/auth/login'
          : '/api/auth/register';
      const body = needsAdminSetup
        ? { email, password, name }
        : mode === 'login'
          ? { email, password }
          : {
              email,
              password,
              name,
              role,
              preferredLocale: locale,
              preferredCountry: country,
              preferredCity: country === 'TJ' ? 'dushanbe' : 'tashkent',
            };
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'BAZARX',
        },
        body: JSON.stringify(body),
      });
      const { isJson, data } = await safeParseJson<{
        token?: string;
        user?: PublicUser;
        error?: string;
      }>(res);
      if (!isJson || !data) {
        throw new Error(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
      }
      if (!res.ok || !data.token || !data.user) {
        throw new Error(translateApiError(data.error || t(locale, 'authErrorDefault'), locale));
      }
      setSession(data.token, data.user);
      if (needsAdminSetup) await refreshMeta();
      toast(
        mode === 'login' && !needsAdminSetup ? t(locale, 'signIn') : t(locale, 'saved'),
        'success'
      );
      if (data.user.role === 'SUPER_ADMIN' || data.user.role === 'ADMIN') navigate('/admin');
      else if (data.user.role === 'SELLER') navigate('/seller');
      else navigate('/');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : t(locale, 'authErrorDefault');
      setError(translateApiError(rawMsg, locale));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-[420px] px-3 sm:px-4 pt-4 pb-24 sm:py-14">
      <div className="mk-card rounded-[18px] p-5 sm:p-7 border border-black/[0.06] space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandMark className="w-10 h-10" />
          <h1 className="text-[22px] font-bold text-[#111111] tracking-tight">
            {needsAdminSetup
              ? t(locale, 'authAdminSetupTitle')
              : mode === 'login'
                ? t(locale, 'authTitleLogin')
                : t(locale, 'authTitleRegister')}
          </h1>
          <p className="text-[13px] text-[#6E737D] leading-snug">
            {needsAdminSetup ? t(locale, 'authAdminSetupDesc') : t(locale, 'authSubtitle')}
          </p>
        </div>

        {!needsAdminSetup && (
          <div className="grid grid-cols-2 rounded-[10px] bg-[#F0F1F4] p-1 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-[8px] h-[36px] transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#111111]' : 'text-[#6E737D] hover:text-[#111111]'
              }`}
            >
              {t(locale, 'signIn')}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-[8px] h-[36px] transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#111111]'
                  : 'text-[#6E737D] hover:text-[#111111]'
              }`}
            >
              {t(locale, 'authTitleRegister')}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {(mode === 'register' || needsAdminSetup) && (
            <>
              {!needsAdminSetup && (
                <div className="grid grid-cols-2 gap-2 text-[13px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setRole('BUYER')}
                    className={`rounded-[10px] border h-[42px] transition-colors cursor-pointer ${
                      role === 'BUYER'
                        ? 'border-[#007AFF] bg-[#007AFF] dark:border-[#0A84FF] dark:bg-[#0A84FF] text-white'
                        : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] text-[#6E737D] dark:text-[#AEAEB2] hover:border-black/25 dark:hover:border-white/25'
                    }`}
                  >
                    {t(locale, 'authRoleBuyer')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('SELLER')}
                    className={`rounded-[10px] border h-[42px] transition-colors cursor-pointer ${
                      role === 'SELLER'
                        ? 'border-[#007AFF] bg-[#007AFF] dark:border-[#0A84FF] dark:bg-[#0A84FF] text-white'
                        : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] text-[#6E737D] dark:text-[#AEAEB2] hover:border-black/25 dark:hover:border-white/25'
                    }`}
                  >
                    {t(locale, 'authRoleSeller')}
                  </button>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-medium text-[#6E737D] dark:text-[#AEAEB2] mb-1">
                  {t(locale, 'authName')}
                </label>
                <input
                  required
                  type="text"
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111114] dark:text-white focus:border-[#007AFF] focus:bg-white dark:focus:bg-[#1C1C1E] focus:outline-none transition-colors"
                />
              </div>

              {!needsAdminSetup && (
                <div>
                  <label className="block text-[12px] font-medium text-[#6E737D] dark:text-[#AEAEB2] mb-1">
                    {t(locale, 'authCountry')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { code: 'UZ' as CountryCode, label: 'UZ · UZS' },
                      { code: 'TJ' as CountryCode, label: 'TJ · TJS' },
                    ]).map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setCountry(opt.code)}
                        className={`flex items-center justify-center gap-2 rounded-[10px] border h-[44px] text-[13px] font-semibold transition-colors cursor-pointer ${
                          country === opt.code
                            ? 'border-[#007AFF] bg-[#007AFF] dark:border-[#0A84FF] dark:bg-[#0A84FF] text-white'
                            : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#111114] dark:text-white hover:border-black/25 dark:hover:border-white/25'
                        }`}
                      >
                        <FlagIcon code={flagCodeForCountry(opt.code)} size={16} />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#6E737D] dark:text-[#AEAEB2] mb-1">
              {t(locale, 'authEmail')}
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111114] dark:text-white focus:border-[#007AFF] focus:bg-white dark:focus:bg-[#1C1C1E] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E737D] mb-1">
              {t(locale, 'authPassword')}
            </label>
            <input
              required
              type="password"
              minLength={mode === 'register' || needsAdminSetup ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#2C2C2E] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111114] dark:text-white focus:border-[#007AFF] focus:bg-white dark:focus:bg-[#1C1C1E] focus:outline-none transition-colors"
            />
          </div>

          {error && (
            <p className="rounded-[10px] bg-[#FF3B30]/[0.09] px-3.5 py-2.5 text-[12px] font-medium text-[#FF3B30]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] h-[46px] text-[14px] font-semibold text-white disabled:opacity-50 cursor-pointer transition-colors"
          >
            {busy
              ? t(locale, 'loading')
              : needsAdminSetup
                ? t(locale, 'authAdminSetupBtn')
                : mode === 'login'
                  ? t(locale, 'signIn')
                  : t(locale, 'authTitleRegister')}
          </button>
        </form>
      </div>
    </main>
  );
}
