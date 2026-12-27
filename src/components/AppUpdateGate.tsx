import { useEffect, useState } from 'react';
import { ArrowUpCircle, Download, X } from './BazarIcons';
import { useApp } from '../lib/appContext';
import { isNativeAndroid, openExternalUrl } from '../lib/native';
import type { Locale } from '../lib/types';
import { BrandMark } from './BrandMark';

const PLAY_STORE_MARKET_URI = 'market://details?id=com.dorosfamd.marketplace';
const PLAY_STORE_WEB_URL = 'https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace';

const COPY: Record<
  Locale,
  {
    requiredTitle: string;
    requiredDesc: string;
    optionalTitle: string;
    optionalDesc: string;
    updateBtn: string;
    laterBtn: string;
  }
> = {
  ru: {
    requiredTitle: 'Требуется обновление',
    requiredDesc: 'Вышла новая версия BazarX. Обновите приложение в один клик, чтобы продолжить покупки.',
    optionalTitle: 'Доступно обновление',
    optionalDesc: 'Установите свежую версию с новым дизайном и улучшениями.',
    updateBtn: 'Обновить',
    laterBtn: 'Позже',
  },
  tg: {
    requiredTitle: 'Навсозӣ лозим аст',
    requiredDesc: 'Версияи нави BazarX баромад. Барои идома додан барномаро бо як пахш нав кунед.',
    optionalTitle: 'Версияи нав дастрас аст',
    optionalDesc: 'Версияи навро бо дизайни беҳтар насб кунед.',
    updateBtn: 'Навсозӣ',
    laterBtn: 'Баъдтар',
  },
  'uz-Latn': {
    requiredTitle: 'Yangilash talab qilinadi',
    requiredDesc: 'BazarX ning yangi versiyasi chiqdi. Davom etish uchun ilovani bir bosishda yangilang.',
    optionalTitle: 'Yangi versiya mavjud',
    optionalDesc: 'Yaxshilangan dizayn va tezlik bilan yangilang.',
    updateBtn: 'Yangilash',
    laterBtn: 'Keyinroq',
  },
  'uz-Cyrl': {
    requiredTitle: 'Янгилаш талаб қилинади',
    requiredDesc: 'BazarX нинг янги версияси чиқди. Давом этиш учун иловани бир босишда янгиланг.',
    optionalTitle: 'Янги версия мавжуд',
    optionalDesc: 'Яхшиланган дизайн ва тезлик билан янгиланг.',
    updateBtn: 'Янгилаш',
    laterBtn: 'Кейинроқ',
  },
  en: {
    requiredTitle: 'Update required',
    requiredDesc: 'A newer version of BazarX is available. Update in one tap to continue shopping.',
    optionalTitle: 'Update available',
    optionalDesc: 'Install the latest version for improvements and bug fixes.',
    updateBtn: 'Update now',
    laterBtn: 'Later',
  },
};

export function AppUpdateGate() {
  const { meta, locale } = useApp();
  const [installedCode, setInstalledCode] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    let alive = true;
    import('@capacitor/app')
      .then(({ App }) => App.getInfo())
      .then((info) => {
        if (!alive) return;
        const parsed = Number(info.build);
        if (Number.isFinite(parsed) && parsed > 0) {
          setInstalledCode(parsed);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!isNativeAndroid() || installedCode === null || !meta?.appVersion) return null;

  const { minVersionCode, latestVersionCode, latestVersionName, updateUrl } = meta.appVersion;
  const copy = COPY[locale] || COPY.ru;
  const targetUrl = updateUrl || PLAY_STORE_WEB_URL;

  const handleUpdate = async () => {
    try {
      await openExternalUrl(
        targetUrl.includes('play.google.com/store/apps/details') ? PLAY_STORE_MARKET_URI : targetUrl
      );
    } catch {
      await openExternalUrl(targetUrl);
    }
  };

  if (installedCode < minVersionCode) {
    return (
      <div
        role="alertdialog"
        aria-modal="true"
        className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-white dark:bg-[#0B0B0D] px-6 text-center pt-safe pb-safe"
      >
        <BrandMark className="w-16 h-16 mb-5" />
        <h1 className="font-display text-[24px] font-extrabold text-[#111111] dark:text-white leading-tight">
          {copy.requiredTitle}
        </h1>
        <p className="mt-2.5 max-w-xs text-[14px] text-[#525866] dark:text-[#A1A1AA] leading-relaxed">
          {copy.requiredDesc}
        </p>
        {latestVersionName && (
          <p className="mt-2 text-[12px] font-medium text-[#8C919B] tabular-nums">
            v{latestVersionName}
          </p>
        )}
        <button
          type="button"
          onClick={() => void handleUpdate()}
          className="mt-6 inline-flex h-12 min-w-[210px] items-center justify-center gap-2 rounded-[14px] bg-[#2563EB] hover:bg-[#1D4ED8] px-7 text-[15px] font-bold text-white shadow-sm active:scale-[0.97] transition-all cursor-pointer"
        >
          <Download className="h-4 w-4" strokeWidth={2.2} />
          <span>{copy.updateBtn}</span>
        </button>
      </div>
    );
  }

  if (!dismissed && installedCode < latestVersionCode) {
    return (
      <div className="bz-keyboard-hide fixed bottom-[82px] inset-x-3 z-40 md:bottom-5 md:left-auto md:right-5 md:w-[360px] rounded-[16px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] p-3.5 shadow-xl flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#2563EB]/12 text-[#2563EB]">
          <ArrowUpCircle className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#111111] dark:text-white leading-tight">
            {copy.optionalTitle} {latestVersionName ? `· v${latestVersionName}` : ''}
          </p>
          <p className="text-[11px] text-[#525866] dark:text-[#A1A1AA] truncate mt-0.5">
            {copy.optionalDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleUpdate()}
          className="h-9 shrink-0 rounded-[10px] bg-[#2563EB] px-3.5 text-[12px] font-bold text-white active:scale-[0.96] transition-transform cursor-pointer"
        >
          {copy.updateBtn}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={copy.laterBtn}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6E737D] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return null;
}
