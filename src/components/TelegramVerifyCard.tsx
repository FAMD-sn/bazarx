import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { TelegramPlaneIcon } from './MarketplaceIcons';

interface TelegramVerifyStatus {
  telegramVerified: boolean;
  telegramPhone: string | null;
  telegramUsername: string | null;
  botConfigured: boolean;
  botUsername: string | null;
  latestSession: {
    id: string;
    phone: string;
    country: 'TJ' | 'UZ';
    username?: string;
    status: string;
    contactConfirmed: boolean;
    expiresAt: string;
    deepLink: string | null;
  } | null;
}

interface TelegramVerifyCardProps {
  title?: string;
  description?: string;
  onVerified?: () => void;
  compact?: boolean;
}

export function TelegramVerifyCard({
  title = 'Подтвердите Telegram для чата',
  description = 'Чтобы защитить продавцов от спама и фейков, покупатели подтверждают номер (+992 / +998) через нашего Telegram-бота. Это займёт 20 секунд.',
  onVerified,
  compact = false,
}: TelegramVerifyCardProps) {
  const { apiFetch, refreshUser, toast } = useApp();
  const [status, setStatus] = useState<TelegramVerifyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const data = await apiFetch<TelegramVerifyStatus>('/api/telegram/verify/status');
      setStatus(data);
      if (data.telegramVerified) {
        await refreshUser();
        onVerified?.();
      }
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, [apiFetch, refreshUser, onVerified]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  // Automatically check status every 4s while user is interacting with the bot
  useEffect(() => {
    const active = status?.latestSession?.status;
    if (active !== 'PENDING_BOT' && active !== 'OTP_SENT') return;
    const timer = window.setInterval(() => {
      void loadStatus();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [status?.latestSession?.status, loadStatus]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch('/api/telegram/verify/start', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          username: username.trim().replace(/^@/, '') || undefined,
        }),
      });
      await loadStatus();
      toast('Ссылка на Telegram-бота готова! Нажмите кнопку ниже.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось начать верификацию.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch('/api/telegram/verify/confirm', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() }),
      });
      setCode('');
      await refreshUser();
      await loadStatus();
      toast('Telegram подтверждён! Теперь можно писать продавцам.', 'success');
      onVerified?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неверный код.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#6E737D]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Проверяю статус Telegram…
      </div>
    );
  }

  if (status?.telegramVerified) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 text-[#0F8A43] shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#111111]">Telegram подтверждён</p>
          <p className="text-xs text-[#6E737D] font-mono truncate">
            {status.telegramPhone}
            {status.telegramUsername ? ` · @${status.telegramUsername}` : ''}
          </p>
        </div>
      </div>
    );
  }

  const session = status?.latestSession;
  const waitingForBot = session?.status === 'PENDING_BOT' || session?.status === 'OTP_SENT';

  return (
    <div
      className={`rounded-2xl border border-black/[0.08] bg-white ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-4`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#229ED9]/15 text-[#229ED9]">
          <TelegramPlaneIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111111] leading-snug">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6E737D] leading-relaxed">{description}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {!status?.botConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          Telegram-бот пока не настроен на сервере. Обратитесь к администратору площадки.
        </div>
      )}

      {/* Step 1: Enter phone & get bot link */}
      <form onSubmit={handleStart} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#111111]">
              Номер телефона (+992 / +998) *
            </label>
            <input
              type="tel"
              required
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+992 90 123 45 67"
              className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 h-[44px] text-[16px] sm:text-sm font-mono text-[#111111] outline-none focus:border-[#111111]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#111111]">
              Telegram @username (по желанию)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@my_telegram"
              className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 h-[44px] text-[16px] sm:text-sm text-[#111111] outline-none focus:border-[#111111]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy || !phone.trim()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-5 h-[44px] text-sm font-bold text-white disabled:opacity-50 cursor-pointer transition-colors"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {waitingForBot ? 'Создать новую ссылку' : 'Получить ссылку в бота'}
        </button>
      </form>

      {/* Step 2: Open bot & share contact */}
      {waitingForBot && session && (
        <div className="rounded-2xl border border-[#229ED9]/30 bg-[#229ED9]/[0.06] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#111111]">
              Шаг 2. Откройте бота и нажмите «Поделиться контактом»
            </p>
            <button
              type="button"
              onClick={() => void loadStatus()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#229ED9] hover:underline cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Обновить
            </button>
          </div>

          {session.deepLink && (
            <a
              href={session.deepLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1c8cc2] px-4 h-[46px] text-sm font-bold text-white transition-colors"
            >
              <TelegramPlaneIcon className="h-4 w-4" />
              Открыть @{status?.botUsername}
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          )}

          {/* Step 3: Enter 6-digit OTP code */}
          <form onSubmit={handleConfirm} className="flex flex-col sm:flex-row gap-2 pt-1">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-значный код из бота"
              className="flex-1 rounded-xl border border-black/[0.12] bg-white px-3.5 h-[44px] text-[16px] sm:text-sm font-mono tracking-[0.2em] text-center text-[#111111] outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F8A43] hover:bg-[#0c7438] px-5 h-[44px] text-sm font-bold text-white disabled:opacity-50 cursor-pointer transition-colors"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Подтвердить
            </button>
          </form>
        </div>
      )}

      <p className="text-[11px] text-[#6E737D] leading-relaxed">
        Номер и @username видны только тому продавцу, которому вы пишете в чате — чтобы он мог быстро связаться с вами по заказу.
      </p>
    </div>
  );
}
