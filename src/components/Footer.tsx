import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { formatDate, pickLocalized, t } from '../lib/i18n';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { locale, meta } = useApp();
  const topCategories = (meta?.categories || [])
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <footer className="mt-14 border-t border-black/[0.06] bg-white pb-20 md:pb-0">
      <div className="mk-container py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-[#111111]">
              <BrandMark className="w-7 h-7" />
              <span className="font-display text-[18px] font-extrabold tracking-tight">BAZARX</span>
            </Link>
            <p className="text-[13px] text-[#6E737D] leading-relaxed">
              {t(locale, 'footerTagline')} {t(locale, 'footerNoCheckout')}
            </p>
            {meta?.settings && (
              <div className="rounded-[12px] bg-[#F5F5F7] px-3 py-2 text-[12px] text-[#111111] font-mono tabular-nums space-y-0.5">
                <div className="font-sans font-semibold text-[11px] text-[#6E737D]">
                  {t(locale, 'footerRatesLabel')}
                </div>
                <div>1 TJS ≈ {meta.settings.uzsPerTjs} UZS</div>
                <div className="text-[#8C919B] text-[10px]">
                  {meta.settings.exchangeRateSource} · {formatDate(meta.settings.exchangeRateUpdatedAt, locale)}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#111111]">{t(locale, 'footerSections')}</p>
            <ul className="space-y-1.5 text-[#6E737D]">
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#111111] transition-colors"
                  >
                    {pickLocalized(cat.name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#111111]">{t(locale, 'footerForBuyers')}</p>
            <ul className="space-y-1.5 text-[#6E737D]">
              <li>
                <Link to="/catalog" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'navCatalog')}
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'navFavorites')}
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'navChat')}
                </Link>
              </li>
              <li>
                <Link to="/app" className="hover:text-[#111111] transition-colors font-medium text-[#111111]">
                  Приложение (Android / iPhone)
                </Link>
              </li>
              <li>
                <Link to="/legal" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'footerLegal')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <p className="font-semibold text-[#111111]">{t(locale, 'footerForBusiness')}</p>
            <ul className="space-y-1.5 text-[#6E737D]">
              <li>
                <Link to="/seller" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'navSeller')}
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'signIn')}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#111111] transition-colors">
                  {t(locale, 'navAdmin')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-8 border-t border-black/[0.06] pt-4 text-[11px] text-[#8C919B] leading-relaxed">
          BAZARX — информационный каталог. Площадка не несёт ответственности за товары, цены и сделки, размещаемые продавцами, но старается поддерживать качество, модерацию и удобство сервиса.{' '}
          <Link to="/legal" className="underline hover:text-[#111111]">
            {t(locale, 'footerLegal')}
          </Link>
        </p>

        <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[#8C919B]">
          <span>© {new Date().getFullYear()} BAZARX · UZ / TJ · {t(locale, 'footerRights')}</span>
          <span>{t(locale, 'heroStatCommission')}</span>
        </div>
      </div>
    </footer>
  );
}
