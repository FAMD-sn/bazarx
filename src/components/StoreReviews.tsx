import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { BadgeCheck, ShieldCheck, Star, Trash2 } from './BazarIcons';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { formatDate, pickLocalized } from '../lib/i18n';
import { getReviewsCopy } from '../lib/reviewsI18n';
import type { StoreReviewItem } from '../lib/types';

interface StoreReviewsProps {
  storeSlug: string;
  storeName: string;
  onStatsChange?: (stats: { avgRating: number; reviewCount: number }) => void;
}

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'];

export function StoreReviews({ storeSlug, storeName, onStatsChange }: StoreReviewsProps) {
  const { locale, user, apiFetch, toast } = useApp();
  const copy = getReviewsCopy(locale);
  const onStatsChangeRef = useRef(onStatsChange);
  onStatsChangeRef.current = onStatsChange;

  const [reviews, setReviews] = useState<StoreReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [breakdown, setBreakdown] = useState<Record<number, number>>({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !authorName) setAuthorName(user.name);
  }, [user?.name, authorName]);

  const loadReviews = useCallback(
    async (pageNum: number, append = false) => {
      try {
        if (!append) {
          setLoading(true);
          setLoadFailed(false);
        }
        const res = await apiFetch<{
          items: StoreReviewItem[];
          total: number;
          page: number;
          totalPages: number;
          avgRating: number;
          reviewCount: number;
          breakdown: Record<number, number>;
        }>(`/api/stores/${encodeURIComponent(storeSlug)}/reviews?page=${pageNum}&limit=8`);
        setReviews((prev) => (append ? [...prev, ...(res.items || [])] : res.items || []));
        setAvgRating(res.avgRating || 0);
        setReviewCount(res.reviewCount || 0);
        setBreakdown(res.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
        setPage(res.page || 1);
        setTotalPages(res.totalPages || 1);
        onStatsChangeRef.current?.({
          avgRating: res.avgRating || 0,
          reviewCount: res.reviewCount || 0,
        });
      } catch {
        if (!append) setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [apiFetch, storeSlug]
  );

  useEffect(() => {
    void loadReviews(1, false);
  }, [loadReviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      toast(copy.errRating, 'error');
      return;
    }
    const clean = comment.trim();
    if (clean.length < 3) {
      toast(copy.errComment, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        review: StoreReviewItem;
        avgRating: number;
        reviewCount: number;
      }>(`/api/stores/${encodeURIComponent(storeSlug)}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating,
          comment: clean,
          authorName: user?.name || authorName.trim() || undefined,
        }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setAvgRating(res.avgRating);
      setReviewCount(res.reviewCount);
      setBreakdown((prev) => ({ ...prev, [rating]: (prev[rating] || 0) + 1 }));
      setComment('');
      onStatsChangeRef.current?.({ avgRating: res.avgRating, reviewCount: res.reviewCount });
      toast(copy.submitted, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (rev: StoreReviewItem) => {
    const endpoint =
      rev.source === 'product'
        ? `/api/reviews/${encodeURIComponent(rev.id)}`
        : `/api/store-reviews/${encodeURIComponent(rev.id)}`;
    try {
      await apiFetch<{ ok: boolean }>(endpoint, { method: 'DELETE' });
      toast(copy.deleted, 'info');
      void loadReviews(1, false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  const activeStar = hoverRating || rating;
  const headingText =
    locale === 'en'
      ? `Store reviews`
      : locale === 'tg'
        ? 'Тақризҳо дар бораи мағоза'
        : locale === 'uz-Latn'
          ? 'Do‘kon haqida sharhlar'
          : locale === 'uz-Cyrl'
            ? 'Дўкон ҳақида шарҳлар'
            : 'Отзывы о магазине';
  const placeholderText =
    locale === 'en'
      ? `Share your experience with ${storeName}...`
      : locale === 'tg'
        ? `Дар бораи кори мағозаи «${storeName}» нависед...`
        : locale === 'uz-Latn'
          ? `«${storeName}» do‘koni xizmati haqida yozing...`
          : locale === 'uz-Cyrl'
            ? `«${storeName}» дўкони хизмати ҳақида ёзинг...`
            : `Расскажите о сервисе, доставке и общении с магазином «${storeName}»...`;
  const emptyText =
    locale === 'en'
      ? 'No store reviews yet — be the first to share your experience.'
      : locale === 'tg'
        ? 'Ҳоло тақриз нест — аввалин шуда фикратонро дар бораи мағоза нависед.'
        : locale === 'uz-Latn'
          ? 'Hozircha sharh yo‘q — do‘kon haqida birinchi bo‘lib fikr qoldiring.'
          : locale === 'uz-Cyrl'
            ? 'Ҳозирча шарҳ йўқ — дўкон ҳақида биринчи бўлиб фикр қолдиринг.'
            : 'Пока нет отзывов о магазине — станьте первым, кто поделится впечатлением.';
  const productRefLabel =
    locale === 'en'
      ? 'Product'
      : locale === 'tg'
        ? 'Мол'
        : locale === 'uz-Latn'
          ? 'Mahsulot'
          : locale === 'uz-Cyrl'
            ? 'Маҳсулот'
            : 'Товар';
  const storeSourceLabel =
    locale === 'en'
      ? 'Store review'
      : locale === 'tg'
        ? 'Дар бораи мағоза'
        : locale === 'uz-Latn'
          ? 'Do‘kon sharhi'
          : locale === 'uz-Cyrl'
            ? 'Дўкон шарҳи'
            : 'О магазине';

  return (
    <section
      id="store-reviews"
      className="rounded-[24px] p-5 sm:p-6 border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] space-y-6"
    >
      {/* Header + Rating Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-5">
        <div>
          <h2 className="font-display text-[20px] font-extrabold text-[#111114] dark:text-white">
            {headingText}
          </h2>
          <p className="text-[13px] text-[#6E737D] dark:text-[#98989D] mt-0.5 tabular-nums">
            {copy.countWord(reviewCount)}
          </p>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-center">
            <div className="font-display text-[32px] font-extrabold leading-none text-[#111114] dark:text-white tabular-nums">
              {reviewCount > 0 ? avgRating.toFixed(1) : '—'}
            </div>
            <div className="mt-1 flex items-center justify-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-3.5 w-3.5 ${
                    s <= Math.round(avgRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-[#D1D5DB] dark:text-[#3A3A3C]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="hidden sm:flex flex-col gap-1 w-36">
            {[5, 4, 3, 2, 1].map((star) => {
              const cnt = breakdown[star] || 0;
              const pct = reviewCount > 0 ? Math.round((cnt / reviewCount) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-[11px] tabular-nums">
                  <span className="w-3 text-right font-semibold text-[#6E737D] dark:text-[#98989D]">{star}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F2F2F7] dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-5 text-[#8E8E93]">{cnt}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Review Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[18px] bg-[#F2F2F7] dark:bg-[#2C2C2E] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[14px] font-bold text-[#111114] dark:text-white">{copy.writeTitle}</h3>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#6E737D] dark:text-[#AEAEB2]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F8A43] dark:text-[#34D399]" />
            {copy.rateLimitHint}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {!user && (
            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[#4B5563] dark:text-[#E5E5EA]">
                {copy.nameLabel}
              </label>
              <input
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="scroll-mt-24 scroll-mb-24 w-full h-10 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] px-3 text-[16px] sm:text-[13px] text-[#111114] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#007AFF]/60"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[12px] font-semibold text-[#4B5563] dark:text-[#E5E5EA]">
              {copy.ratingLabel}
            </label>
            <div className="flex items-center gap-1 h-10">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  aria-label={`${star}`}
                  className="p-1 cursor-pointer transition-transform active:scale-90"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= activeStar
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#D1D5DB] dark:text-[#52525B]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-[13px] font-bold text-[#111114] dark:text-white tabular-nums">
                {rating}/5
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[12px] font-semibold text-[#4B5563] dark:text-[#E5E5EA]">
            {copy.commentLabel}
          </label>
          <textarea
            required
            minLength={3}
            maxLength={1000}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={placeholderText}
            className="scroll-mt-24 scroll-mb-28 w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] p-3 text-[16px] sm:text-[13px] text-[#111114] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#007AFF]/60 resize-y"
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#8E8E93] tabular-nums">{comment.length}/1000</span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 text-[13px] font-semibold text-white hover:bg-[#0066D6] dark:hover:bg-[#409CFF] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? copy.submitting : copy.submit}
            </button>
          </div>
        </div>
      </form>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-20 rounded-xl mk-skeleton" />
          <div className="h-20 rounded-xl mk-skeleton" />
        </div>
      ) : loadFailed ? (
        <div className="py-6 text-center space-y-3">
          <p className="text-[13px] text-[#6E737D] dark:text-[#98989D]">
            {locale === 'en' ? 'Could not load reviews' : 'Не удалось загрузить отзывы'}
          </p>
          <button
            type="button"
            onClick={() => void loadReviews(1, false)}
            className="inline-flex h-9 items-center justify-center rounded-[10px] bg-[#007AFF] dark:bg-[#0A84FF] px-4 text-[12px] font-semibold text-white cursor-pointer"
          >
            {locale === 'en' ? 'Retry' : 'Повторить'}
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <p className="py-6 text-center text-[13px] text-[#6E737D] dark:text-[#98989D]">
          {emptyText}
        </p>
      ) : (
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {reviews.map((rev) => {
            const canDelete =
              Boolean(user) &&
              (user!.id === rev.userId || ADMIN_ROLES.includes(user!.role));
            return (
              <article key={`${rev.source}-${rev.id}`} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[14px] font-bold text-[#111114] dark:text-white">
                        {rev.authorName}
                      </span>
                      {rev.isVerifiedBuyer && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F8A43] dark:text-[#34D399]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {copy.verifiedBadge}
                        </span>
                      )}
                      <span className="text-[11px] text-[#8E8E93]">
                        ·{' '}
                        {rev.source === 'product' && rev.productSlug && rev.productTitle ? (
                          <Link
                            to={`/p/${rev.productSlug}`}
                            className="hover:text-[#007AFF] dark:hover:text-[#0A84FF] underline-offset-2 hover:underline"
                          >
                            {productRefLabel}: {pickLocalized(rev.productTitle, locale)}
                          </Link>
                        ) : (
                          storeSourceLabel
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[#D1D5DB] dark:text-[#3A3A3C]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-[#8E8E93] tabular-nums">
                      {formatDate(rev.createdAt, locale)}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(rev)}
                        aria-label={copy.deleteBtn}
                        className="rounded-lg p-1 text-[#8E8E93] hover:bg-red-50 hover:text-[#FF3B30] dark:hover:bg-red-950/50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[13.5px] text-[#374151] dark:text-[#E5E5EA] leading-relaxed whitespace-pre-line break-words">
                  {rev.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {page < totalPages && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => void loadReviews(page + 1, true)}
            className="inline-flex h-10 items-center justify-center rounded-[12px] border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#2C2C2E] px-5 text-[13px] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-white/[0.12] cursor-pointer"
          >
            {copy.loadMore}
          </button>
        </div>
      )}
    </section>
  );
}
