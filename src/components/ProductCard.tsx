import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Heart, Minus, Plus, Star } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { formatApproxConversion, formatMoney, t } from '../lib/i18n';
import type { ProductItem } from '../lib/types';

export function ProductCard({ product }: { product: ProductItem }) {
  const { locale, meta, user, apiFetch, refreshUser, toast, cart, incrementCart, decrementCart } =
    useApp();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const tx = product.translations[locale] || product.translations.ru || product.translations.en;
  const uzsPerTjs = meta?.settings.uzsPerTjs || 1185;
  const approx = formatApproxConversion(product.price, product.currency, uzsPerTjs, locale);
  const isFav = user?.favoriteProductIds?.includes(product.id) || false;
  const qty = cart[product.id] || 0;

  const hasSecondImage = product.images.length > 1;
  const activeImg = hovered && hasSecondImage ? product.images[1] : product.images[0] || '';
  const showActiveImg = Boolean(activeImg && !failedSrcs[activeImg]);

  const handleToggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast(t(locale, 'signInRequiredTitle'), 'info');
      navigate('/auth');
      return;
    }
    try {
      await apiFetch(`/api/favorites/products/${product.id}`, { method: 'POST' });
      await refreshUser();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    incrementCart(product.id);
    if (user && !user.savedForContactIds.includes(product.id)) {
      apiFetch(`/api/saved-list/${product.id}`, { method: 'POST' })
        .then(() => refreshUser())
        .catch(() => {});
    }
  };

  const availabilityLabel =
    product.availability === 'IN_STOCK'
      ? t(locale, 'inStock')
      : product.availability === 'LIMITED'
        ? t(locale, 'limited')
        : product.availability === 'PREORDER'
          ? t(locale, 'preorder')
          : t(locale, 'outOfStock');

  const isInStock = product.availability === 'IN_STOCK';

  return (
    <article
      className="mk-card mk-card-hover border border-black/[0.05] hover:border-black/[0.12] group relative flex flex-col p-2 sm:p-2.5 h-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 1. Image Box (aspect 4/5, #F0F1F4, rounded 12px) */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-[#F0F1F4]"
      >
        {showActiveImg ? (
          <img
            src={activeImg}
            alt={tx.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedSrcs((prev) => (prev[activeImg] ? prev : { ...prev, [activeImg]: true }))
            }
            className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[12px] font-medium text-[#8C919B] px-3 text-center">
            {product.brand || 'BAZARX'}
          </div>
        )}

        {/* Bottom-left factual badge (no fake discounts or urgency) */}
        {product.isPromoted ? (
          <span className="absolute bottom-2 left-2 rounded-[6px] bg-[#FF2E4C] px-1.5 py-0.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.01em] text-white">
            {t(locale, 'adLabel')}
          </span>
        ) : product.availability === 'LIMITED' ? (
          <span className="absolute bottom-2 left-2 rounded-[6px] bg-[#111111]/80 backdrop-blur-xs px-1.5 py-0.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.01em] text-white">
            {t(locale, 'limited')}
          </span>
        ) : null}

        {/* Micro gallery dots if multiple images */}
        {hasSecondImage && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-xs">
            <span className={`h-1 w-1 rounded-full ${!hovered ? 'bg-white' : 'bg-white/50'}`} />
            <span className={`h-1 w-1 rounded-full ${hovered ? 'bg-white' : 'bg-white/50'}`} />
          </div>
        )}
      </Link>

      {/* Top-right 28px translucent white Heart button */}
      <button
        type="button"
        onClick={handleToggleFav}
        aria-label={isFav ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
        className={`absolute right-3.5 top-3.5 sm:right-4 sm:top-4 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer ${
          isFav
            ? 'bg-white text-[#FF2E4C]'
            : 'bg-white/85 text-[#6E737D] hover:bg-white hover:text-[#111111]'
        }`}
      >
        <Heart className={`h-4 w-4 ${isFav ? 'fill-[#FF2E4C]' : ''}`} strokeWidth={1.75} />
      </button>

      {/* 2. Price Row (tabular-nums immediately under photo) */}
      <div className="mt-2 sm:mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span className="text-[16px] sm:text-[19px] font-extrabold text-[#111111] tabular-nums leading-none">
          {formatMoney(product.price, product.currency, locale)}
        </span>
        <span className="text-[11px] sm:text-[12px] text-[#8C919B] tabular-nums leading-none">
          {approx.label}
        </span>
      </div>

      {/* 3. Title Row (14px Medium, brand + 2 lines max) */}
      <Link
        to={`/product/${product.slug}`}
        className="mt-1.5 line-clamp-2 text-[13px] sm:text-[14px] font-medium leading-[1.35] text-[#111111] hover:text-[#6E737D] transition-colors min-h-[36px] sm:min-h-[38px]"
      >
        <span className="text-[#6E737D] font-normal">{product.brand} </span>
        {tx.title}
      </Link>

      {/* 4. Store Verification / Views proof row (no fake review counts) */}
      <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#6E737D] min-w-0">
        {product.store?.verificationStatus === 'VERIFIED' ? (
          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0F8A43]" strokeWidth={1.75} />
        ) : (
          <Star className="h-3.5 w-3.5 shrink-0 text-[#FFB800] fill-[#FFB800]" strokeWidth={1.75} />
        )}
        <span className="truncate">{product.store?.name || product.brand}</span>
        {product.viewsCount > 0 && (
          <span className="shrink-0 text-[#8C919B] tabular-nums">({product.viewsCount})</span>
        )}
      </div>

      {/* 5. Delivery / Availability & Full-width CTA / Stepper */}
      <div className="mt-auto pt-2.5 space-y-2">
        <div
          className={`text-[12px] font-semibold leading-none ${
            isInStock ? 'text-[#0F8A43]' : 'text-[#6E737D]'
          }`}
        >
          {availabilityLabel} · <span className="capitalize font-medium text-[#8C919B]">{product.city}</span>
        </div>

        {qty === 0 ? (
          <button
            type="button"
            onClick={handleAdd}
            className="w-full h-[38px] rounded-[10px] bg-[#111111] text-[13px] font-semibold text-white hover:bg-[#262626] active:scale-[0.99] transition-all cursor-pointer"
          >
            {t(locale, 'saveForContact')}
          </button>
        ) : (
          <div className="flex items-center justify-between h-[38px] rounded-[10px] bg-[#F0F1F4] px-1">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                decrementCart(product.id);
              }}
              aria-label="Decrease quantity"
              className="flex h-8 w-9 items-center justify-center rounded-[8px] bg-white text-[#111111] hover:bg-[#E5E7EB] cursor-pointer"
            >
              <Minus className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <span className="text-[14px] font-bold text-[#111111] tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                incrementCart(product.id);
              }}
              aria-label="Increase quantity"
              className="flex h-8 w-9 items-center justify-center rounded-[8px] bg-white text-[#111111] hover:bg-[#E5E7EB] cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
