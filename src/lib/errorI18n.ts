import type { Locale } from './types';

interface Rule {
  match: RegExp;
  msg: Record<Locale, string>;
}

const ERROR_RULES: Rule[] = [
  {
    match: /invalid email or password/i,
    msg: {
      ru: 'Неверный email или пароль',
      tg: 'Email ё рамзи нодуруст',
      'uz-Latn': 'Email yoki parol noto‘g‘ri',
      'uz-Cyrl': 'Email ёки парол нотўғри',
      en: 'Invalid email or password',
    },
  },
  {
    match: /email already exists|already registered/i,
    msg: {
      ru: 'Аккаунт с таким email уже существует',
      tg: 'Ҳисоб бо ин email аллакай мавҷуд аст',
      'uz-Latn': 'Bu email bilan akkaunt allaqachon mavjud',
      'uz-Cyrl': 'Бу email билан аккаунт аллақачон мавжуд',
      en: 'An account with this email already exists',
    },
  },
  {
    match: /invalid registration data/i,
    msg: {
      ru: 'Проверьте правильность данных для регистрации (пароль от 8 символов)',
      tg: 'Маълумоти бақайдгириро санҷед (рамз на кам аз 8 аломат)',
      'uz-Latn': 'Ro‘yxatdan o‘tish ma’lumotlarini tekshiring (parol kamida 8 belgi)',
      'uz-Cyrl': 'Рўйхатдан ўтиш маълумотларини текширинг (парол камида 8 белги)',
      en: 'Please check registration details (password must be at least 8 characters)',
    },
  },
  {
    match: /invalid credentials format/i,
    msg: {
      ru: 'Введите корректный email и пароль',
      tg: 'Email ва рамзи дуруст ворид кунед',
      'uz-Latn': 'To‘g‘ri email va parol kiriting',
      'uz-Cyrl': 'Тўғри email ва парол киритинг',
      en: 'Enter a valid email and password',
    },
  },
  {
    match: /maximum 5 reviews per hour|too many reviews/i,
    msg: {
      ru: 'С вашего IP уже оставлено 5 отзывов за час. Попробуйте позже.',
      tg: 'Аз IP-и шумо дар як соат аллакай 5 тақриз гузошта шудааст. Баъдтар кӯшиш кунед.',
      'uz-Latn': 'Sizning IP manzilingizdan 1 soat ichida 5 ta sharh qoldirilgan. Keyinroq urinib ko‘ring.',
      'uz-Cyrl': 'Сизнинг IP манзилингиздан 1 соат ичида 5 та шарҳ қолдирилган. Кейинроқ уриниб кўринг.',
      en: 'Maximum 5 reviews per hour from your IP address. Please try again later.',
    },
  },
  {
    match: /too many requests|slow down/i,
    msg: {
      ru: 'Слишком много запросов. Подождите немного и попробуйте снова.',
      tg: 'Дархостҳо хеле зиёданд. Каме интизор шавед ва дубора кӯшиш кунед.',
      'uz-Latn': 'Juda ko‘p so‘rov yuborildi. Biroz kutib, qayta urinib ko‘ring.',
      'uz-Cyrl': 'Жуда кўп сўров юборилди. Бироз кутиб, қайта уриниб кўринг.',
      en: 'Too many requests. Please wait a moment and try again.',
    },
  },
  {
    match: /authentication required|invalid or expired session|no active session/i,
    msg: {
      ru: 'Войдите в аккаунт, чтобы продолжить',
      tg: 'Барои идома додан ба ҳисоб ворид шавед',
      'uz-Latn': 'Davom etish uchun akkauntga kiring',
      'uz-Cyrl': 'Давом этиш учун аккаунтга киринг',
      en: 'Please sign in to continue',
    },
  },
  {
    match: /insufficient permissions|forbidden|csrf check failed/i,
    msg: {
      ru: 'Недостаточно прав для выполнения действия',
      tg: 'Барои иҷрои ин амал ҳуқуқ кофӣ нест',
      'uz-Latn': 'Bu amalni bajarish uchun ruxsat yetarli emas',
      'uz-Cyrl': 'Бу амални бажариш учун рухсат етарли эмас',
      en: 'Insufficient permissions for this action',
    },
  },
  {
    match: /product not found|product unavailable/i,
    msg: {
      ru: 'Товар не найден или недоступен',
      tg: 'Мол ёфт нашуд ё дастрас нест',
      'uz-Latn': 'Mahsulot topilmadi yoki mavjud emas',
      'uz-Cyrl': 'Маҳсулот топилмади ёки мавжуд эмас',
      en: 'Product not found or unavailable',
    },
  },
  {
    match: /invalid review data|at least 3 characters/i,
    msg: {
      ru: 'Напишите отзыв длиной не менее 3 символов и выберите оценку',
      tg: 'Тақризро на кам аз 3 аломат нависед ва баҳо диҳед',
      'uz-Latn': 'Kamida 3 belgidan iborat sharh yozing va baho tanlang',
      'uz-Cyrl': 'Камида 3 белгидан иборат шарҳ ёзинг ва баҳо танланг',
      en: 'Please write at least 3 characters and pick a rating',
    },
  },
  {
    match: /administrator account already exists/i,
    msg: {
      ru: 'Аккаунт администратора уже создан',
      tg: 'Ҳисоби администратор аллакай сохта шудааст',
      'uz-Latn': 'Administrator akkaunti allaqachon yaratilgan',
      'uz-Cyrl': 'Администратор аккаунти аллақачон яратилган',
      en: 'An administrator account already exists',
    },
  },
  {
    match: /daily.*limit|quota/i,
    msg: {
      ru: 'Достигнут дневной лимит просмотров товаров. Попробуйте завтра.',
      tg: 'Лимити рӯзонаи тамошои молҳо ба охир расид. Пагоҳ кӯшиш кунед.',
      'uz-Latn': 'Kunlik mahsulot ko‘rish limiti tugadi. Ertaga urinib ko‘ring.',
      'uz-Cyrl': 'Кунлик маҳсулот кўриш лимити тугади. Эртага уриниб кўринг.',
      en: 'Daily product view limit reached. Please try again tomorrow.',
    },
  },
  {
    match: /failed to fetch|networkerror|network error/i,
    msg: {
      ru: 'Ошибка сети. Проверьте интернет-соединение.',
      tg: 'Хатои шабака. Пайвасти интернетро санҷед.',
      'uz-Latn': 'Tarmoq xatosi. Internet ulanishini tekshiring.',
      'uz-Cyrl': 'Тармоқ хатоси. Интернет уланишини текширинг.',
      en: 'Network error. Please check your connection.',
    },
  },
  {
    match: /request failed \(404\)/i,
    msg: {
      ru: 'Запрашиваемый ресурс не найден',
      tg: 'Манбаи дархостшуда ёфт нашуд',
      'uz-Latn': 'So‘ralgan resurs topilmadi',
      'uz-Cyrl': 'Сўралган ресурс топилмади',
      en: 'Requested resource not found',
    },
  },
  {
    match: /request failed \(5\d\d\)/i,
    msg: {
      ru: 'Сервер временно недоступен. Попробуйте через минуту.',
      tg: 'Сервер муваққатан дастрас нест. Баъд аз як дақиқа кӯшиш кунед.',
      'uz-Latn': 'Server vaqtincha mavjud emas. Bir daqiqadan so‘ng urinib ko‘ring.',
      'uz-Cyrl': 'Сервер вақтинча мавжуд эмас. Бир дақиқадан сўнг уриниб кўринг.',
      en: 'Server temporarily unavailable. Please try again shortly.',
    },
  },
];

export function translateApiError(rawMessage: string, locale: Locale): string {
  const msg = String(rawMessage || '').trim();
  if (!msg) return '';
  for (const rule of ERROR_RULES) {
    if (rule.match.test(msg)) {
      return rule.msg[locale] || rule.msg.ru;
    }
  }
  return msg;
}
