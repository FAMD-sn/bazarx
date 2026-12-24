import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { translateApiError } from '../lib/errorI18n';
import { triggerHaptic } from '../lib/native';
import type { Locale } from '../lib/types';

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    bullet1: string;
    bullet2: string;
    bullet3: string;
    passwordLabel: string;
    confirmLabel: string;
    confirmHint: string;
    cancel: string;
    submit: string;
    submitting: string;
    success: string;
    errorInvalid: string;
  }
> = {
  ru: {
    title: 'Удалить аккаунт навсегда?',
    subtitle: 'Это действие необратимо. Все ваши данные будут полностью стёрты:',
    bullet1: 'Профиль, сессии, подписки на уведомления и верификация Telegram',
    bullet2: 'Ваши магазины, товары, фотографии в хранилище, отзывы и переписки',
    bullet3: 'Весь локальный кэш, корзина, избранное, история и черновики на этом устройстве',
    passwordLabel: 'Подтвердите паролем',
    confirmLabel: 'Введите слово DELETE для подтверждения',
    confirmHint: 'DELETE',
    cancel: 'Отмена',
    submit: 'Удалить навсегда',
    submitting: 'Удаляем данные...',
    success: 'Аккаунт и все локальные данные полностью удалены.',
    errorInvalid: 'Введите пароль и точно напечатайте DELETE.',
  },
  tg: {
    title: 'Ҳисобро барои ҳамеша нест кунем?',
    subtitle: 'Ин амал бебозгашт аст. Ҳамаи маълумоти шумо пурра тоза карда мешаванд:',
    bullet1: 'Профил, сессияҳо, огоҳиномаҳо ва тасдиқи Telegram',
    bullet2: 'Мағозаҳо, молҳо, суратҳо, тақризҳо ва чатҳо',
    bullet3: 'Тамоми кеши маҳаллӣ, сабад, дӯстдошта ва сиёҳнависҳо дар ин дастгоҳ',
    passwordLabel: 'Бо парол тасдиқ кунед',
    confirmLabel: 'Барои тасдиқ калимаи DELETE нависед',
    confirmHint: 'DELETE',
    cancel: 'Бекор кардан',
    submit: 'Барои ҳамеша нест кардан',
    submitting: 'Нест карда истодаем...',
    success: 'Ҳисоб ва ҳамаи маълумоти маҳаллӣ пурра нест карда шуданд.',
    errorInvalid: 'Паролро ворид кунед ва DELETE нависед.',
  },
  'uz-Latn': {
    title: 'Akkauntni butunlay o‘chirasizmi?',
    subtitle: 'Bu amalni ortga qaytarib bo‘lmaydi. Barcha ma’lumotlaringiz o‘chiriladi:',
    bullet1: 'Profil, sessiyalar, bildirishnomalar va Telegram tasdiqlash',
    bullet2: 'Do‘konlar, mahsulotlar, rasmlar, sharhlar va chatlar',
    bullet3: 'Qurilmadagi barcha kesh, savat, sevimlilar va qoralamalar',
    passwordLabel: 'Parol bilan tasdiqlang',
    confirmLabel: 'Tasdiqlash uchun DELETE so‘zini yozing',
    confirmHint: 'DELETE',
    cancel: 'Bekor qilish',
    submit: 'Butunlay o‘chirish',
    submitting: 'O‘chirilmoqda...',
    success: 'Akkaunt va barcha mahalliy ma’lumotlar butunlay o‘chirildi.',
    errorInvalid: 'Parolni kiriting va DELETE so‘zini aniq yozing.',
  },
  'uz-Cyrl': {
    title: 'Аккаунтни бутунлай ўчирасизми?',
    subtitle: 'Бу амални ортга қайтариб бўлмайди. Барча маълумотларингиз ўчирилади:',
    bullet1: 'Профил, сессиялар, билдиришномалар ва Telegram тасдиқлаш',
    bullet2: 'Дўконлар, маҳсулотлар, расмлар, шарҳлар ва чатлар',
    bullet3: 'Қурилмадаги барча кеш, сават, севимлилар ва қораламалар',
    passwordLabel: 'Парол билан тасдиқланг',
    confirmLabel: 'Тасдиқлаш учун DELETE сўзини ёзинг',
    confirmHint: 'DELETE',
    cancel: 'Бекор қилиш',
    submit: 'Бутунлай ўчириш',
    submitting: 'Ўчирилмоқда...',
    success: 'Аккаунт ва барча маҳаллий маълумотлар бутунлай ўчирилди.',
    errorInvalid: 'Паролни киритинг ва DELETE сўзини аниқ ёзинг.',
  },
  en: {
    title: 'Delete your account permanently?',
    subtitle: 'This action cannot be undone. All of your data will be wiped:',
    bullet1: 'Profile, active sessions, push subscriptions, and Telegram verification',
    bullet2: 'Your stores, products, stored photos, reviews, and chat messages',
    bullet3: 'All local cache, cart, favorites, history, and drafts on this device',
    passwordLabel: 'Confirm with your password',
    confirmLabel: 'Type DELETE to confirm',
    confirmHint: 'DELETE',
    cancel: 'Cancel',
    submit: 'Delete forever',
    submitting: 'Deleting account...',
    success: 'Your account and all local cache have been permanently deleted.',
    errorInvalid: 'Enter your password and type DELETE exactly.',
  },
};

interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeleteAccountModal({ open, onClose }: DeleteAccountModalProps) {
  const { locale, apiFetch, resetAllLocalState, toast } = useApp();
  const navigate = useNavigate();
  const copy = COPY[locale] || COPY.ru;

  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPassword('');
    setConfirmText('');
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    const onAndroidBack = (e: Event) => {
      if (!busy) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('bazarx:android-back', onAndroidBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bazarx:android-back', onAndroidBack);
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  const canSubmit = password.length > 0 && confirmText.trim().toUpperCase() === 'DELETE' && !busy;

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || confirmText.trim().toUpperCase() !== 'DELETE') {
      setError(copy.errorInvalid);
      return;
    }
    setBusy(true);
    setError(null);
    void triggerHaptic('warning');
    try {
      await apiFetch('/api/auth/account', {
        method: 'DELETE',
        body: JSON.stringify({ password, confirmation: 'DELETE' }),
      });
      await resetAllLocalState();
      void triggerHaptic('success');
      toast(copy.success, 'success');
      onClose();
      navigate('/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : copy.errorInvalid;
      setError(translateApiError(msg, locale));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-account-title"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={() => !busy && onClose()}
      />
      <div className="relative z-10 w-full sm:max-w-md rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#16161B] border border-black/[0.08] dark:border-white/[0.12] p-5 sm:p-6 pb-safe space-y-4 bz-enter">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/12 text-[#DC2626] dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2
              id="delete-account-title"
              className="font-display text-[18px] font-extrabold text-[#111111] dark:text-white leading-tight"
            >
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label={copy.cancel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#6E737D] hover:bg-[#F0F1F4] dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-[13px] text-[#525866] dark:text-[#C4C4CE] leading-relaxed">
          {copy.subtitle}
        </p>

        <ul className="space-y-1.5 rounded-xl bg-red-50/80 dark:bg-red-950/30 border border-red-200/70 dark:border-red-500/25 p-3.5 text-[12px] text-red-900 dark:text-red-200">
          <li>• {copy.bullet1}</li>
          <li>• {copy.bullet2}</li>
          <li>• {copy.bullet3}</li>
        </ul>

        <form onSubmit={handleConfirmDelete} className="space-y-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#525866] dark:text-[#C4C4CE] mb-1">
              {copy.passwordLabel}
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.15] bg-[#F5F5F7] dark:bg-[#111114] px-3.5 text-[16px] sm:text-[14px] text-[#111111] dark:text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#525866] dark:text-[#C4C4CE] mb-1">
              {copy.confirmLabel}
            </label>
            <input
              type="text"
              required
              autoCapitalize="characters"
              autoCorrect="off"
              placeholder={copy.confirmHint}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.15] bg-[#F5F5F7] dark:bg-[#111114] px-3.5 text-[16px] sm:text-[14px] font-mono text-[#111111] dark:text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 px-3 py-2 text-[12px] font-medium text-[#DC2626] dark:text-red-300">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.16] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 cursor-pointer"
            >
              {copy.cancel}
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[12px] bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 text-[13px] font-bold text-white cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{copy.submitting}</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>{copy.submit}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
