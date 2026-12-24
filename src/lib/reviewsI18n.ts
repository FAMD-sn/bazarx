import type { Locale } from './types';

export interface ReviewsCopy {
  title: string;
  countWord: (n: number) => string;
  noReviews: string;
  writeTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  ratingLabel: string;
  commentLabel: string;
  commentPlaceholder: string;
  submit: string;
  submitting: string;
  submitted: string;
  deleted: string;
  deleteBtn: string;
  verifiedBadge: string;
  rateLimitHint: string;
  loadMore: string;
  errRating: string;
  errComment: string;
}

const MAP: Record<Locale, ReviewsCopy> = {
  ru: {
    title: 'Отзывы покупателей',
    countWord: (n) => {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return `${n} отзыв`;
      if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} отзыва`;
      return `${n} отзывов`;
    },
    noReviews: 'Пока нет отзывов — станьте первым, кто поделится впечатлением о товаре.',
    writeTitle: 'Оставить отзыв',
    nameLabel: 'Ваше имя',
    namePlaceholder: 'Например, Алишер',
    ratingLabel: 'Оценка',
    commentLabel: 'Комментарий',
    commentPlaceholder: 'Расскажите о качестве, соответствии описанию и работе продавца...',
    submit: 'Опубликовать отзыв',
    submitting: 'Отправка...',
    submitted: 'Спасибо! Ваш отзыв опубликован.',
    deleted: 'Отзыв удалён',
    deleteBtn: 'Удалить',
    verifiedBadge: 'Пользователь',
    rateLimitHint: 'Защита от спама: не более 5 отзывов в час с одного IP.',
    loadMore: 'Показать ещё отзывы',
    errRating: 'Выберите оценку от 1 до 5 звёзд',
    errComment: 'Минимум 3 символа в тексте отзыва',
  },
  tg: {
    title: 'Тақризҳои харидорон',
    countWord: (n) => `${n} тақриз`,
    noReviews: 'Ҳоло тақриз нест — аввалин шуда фикратонро нависед.',
    writeTitle: 'Гузоштани тақриз',
    nameLabel: 'Номи шумо',
    namePlaceholder: 'Масалан, Алишер',
    ratingLabel: 'Баҳо',
    commentLabel: 'Шарҳ',
    commentPlaceholder: 'Дар бораи сифат ва кори фурӯшанда нависед...',
    submit: 'Нашри тақриз',
    submitting: 'Ирсол...',
    submitted: 'Ташаккур! Тақризи шумо нашр шуд.',
    deleted: 'Тақриз нест карда шуд',
    deleteBtn: 'Нест кардан',
    verifiedBadge: 'Корбар',
    rateLimitHint: 'Ҳимоя аз спам: ҳадди аксар 5 тақриз дар як соат аз як IP.',
    loadMore: 'Бештар дидан',
    errRating: 'Баҳоро аз 1 то 5 интихоб кунед',
    errComment: 'Камаш 3 аломат нависед',
  },
  'uz-Latn': {
    title: 'Xaridorlar sharhlari',
    countWord: (n) => `${n} ta sharh`,
    noReviews: 'Hozircha sharh yo‘q — birinchi bo‘lib fikringizni qoldiring.',
    writeTitle: 'Sharh qoldirish',
    nameLabel: 'Ismingiz',
    namePlaceholder: 'Masalan, Alisher',
    ratingLabel: 'Baho',
    commentLabel: 'Izoh',
    commentPlaceholder: 'Mahsulot sifati va sotuvchi haqida yozing...',
    submit: 'Sharhni joylash',
    submitting: 'Yuborilmoqda...',
    submitted: 'Rahmat! Sharhingiz e’lon qilindi.',
    deleted: 'Sharh o‘chirildi',
    deleteBtn: 'O‘chirish',
    verifiedBadge: 'Foydalanuvchi',
    rateLimitHint: 'Spamdan himoya: bitta IP dan soatiga ko‘pi bilan 5 ta sharh.',
    loadMore: 'Yana sharhlarni ko‘rish',
    errRating: '1 dan 5 gacha baho tanlang',
    errComment: 'Kamida 3 belgi yozing',
  },
  'uz-Cyrl': {
    title: 'Харидорлар шарҳлари',
    countWord: (n) => `${n} та шарҳ`,
    noReviews: 'Ҳозирча шарҳ йўқ — биринчи бўлиб фикрингизни қолдиринг.',
    writeTitle: 'Шарҳ қолдириш',
    nameLabel: 'Исмингиз',
    namePlaceholder: 'Масалан, Алишер',
    ratingLabel: 'Баҳо',
    commentLabel: 'Изоҳ',
    commentPlaceholder: 'Маҳсулот сифати ва сотувчи ҳақида ёзинг...',
    submit: 'Шарҳни жойлаш',
    submitting: 'Юборилмоқда...',
    submitted: 'Раҳмат! Шарҳингиз эълон қилинди.',
    deleted: 'Шарҳ ўчирилди',
    deleteBtn: 'Ўчириш',
    verifiedBadge: 'Фойдаланувчи',
    rateLimitHint: 'Спамдан ҳимоя: битта IP дан соатига кўпи билан 5 та шарҳ.',
    loadMore: 'Яна шарҳларни кўриш',
    errRating: '1 дан 5 гача баҳо танланг',
    errComment: 'Камида 3 белги ёзинг',
  },
  en: {
    title: 'Customer reviews',
    countWord: (n) => (n === 1 ? '1 review' : `${n} reviews`),
    noReviews: 'No reviews yet — be the first to share your experience.',
    writeTitle: 'Write a review',
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Alex',
    ratingLabel: 'Rating',
    commentLabel: 'Comment',
    commentPlaceholder: 'Share details about quality, accuracy, and seller response...',
    submit: 'Post review',
    submitting: 'Posting...',
    submitted: 'Thank you! Your review has been posted.',
    deleted: 'Review deleted',
    deleteBtn: 'Delete',
    verifiedBadge: 'Member',
    rateLimitHint: 'Spam protection: max 5 reviews per hour per IP address.',
    loadMore: 'Load more reviews',
    errRating: 'Please pick a rating from 1 to 5',
    errComment: 'Please write at least 3 characters',
  },
};

export function getReviewsCopy(locale: Locale): ReviewsCopy {
  return MAP[locale] || MAP.ru;
}
