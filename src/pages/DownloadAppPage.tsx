import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  Moon,
  PlusSquare,
  RefreshCw,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useApp } from '../lib/appContext';
import {
  ANDROID_APK_URL,
  APP_VERSION,
  GITHUB_RELEASES_URL,
  PUBLIC_SITE_URL,
  detectPreferredPlatform,
  fetchLatestAppVersion,
  isIosNonSafari,
  isNativeApp,
  isNewerVersion,
  isStandaloneInstalled,
  type AppVersionManifest,
} from '../lib/appPlatform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const FAQ_ITEMS = [
  {
    q: 'Приложения на Android и iPhone одинаковые?',
    a: 'Да. И Android-приложение (APK), и версия для iPhone работают на единой платформе BAZARX — идентичный дизайн, каталог, чат с Telegram-верификацией, тёмная и светлая темы, корзина и все функции личного кабинета.',
  },
  {
    q: 'Почему на Android есть файл APK, а на iPhone — установка через Safari?',
    a: 'Android позволяет напрямую скачивать и устанавливать проверенные APK с GitHub. Apple технически запрещает установку файлов в обход App Store, поэтому для iPhone используется официальный полноэкранный режим через Safari — без предупреждений, без оплаты и с мгновенными обновлениями.',
  },
  {
    q: 'Как приходят обновления?',
    a: 'Версия для iPhone и PWA на Android обновляются автоматически при каждом открытии. Для APK каждая новая сборка автоматически публикуется в разделе Releases на GitHub, а само приложение уведомит вас, когда выйдет новая версия.',
  },
  {
    q: 'Безопасно ли скачивать APK?',
    a: 'Файл BAZARX.apk собирается автоматически из открытого исходного кода репозитория на GitHub Actions и публикуется напрямую в официальном разделе Releases проекта — без посредников и сторонних сайтов.',
  },
  {
    q: 'Работают ли уведомления на телефоне?',
    a: 'Да. Включите уведомления после входа в аккаунт: сообщения чата, подтверждение магазина и оплат приходят даже при закрытом приложении (на iPhone требуется iOS 16.4 или новее и запуск с экрана «Домой»).',
  },
];

