import { Link } from 'react-router-dom';
import mobileAppIcon from '../assets/images/icon3d_mobile_app_1798397406037.jpg';
import { useApp } from '../lib/appContext';
import { formatDate, pickLocalized, t } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { BrandMark } from './BrandMark';
import { FlagIcon } from './FlagIcon';

export function Footer() {
  const { locale, meta } = useApp();
  const pwaCopy = getPwaCopy(locale);
  const ux = getUxCopy(locale);
  const topCategories = (meta?.categories || [])
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 6);

  return (
    <footer className="mt-12 border-t border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] pb-24 md:pb-0">
      <div className="mk-container py-8 md:py-10">
        {/* Clean 4-column Uzum-inspired footer structure */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Column 1: About / Catalog */}
          <div className="space-y-3 text-[13px]">
            <p className="font-semibold text-[#111111] dark:text-white">{t(locale, 'footerSections')}</p>
            <ul className="space-y-2 text-[#6E737D] dark:text-[#A1A1AA]">
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#111111] dark:hover:text-white transition-colors"
                  >
                    {pickLocalized(cat.name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: For Buyers */}
          <div className="space-y-3 text-[13px]">
            <p className="font-semibold text-[#111111] dark:text-white">{t(locale, 'footerForBuyers')}</p>
            <ul className="space-y-2 text-[#6E737D] dark:text-[#A1A1AA]">
              <li>
                <Link to="/catalog" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {t(locale, 'navCatalog')}
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {t(locale, 'navFavorites')}
                </Link>
              </li>
              <li>
                <Link to="/favorites?tab=cart" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {ux.cartTitle}
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {t(locale, 'navChat')}
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {ux.accountTitle}
                </Link>
              </li>
              <li>
                <Link to="/guide" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {locale === 'en'
                    ? 'User guide'
                    : locale === 'tg'
                      ? 'Дастурамал'
                      : locale === 'uz-Latn'
                        ? 'Qo‘llanma'
                        : locale === 'uz-Cyrl'
                          ? 'Қўлланма'
                          : 'Инструкция по использованию'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: For Entrepreneurs (separated clearly like Uzum Market) */}
          <div className="space-y-3 text-[13px]">
            <p className="font-semibold text-[#111111] dark:text-white">{ux.forEntrepreneurs}</p>
            <ul className="space-y-2 text-[#6E737D] dark:text-[#A1A1AA]">
              <li>
                <Link
                  to="/for-sellers"
                  className="font-medium text-[#111111] dark:text-white hover:underline transition-colors"
                >
                  {ux.sellOnBazarx}
                </Link>
              </li>
              <li>
                <Link to="/seller" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {ux.sellerSignIn}
                </Link>
              </li>
              <li>
                <Link to="/for-sellers#guide" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {ux.sellerGuide}
                </Link>
              </li>
              <li>
                <Link to="/auth?mode=register&role=SELLER" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                  {ux.becomeSeller}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: App + Exchange Rate */}
          <div className="space-y-4 text-[13px]">
            <div className="space-y-2.5">
              <p className="font-semibold text-[#111111] dark:text-white">{pwaCopy.appFooter}</p>
              <Link
                to="/app"
                className="inline-flex items-center gap-2.5 rounded-[12px] border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-white/[0.06] pl-2 pr-3.5 py-1.5 text-[12px] font-semibold text-[#111111] dark:text-white hover:bg-[#ECEEF2] dark:hover:bg-white/[0.12] transition-colors"
              >
                <span className="h-7 w-7 shrink-0 overflow-hidden rounded-[7px] bg-white dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.1]">
                  <img
                    src={mobileAppIcon}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span>iPhone &amp; Android (PWA)</span>
              </Link>
            </div>

            {meta?.settings && (
              <div className="rounded-[12px] bg-[#F5F5F7] dark:bg-white/[0.05] px-3 py-2.5 text-[12px] text-[#111111] dark:text-white font-mono tabular-nums space-y-1">
                <div className="flex items-center gap-1.5 font-sans font-semibold text-[11px] text-[#6E737D] dark:text-[#A1A1AA]">
                  <FlagIcon code="tg" size={12} />
                  <FlagIcon code="uz" size={12} />
                  <span>{t(locale, 'footerRatesLabel')}</span>
                </div>
                <div>1 TJS ≈ {meta.settings.uzsPerTjs} UZS</div>
                <div className="text-[#8C919B] text-[10px] font-sans">
                  {meta.settings.exchangeRateSource} · {formatDate(meta.settings.exchangeRateUpdatedAt, locale)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 border-t border-black/[0.06] dark:border-white/[0.08] pt-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#4B5563] dark:text-[#D4D4D8] font-medium">
              <Link to="/" className="inline-flex items-center gap-1.5 text-[#111111] dark:text-white font-display font-extrabold">
                <BrandMark className="w-5 h-5" />
                <span>BAZARX</span>
              </Link>
              <Link to="/legal" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                {t(locale, 'footerLegal')}
              </Link>
              <Link to="/privacy" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                {locale === 'en'
                  ? 'Privacy Policy'
                  : locale === 'tg'
                    ? 'Сиёсати махфият'
                    : locale === 'uz-Latn'
                      ? 'Maxfiylik siyosati'
                      : locale === 'uz-Cyrl'
                        ? 'Махфийлик сиёсати'
                        : 'Политика конфиденциальности'}
              </Link>
              <Link to="/delete-account" className="hover:text-[#111111] dark:hover:text-white transition-colors">
                {locale === 'en'
                  ? 'Delete account'
                  : locale === 'tg'
                    ? 'Нест кардани ҳисоб'
                    : locale === 'uz-Latn'
                      ? 'Akkauntni o‘chirish'
                      : locale === 'uz-Cyrl'
                        ? 'Аккаунтни ўчириш'
                        : 'Удаление аккаунта'}
              </Link>
              <span className="text-[#8C919B] font-normal">{t(locale, 'heroStatCommission')}</span>
            </div>
            <span className="text-[12px] text-[#8C919B]">
              © {new Date().getFullYear()} BAZARX · UZ / TJ · {t(locale, 'footerRights')}
            </span>
          </div>
          <p className="text-[11px] text-[#8C919B] leading-relaxed">
            {pwaCopy.disclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
