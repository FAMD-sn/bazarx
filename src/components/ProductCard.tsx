import { memo, useEffect, useRef, useState, type MouseEvent } from 'react';
import { BadgeCheck, Heart, MapPin, Minus, Plus, ShoppingBag, Star } from './BazarIcons';
import { Link } from 'react-router-dom';
import { getCityLabel } from './CityPicker';
import { useApp } from '../lib/appContext';
import { formatApproxConversion, formatMoney, t } from '../lib/i18n';
import { triggerHaptic } from '../lib/native';
import { getProductPath } from '../lib/slug';
import type { ProductItem } from '../lib/types';

interface ProductCardProps {
  product: ProductItem;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const {
    locale,
    meta,
    isFavorite,
    toggleFavorite,
    cart,
    incrementCart,
    decrementCart,
    toast,
  } = useApp();
  const [imgFailed, setImgFailed] = useState(false);
  const [favPop, setFavPop] = useState(false);
  const popTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    };
  }, []);

  const text = product.translations[locale] || product.translations.ru || product.translations.en;
  const isFav = isFavorite(product.id);
  const rate = meta?.settings.uzsPerTjs || 1185;
  const approx = formatApproxConversion(product.price, product.currency, rate, locale);
  const qty = cart[product.id] || 0;
  const cityLabel = getCityLabel(meta?.regions || [], product.city, locale);
  const primaryImage = product.images?.[0] || '';
  const reviewCount = Number(product.reviewCount) || 0;
  const avgRating = Number(product.avgRating) || 0;
  const productHref = getProductPath(product);

  const handleToggleFav = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void triggerHaptic('light');
    setFavPop(true);
    if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setFavPop(false), 360);
    const saved = await toggleFavorite(product.id);
    if (saved) void triggerHaptic('success');
    toast(saved ? t(locale, 'inFavorites') : t(locale, 'tabFavorites'), 'success', '/favorites');
  };

  const handleAdd = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void triggerHaptic('light');
    incrementCart(product.id);
  };

  const handleDec = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void triggerHaptic('light');
    decrementCart(product.id);
  };

  const availabilityLabel =
    product.availability === 'IN_STOCK'
      ? t(locale, 'inStock')
      : product.availability === 'LIMITED'
        ? t(locale, 'limited')
        : product.availability === 'PREORDER'
          ? t(locale, 'preorder')
          : t(locale, 'outOfStock');

  return (
    <article className="bz-cv-auto group mk-card overflow-hidden flex flex-col bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.14] dark:hover:border-white/[0.18] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 h-full">
      <Link to={productHref} className="relative block aspect-square bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
        {primaryImage && !imgFailed ? (
          <img
            src={primaryImage}
            alt={text.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain p-2 sm:p-2.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <span className="text-[11px] font-semibold tracking-wide text-[#8C919B] line-clamp-2">
              {product.brand || 'BAZARX'}
            </span>
          </div>
        )}

        {product.isPromoted && (
          <span className="absolute left-2 top-2 rounded-[6px] bg-[#FF3B30] px-1.5 py-0.5 text-[10px] font-semibold tracking-tight text-white">
            {t(locale, 'adLabel')}
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={isFav ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
          className="bz-press absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 dark:bg-[#1C1C1E]/85 backdrop-blur-md text-[#111114] dark:text-white hover:bg-white cursor-pointer shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.1]"
        >
          <Heart
            className={`h-[17px] w-[17px] transition-colors ${isFav ? 'fill-[#FF3B30] text-[#FF3B30]' : ''} ${favPop ? 'bz-icon-pop' : ''}`}
            strokeWidth={1.8}
          />
        </button>

        {product.availability !== 'IN_STOCK' && (
          <span
            className={`absolute left-2 bottom-2 rounded-[6px] px-1.5 py-0.5 text-[10px] font-medium ${
              product.availability === 'OUT_OF_STOCK'
                ? 'bg-[#111111]/85 text-white'
                : 'bg-white/95 text-[#111111]'
            }`}
          >
            {availabilityLabel}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 gap-1.5">
        <div>
          <div className="font-display text-[17px] sm:text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-[#111114] dark:text-white tabular-nums">
            {formatMoney(product.price, product.currency, locale)}
          </div>
          <div className="text-[11px] text-[#8C919B] tabular-nums leading-tight mt-0.5">
            {approx.label}
          </div>
        </div>

        <Link
          to={productHref}
          className="text-[13px] font-medium leading-[1.34] text-[#111114] dark:text-[#F5F5F7] line-clamp-2 break-words hover:text-[#007AFF] dark:hover:text-[#0A84FF] transition-colors min-h-[35px]"
        >
          {text.title}
        </Link>

        {/* Real rating + city + verified store */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#6E737D] dark:text-[#AEAEB2] min-w-0">
          {reviewCount > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#111114] dark:text-white tabular-nums">
              <Star className="h-3 w-3 fill-[#FFB800] text-[#FFB800]" />
              {avgRating.toFixed(1)}
              <span className="font-normal text-[#8C919B]">({reviewCount})</span>
            </span>
          )}
          <span className="inline-flex items-center gap-0.5 truncate max-w-[126px]">
            <MapPin className="h-3 w-3 shrink-0 opacity-65" strokeWidth={1.85} />
            <span className="truncate">{cityLabel || product.store?.name || product.country}</span>
          </span>
          {product.store?.verificationStatus === 'VERIFIED' && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0F8A43]" strokeWidth={1.9} />
          )}
        </div>

        <div className="mt-auto pt-2">
          {qty === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="bz-press w-full h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] text-[12px] font-semibold text-white cursor-pointer whitespace-nowrap px-2"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>{t(locale, 'saveForContact')}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between h-11 sm:h-9 rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] px-1">
              <button
                type="button"
                onClick={handleDec}
                aria-label="Decrease"
                className="bz-press flex h-9 w-10 sm:h-7 sm:w-8 items-center justify-center rounded-[7px] bg-white dark:bg-[#23232A] text-[#111111] dark:text-white hover:bg-[#E5E7EB] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={1.9} />
              </button>
              <span className="text-[13px] font-bold text-[#111111] dark:text-white tabular-nums px-1">
                {qty}
              </span>
              <button
                type="button"
                onClick={handleAdd}
                aria-label="Increase"
                className="bz-press flex h-9 w-10 sm:h-7 sm:w-8 items-center justify-center rounded-[7px] bg-white dark:bg-[#23232A] text-[#111111] dark:text-white hover:bg-[#E5E7EB] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.9} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
});