export function DownloadAppPage() {
  const { toast } = useApp();
  const [platform, setPlatform] = useState<'android' | 'ios'>(() => detectPreferredPlatform());
  const [manifest, setManifest] = useState<AppVersionManifest | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneInstalled());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const inIosWebView = isIosNonSafari();
  const inNative = isNativeApp();

  useEffect(() => {
    let alive = true;
    fetchLatestAppVersion()
      .then((data) => {
        if (alive && data) setManifest(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const version = manifest?.version || APP_VERSION;
  const releasedAt = manifest?.releasedAt || '2026-12-23';
  const apkUrl = manifest?.apkUrl || ANDROID_APK_URL;
  const releasesUrl = manifest?.releasesUrl || GITHUB_RELEASES_URL;
  const shareUrl = `${PUBLIC_SITE_URL}app`;
  const hasNewerApk = inNative && isNewerVersion(manifest);

  const copyText = async (value: string, key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast(message, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast('Не удалось скопировать — выделите ссылку вручную.', 'error');
    }
  };

  const handlePwaInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      toast('BAZARX успешно установлен!', 'success');
    }
    setInstallPrompt(null);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Приложение BAZARX',
          text: 'Скачайте приложение BAZARX для Android или установите на iPhone:',
          url: shareUrl,
        });
        return;
      } catch {
        // user canceled or unsupported
      }
    }
    await copyText(shareUrl, 'share', 'Ссылка на загрузку приложения скопирована!');
  };

  return (
    <main className="min-h-screen pb-24 md:pb-12">
      <div className="mk-container max-w-4xl py-5 sm:py-8 space-y-5 sm:space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.06] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            На главную
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.06] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] transition-colors cursor-pointer"
          >
            {copiedKey === 'share' ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Share className="h-4 w-4" />
            )}
            Поделиться
          </button>
        </div>

        {/* Hero Card */}
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-[22px] bg-[#111111] p-3">
              <BrandMark className="h-full w-full" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-bold text-[#111111] tabular-nums">
                  v{version}
                </span>
                <span className="text-[12px] text-[#6E737D]">Обновлено {releasedAt}</span>
                {installed && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Установлено
                  </span>
                )}
              </div>
              <h1 className="font-display text-[24px] sm:text-[32px] font-extrabold tracking-tight text-[#111111] leading-tight">
                Приложение BAZARX
              </h1>
              <p className="mt-1.5 text-[14px] sm:text-[15px] text-[#6E737D] leading-relaxed max-w-2xl">
                Полноценное приложение для <strong className="text-[#111111]">Android</strong> и{' '}
                <strong className="text-[#111111]">iPhone</strong> — полностью одинаковый интерфейс и все возможности сайта в одном клике от главного экрана.
              </p>
            </div>
          </div>

          {hasNewerApk && (
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div>
                <p className="text-[13px] font-bold text-[#111111]">
                  Доступна новая версия BAZARX v{manifest?.version}
                </p>
                <p className="text-[12px] text-[#6E737D]">
                  У вас установлена v{APP_VERSION}. Скачайте свежий APK поверх текущей версии — данные сохранятся.
                </p>
              </div>
              <a
                href={apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] transition-colors"
              >
                <Download className="h-4 w-4" />
                Обновить
              </a>
            </div>
          )}

          {/* Platform Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F0F1F4] p-1.5 max-w-md">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13px] sm:text-[14px] font-bold transition-colors cursor-pointer ${
                platform === 'android'
                  ? 'bg-white text-[#111111] shadow-sm'
                  : 'text-[#6E737D] hover:text-[#111111]'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              Android
            </button>
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13px] sm:text-[14px] font-bold transition-colors cursor-pointer ${
                platform === 'ios'
                  ? 'bg-white text-[#111111] shadow-sm'
                  : 'text-[#6E737D] hover:text-[#111111]'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              iPhone / iPad
            </button>
          </div>

          {/* Android Panel */}
          {platform === 'android' ? (
            <div className="mt-6 space-y-5">
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={apkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#111111] px-6 py-4 text-[15px] font-bold text-white hover:bg-[#262626] transition-colors"
                >
                  <Download className="h-5 w-5" />
                  Скачать BAZARX.apk (v{version})
                </a>
                {installPrompt && !installed && (
                  <button
                    type="button"
                    onClick={handlePwaInstall}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-black/[0.12] bg-[#F5F5F7] px-5 py-4 text-[14px] font-bold text-[#111111] hover:bg-[#E8E9EC] transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    Установить без APK
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#6E737D]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Прямая сборка из GitHub Releases
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" />
                  Android 6.0 и новее
                </span>
                <a
                  href={releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:underline"
                >
                  Все версии на GitHub
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-1.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                    1
                  </span>
                  <h3 className="text-[14px] font-bold text-[#111111]">Скачайте APK</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    Нажмите «Скачать BAZARX.apk» — файл сохранится в «Загрузки» на вашем телефоне.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-1.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                    2
                  </span>
                  <h3 className="text-[14px] font-bold text-[#111111]">Разрешите установку</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    Откройте скачанный файл и при запросе разрешите установку из браузера.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-1.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                    3
                  </span>
                  <h3 className="text-[14px] font-bold text-[#111111]">Пользуйтесь</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    Готово! Иконка BAZARX появится на экране — полноэкранный режим, чат и кнопка «Назад».
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* iPhone / iPad Panel */
            <div className="mt-6 space-y-5">
              {inIosWebView && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5">
                  <p className="text-[13px] font-bold text-[#111111]">
                    Откройте эту страницу в браузере Safari
                  </p>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    Вы открыли сайт внутри Telegram, Chrome или другого приложения. Чтобы добавить BAZARX как полноценное приложение на iPhone, скопируйте ссылку и откройте её в <strong className="text-[#111111]">Safari</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(PUBLIC_SITE_URL, 'safari', 'Ссылка скопирована — вставьте её в Safari!')
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] cursor-pointer"
                  >
                    {copiedKey === 'safari' ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    Скопировать ссылку для Safari
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                      1
                    </span>
                    <Share className="h-4 w-4 text-[#111111]" />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#111111]">Нажмите «Поделиться»</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    В нижней панели браузера Safari нажмите значок квадрата со стрелкой вверх.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                      2
                    </span>
                    <PlusSquare className="h-4 w-4 text-[#111111]" />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#111111]">На экран «Домой»</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    Пролистайте меню чуть ниже и выберите пункт «На экран „Домой“».
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white">
                      3
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#111111]">Нажмите «Добавить»</h3>
                  <p className="text-[12px] text-[#6E737D] leading-relaxed">
                    BAZARX появится на рабочем столе как отдельное приложение без рамок браузера.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    copyText(PUBLIC_SITE_URL, 'ios-link', 'Ссылка для Safari скопирована!')
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-4 py-2.5 text-[13px] font-bold text-[#111111] hover:bg-[#E8E9EC] transition-colors cursor-pointer"
                >
                  {copiedKey === 'ios-link' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Скопировать ссылку BAZARX
                </button>
                <span className="text-[12px] text-[#6E737D]">
                  iOS 16.4+ поддерживает фоновые уведомления, офлайн-кэш и автообновления.
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Feature Parity */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              icon: MessageSquare,
              title: 'Нативный чат',
              desc: 'На весь экран, верификация через Telegram и мгновенная очистка базы.',
            },
            {
              icon: Bell,
              title: 'Push-уведомления',
              desc: 'Узнавайте о новых сообщениях, подтверждении магазина и оплатах.',
            },
            {
              icon: RefreshCw,
              title: '100% как сайт',
              desc: 'Единый код для Web, Android и iPhone — всегда свежие функции.',
            },
            {
              icon: Moon,
              title: 'Тёмная и светлая темы',
              desc: 'Чёткая читаемость днём и ночью, статус-бар подстраивается сам.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-black/[0.06] bg-white p-4 space-y-1.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111]">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-[14px] font-bold text-[#111111]">{item.title}</h2>
                <p className="text-[12px] text-[#6E737D] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        {/* Changelog */}
        {manifest?.notes && manifest.notes.length > 0 && (
          <section className="rounded-2xl border border-black/[0.06] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#111111]">Что нового в v{version}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E737D]">
                <WifiOff className="h-3 w-3" />
                Офлайн-оболочка
              </span>
            </div>
            <ul className="space-y-1.5 text-[13px] text-[#6E737D]">
              {manifest.notes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section className="rounded-2xl border border-black/[0.06] bg-white overflow-hidden divide-y divide-black/[0.06]">
          <div className="px-5 py-4">
            <h2 className="text-[16px] font-bold text-[#111111]">Частые вопросы</h2>
          </div>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
                >
                  <span className="text-[14px] font-semibold text-[#111111]">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6E737D] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-[13px] text-[#6E737D] leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
