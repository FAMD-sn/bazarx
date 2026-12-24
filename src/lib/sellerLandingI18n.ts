import type { Locale } from './types';

export interface MarketplaceUxCopy {
  becomeSeller: string;
  sellerGuide: string;
  sellerSignIn: string;
  sellOnBazarx: string;
  forEntrepreneurs: string;
  backToStorefront: string;
  contactSellerBtn: string;
  contactSellerTitle: string;
  contactSellerSubtitle: string;
  cartTitle: string;
  clearSearch: string;
  searchResultsLabel: (q: string, n: number) => string;
  catalogCountLabel: (n: number) => string;
  resetFilters: string;
  goHome: string;
  emptyNoMatchTitle: string;
  emptyNoMatchSub: string;
  recentlyViewedTitle: string;
  filtersTitle: string;
  allCategories: string;
  subcategoryLabel: string;
  subsubcategoryLabel: string;
  brandFilterLabel: string;
  conditionLabel: string;
  sortRating: string;
  exportExcel: string;
  exportCsv: string;
  exportJson: string;
  exportSubtitle: string;
  accountTitle: string;
  accountSubtitle: string;
  accountOrdersLink: string;
  accountOrdersDesc: string;
  accountFavsDesc: string;
  accountCartDesc: string;
  accountNotifTitle: string;
  accountTgTitle: string;
  accountTgVerified: string;
  accountTgPending: string;
  accountSellerCardTitle: string;
  accountSellerCardDesc: string;
  accountOpenSeller: string;
  accountPreferences: string;
  guestSavedNote: string;
  // Seller landing hero
  slBadge: string;
  slHeroTitle: string;
  slHeroSub: string;
  slStat1Val: string;
  slStat1Label: string;
  slStat2Val: string;
  slStat2Label: string;
  slStat3Val: string;
  slStat3Label: string;
  slStat4Val: string;
  slStat4Label: string;
  slWhyTitle: string;
  slStepTitle: string;
  slPlanTitle: string;
  slGuideTitle: string;
  slCtaBottomTitle: string;
  slCtaBottomSub: string;
  slBenefits: Array<{ title: string; desc: string }>;
  slSteps: Array<{ step: string; title: string; desc: string }>;
  slFaqs: Array<{ q: string; a: string }>;
}

const COPY: Record<Locale, MarketplaceUxCopy> = {
  ru: {
    becomeSeller: 'Стать продавцом',
    sellerGuide: 'Инструкция продавца',
    sellerSignIn: 'Вход для продавцов',
    sellOnBazarx: 'Продавайте на BAZARX',
    forEntrepreneurs: 'Для предпринимателей',
    backToStorefront: 'На витрину',
    contactSellerBtn: 'Связаться с продавцом',
    contactSellerTitle: 'Выберите способ связи',
    contactSellerSubtitle: 'Напрямую с магазином без комиссий площадки',
    cartTitle: 'Корзина',
    clearSearch: 'Очистить поиск',
    searchResultsLabel: (q, n) => `Результаты поиска «${q}» · ${n} ${pluralRu(n)}`,
    catalogCountLabel: (n) => `${n} ${pluralRu(n)}`,
    resetFilters: 'Сбросить фильтры',
    goHome: 'На главную',
    emptyNoMatchTitle: 'По вашему запросу ничего не найдено',
    emptyNoMatchSub: 'Попробуйте изменить поисковый запрос, сбросить фильтры или вернуться на главную.',
    recentlyViewedTitle: 'Просмотренные товары',
    filtersTitle: 'Фильтры',
    allCategories: 'Все категории',
    subcategoryLabel: 'Подкатегория',
    subsubcategoryLabel: 'Раздел',
    brandFilterLabel: 'Бренд',
    conditionLabel: 'Состояние',
    sortRating: 'По рейтингу',
    exportExcel: 'Скачать Excel (.xlsx)',
    exportCsv: 'Скачать CSV',
    exportJson: 'Скачать JSON',
    exportSubtitle: 'Выгрузите все ваши товары с ценами, артикулами и описаниями в удобном формате.',
    accountTitle: 'Мой аккаунт',
    accountSubtitle: 'Избранное, корзина, чаты, уведомления и настройки профиля',
    accountOrdersLink: 'Чаты и заявки',
    accountOrdersDesc: 'Переписки с продавцами и коды заявок',
    accountFavsDesc: 'Сохранённые товары и магазины',
    accountCartDesc: 'Товары, готовые к обсуждению с продавцом',
    accountNotifTitle: 'Уведомления и push',
    accountTgTitle: 'Верификация Telegram',
    accountTgVerified: 'Подтверждено — чат с продавцами открыт',
    accountTgPending: 'Не подтверждено — подтвердите в чате за 20 секунд',
    accountSellerCardTitle: 'Хотите продавать на BAZARX?',
    accountSellerCardDesc: 'Откройте витрину магазина с 0% комиссии с продаж в Узбекистане и Таджикистане.',
    accountOpenSeller: 'Перейти в кабинет продавца',
    accountPreferences: 'Язык, страна и тема',
    guestSavedNote: 'Сохранено на этом устройстве. Войдите в аккаунт, чтобы синхронизировать между устройствами.',
    slBadge: 'BAZARX Sellers · UZ & TJ',
    slHeroTitle: 'Продавайте по всему Узбекистану и Таджикистану на BAZARX',
    slHeroSub: 'Откройте магазин за 5 минут и получайте прямые обращения покупателей в чат, Telegram, WhatsApp и по телефону — 0% комиссии с продаж.',
    slStat1Val: '0%',
    slStat1Label: 'комиссии с каждой продажи',
    slStat2Val: 'UZ & TJ',
    slStat2Label: 'единая витрина на 2 страны',
    slStat3Val: '5 языков',
    slStat3Label: 'автоперевод карточек товаров',
    slStat4Val: '24/7',
    slStat4Label: 'прямой контакт с покупателями',
    slWhyTitle: 'Почему продавцы выбирают BAZARX',
    slStepTitle: 'Как начать продавать за 4 шага',
    slPlanTitle: 'Простые тарифы без скрытых процентов',
    slGuideTitle: 'Инструкция продавца',
    slCtaBottomTitle: 'Готовы открыть магазин?',
    slCtaBottomSub: 'Заполните короткую заявку и разместите первые товары уже сегодня.',
    slBenefits: [
      { title: '0% комиссии с продаж', desc: 'Вы платите только фиксированную подписку по тарифу — вся выручка остаётся у вас.' },
      { title: 'Прямые каналы связи', desc: 'Покупатели пишут вам в чат, Telegram, WhatsApp, Instagram или звонят напрямую.' },
      { title: 'Экспорт в Excel, CSV и JSON', desc: 'Управляйте каталогом и выгружайте резервные копии товаров одним кликом.' },
      { title: 'Два рынка сразу', desc: 'Автоконвертация цен между UZS и TJS и карточки на 5 языках.' },
    ],
    slSteps: [
      { step: '01', title: 'Создайте аккаунт продавца', desc: 'Зарегистрируйтесь по email и подтвердите Telegram-бот для быстрых уведомлений.' },
      { step: '02', title: 'Заполните анкету магазина', desc: 'Укажите название, город, каналы связи и зоны доставки.' },
      { step: '03', title: 'Добавьте товары', desc: 'Загрузите фото, цену, характеристики и выберите категорию до 3-го уровня.' },
      { step: '04', title: 'Принимайте обращения', desc: 'Отвечайте покупателям в реальном времени и отслеживайте статистику в кабинете.' },
    ],
    slFaqs: [
      { q: 'Берёт ли BAZARX процент с продаж?', a: 'Нет. Комиссия с продаж всегда 0%. Все расчёты происходят напрямую между вами и покупателем.' },
      { q: 'Нужна ли регистрация для покупателей?', a: 'Нет, покупатели могут просматривать каталог, сохранять в избранное и корзину без регистрации.' },
      { q: 'Как приходят уведомления о проверке и оплате?', a: 'Мгновенно в кабинете, через фоновые push-уведомления и от нашего Telegram-бота.' },
      { q: 'Можно ли редактировать и выгружать товары?', a: 'Да, вы можете редактировать, скрывать, удалять товары и скачивать базу в Excel (.xlsx), CSV и JSON.' },
    ],
  },
  tg: {
    becomeSeller: 'Фурӯшанда шудан',
    sellerGuide: 'Дастури фурӯшанда',
    sellerSignIn: 'Вуруд барои фурӯшандагон',
    sellOnBazarx: 'Дар BAZARX фурӯшед',
    forEntrepreneurs: 'Барои соҳибкорон',
    backToStorefront: 'Ба витрина',
    contactSellerBtn: 'Тамос бо фурӯшанда',
    contactSellerTitle: 'Роҳи тамосро интихоб кунед',
    contactSellerSubtitle: 'Мустақим бо мағоза бе комиссияи майдон',
    cartTitle: 'Сабад',
    clearSearch: 'Тоза кардан',
    searchResultsLabel: (q, n) => `Натиҷаҳои ҷустуҷӯи «${q}» · ${n} мол`,
    catalogCountLabel: (n) => `${n} мол`,
    resetFilters: 'Тоза кардани филтрҳо',
    goHome: 'Ба саҳифаи асосӣ',
    emptyNoMatchTitle: 'Бо дархости шумо чизе ёфт нашуд',
    emptyNoMatchSub: 'Филтрҳоро тоза кунед ё ба саҳифаи асосӣ баргардед.',
    recentlyViewedTitle: 'Молҳои дидашуда',
    filtersTitle: 'Филтрҳо',
    allCategories: 'Ҳама категорияҳо',
    subcategoryLabel: 'Зеркатегория',
    subsubcategoryLabel: 'Бахш',
    brandFilterLabel: 'Бренд',
    conditionLabel: 'Ҳолат',
    sortRating: 'Аз рӯи баҳо',
    exportExcel: 'Боргирии Excel (.xlsx)',
    exportCsv: 'Боргирии CSV',
    exportJson: 'Боргирии JSON',
    exportSubtitle: 'Ҳамаи молҳоятонро дар формати Excel, CSV ё JSON зеркашӣ кунед.',
    accountTitle: 'Ҳисоби ман',
    accountSubtitle: 'Мунтахаб, сабад, чат, огоҳиномаҳо ва танзимот',
    accountOrdersLink: 'Чат ва дархостҳо',
    accountOrdersDesc: 'Мукотиба бо фурӯшандагон',
    accountFavsDesc: 'Молҳои захирашуда',
    accountCartDesc: 'Молҳо дар сабад',
    accountNotifTitle: 'Огоҳиномаҳо ва push',
    accountTgTitle: 'Тасдиқи Telegram',
    accountTgVerified: 'Тасдиқ шуд — чат кушода аст',
    accountTgPending: 'Тасдиқ нашудааст — дар 20 сония тасдиқ кунед',
    accountSellerCardTitle: 'Мехоҳед дар BAZARX фурӯшед?',
    accountSellerCardDesc: 'Мағозаатонро бо 0% комиссия дар Ӯзбекистон ва Тоҷикистон кушоед.',
    accountOpenSeller: 'Гузаштан ба кабинети фурӯшанда',
    accountPreferences: 'Забон, кишвар ва мавзӯъ',
    guestSavedNote: 'Дар ин дастгоҳ захира шуд. Барои ҳамоҳангсозӣ ворид шавед.',
    slBadge: 'BAZARX Sellers · UZ & TJ',
    slHeroTitle: 'Дар саросари Ӯзбекистон ва Тоҷикистон фурӯшед',
    slHeroSub: 'Мағозаро дар 5 дақиқа кушоед ва бо харидорон мустақим тамос гиред — 0% комиссия.',
    slStat1Val: '0%',
    slStat1Label: 'комиссия аз фурӯш',
    slStat2Val: 'UZ & TJ',
    slStat2Label: 'ду кишвар дар як платформа',
    slStat3Val: '5 забон',
    slStat3Label: 'тарҷумаи худкори молҳо',
    slStat4Val: '24/7',
    slStat4Label: 'тамоси мустақим',
    slWhyTitle: 'Чаро фурӯшандагон BAZARX-ро интихоб мекунанд',
    slStepTitle: 'Чӣ тавр фурӯшро оғоз кардан мумкин аст',
    slPlanTitle: 'Тарифҳои оддӣ ва шаффоф',
    slGuideTitle: 'Дастури фурӯшанда',
    slCtaBottomTitle: 'Омодаед мағоза кушоед?',
    slCtaBottomSub: 'Аризаи кӯтоҳ пур кунед ва молҳои аввалро имрӯз илова кунед.',
    slBenefits: [
      { title: '0% комиссия', desc: 'Тамоми даромади фурӯш ба шумо мемонад.' },
      { title: 'Тамоси мустақим', desc: 'Чат, Telegram, WhatsApp, Instagram ва телефон.' },
      { title: 'Содирот ба Excel, CSV, JSON', desc: 'Нусхаи эҳтиётии каталог бо як клик.' },
      { title: 'Ду бозор дар якҷоягӣ', desc: 'Ҳисоби худкори UZS ва TJS дар 5 забон.' },
    ],
    slSteps: [
      { step: '01', title: 'Ҳисоб созед', desc: 'Бо email сабти ном шавед ва Telegram-ро тасдиқ кунед.' },
      { step: '02', title: 'Маълумоти мағоза', desc: 'Ном, шаҳр ва роҳҳои тамосро ворид кунед.' },
      { step: '03', title: 'Молҳоро илова кунед', desc: 'Сурат, нарх ва категорияи дақиқро интихоб кунед.' },
      { step: '04', title: 'Муштариёнро қабул кунед', desc: 'Бо харидорон дар вақти воқеӣ суҳбат кунед.' },
    ],
    slFaqs: [
      { q: 'Оё комиссия аз фурӯш ҳаст?', a: 'Не, комиссия ҳамеша 0% аст.' },
      { q: 'Оё харидор бояд сабти ном шавад?', a: 'Не, мунтахаб ва сабад бе сабти ном кор мекунанд.' },
      { q: 'Огоҳиномаҳо чӣ тавр меоянд?', a: 'Дар кабинет, тавассути push ва Telegram-бот.' },
      { q: 'Чӣ тавр молҳоро боргирӣ кунам?', a: 'Дар форматҳои Excel (.xlsx), CSV ва JSON.' },
    ],
  },
  'uz-Latn': {
    becomeSeller: 'Sotuvchi bo‘lish',
    sellerGuide: 'Sotuvchi yo‘riqnomasi',
    sellerSignIn: 'Sotuvchilar uchun kirish',
    sellOnBazarx: 'BAZARX da soting',
    forEntrepreneurs: 'Tadbirkorlar uchun',
    backToStorefront: 'Vitrinaga qaytish',
    contactSellerBtn: 'Sotuvchi bilan bog‘lanish',
    contactSellerTitle: 'Aloqa usulini tanlang',
    contactSellerSubtitle: 'Komissiyasiz to‘g‘ridan-to‘g‘ri do‘kon bilan',
    cartTitle: 'Savat',
    clearSearch: 'Tozalash',
    searchResultsLabel: (q, n) => `«${q}» bo‘yicha natijalar · ${n} ta mahsulot`,
    catalogCountLabel: (n) => `${n} ta mahsulot`,
    resetFilters: 'Filtrlarni tozalash',
    goHome: 'Bosh sahifaga',
    emptyNoMatchTitle: 'So‘rovingiz bo‘yicha hech narsa topilmadi',
    emptyNoMatchSub: 'Filtrlarni tozalab ko‘ring yoki bosh sahifaga qayting.',
    recentlyViewedTitle: 'Ko‘rilgan mahsulotlar',
    filtersTitle: 'Filtrlar',
    allCategories: 'Barcha kategoriyalar',
    subcategoryLabel: 'Ichki kategoriya',
    subsubcategoryLabel: 'Bo‘lim',
    brandFilterLabel: 'Brend',
    conditionLabel: 'Holati',
    sortRating: 'Reyting bo‘yicha',
    exportExcel: 'Excel (.xlsx) yuklash',
    exportCsv: 'CSV yuklash',
    exportJson: 'JSON yuklash',
    exportSubtitle: 'Barcha mahsulotlaringizni Excel, CSV yoki JSON formatida yuklab oling.',
    accountTitle: 'Mening profilim',
    accountSubtitle: 'Sevimlilar, savat, chat, bildirishnomalar va sozlamalar',
    accountOrdersLink: 'Chat va so‘rovlar',
    accountOrdersDesc: 'Sotuvchilar bilan yozishmalar',
    accountFavsDesc: 'Saqlangan mahsulotlar',
    accountCartDesc: 'Savatdagi mahsulotlar',
    accountNotifTitle: 'Bildirishnomalar va push',
    accountTgTitle: 'Telegram tasdiqlash',
    accountTgVerified: 'Tasdiqlangan — chat ochiq',
    accountTgPending: 'Tasdiqlanmagan — 20 soniyada tasdiqlang',
    accountSellerCardTitle: 'BAZARX da sotmoqchimisiz?',
    accountSellerCardDesc: 'O‘zbekiston va Tojikistonda 0% komissiya bilan do‘kon oching.',
    accountOpenSeller: 'Sotuvchi kabinetiga o‘tish',
    accountPreferences: 'Til, davlat va mavzu',
    guestSavedNote: 'Ushbu qurilmada saqlandi. Sinxronlash uchun akkauntga kiring.',
    slBadge: 'BAZARX Sellers · UZ & TJ',
    slHeroTitle: 'Butun O‘zbekiston va Tojikiston bo‘ylab BAZARX da soting',
    slHeroSub: '5 daqiqada do‘kon oching va xaridorlardan to‘g‘ridan-to‘g‘ri murojaat oling — sotuvdan 0% komissiya.',
    slStat1Val: '0%',
    slStat1Label: 'sotuvdan komissiya',
    slStat2Val: 'UZ & TJ',
    slStat2Label: 'ikki mamlakat bozori',
    slStat3Val: '5 til',
    slStat3Label: 'avtomatik tarjima',
    slStat4Val: '24/7',
    slStat4Label: 'to‘g‘ridan-to‘g‘ri aloqa',
    slWhyTitle: 'Nega sotuvchilar BAZARX ni tanlaydi',
    slStepTitle: '4 qadamda sotishni boshlang',
    slPlanTitle: 'Ochiq va tushunarli tariflar',
    slGuideTitle: 'Sotuvchi yo‘riqnomasi',
    slCtaBottomTitle: 'Do‘kon ochishga tayyormisiz?',
    slCtaBottomSub: 'Qisqa arizani to‘ldiring va birinchi mahsulotlarni bugunoq qo‘shing.',
    slBenefits: [
      { title: '0% sotuv komissiyasi', desc: 'Barcha tushum o‘zingizda qoladi.' },
      { title: 'To‘g‘ridan-to‘g‘ri aloqa', desc: 'Chat, Telegram, WhatsApp, Instagram va qo‘ng‘iroq.' },
      { title: 'Excel, CSV va JSON eksport', desc: 'Katalogni bir klikda yuklab oling.' },
      { title: 'Ikki davlat bir joyda', desc: 'UZS va TJS kurslari hamda 5 tilda kartochkalar.' },
    ],
    slSteps: [
      { step: '01', title: 'Akkaunt yarating', desc: 'Email bilan ro‘yxatdan o‘ting va Telegramni tasdiqlang.' },
      { step: '02', title: 'Do‘kon ma’lumotlari', desc: 'Nom, shahar va aloqa kanallarini kiriting.' },
      { step: '03', title: 'Mahsulot qo‘shing', desc: 'Rasm, narx va 3 darajali kategoriyani tanlang.' },
      { step: '04', title: 'Buyurtmalar oling', desc: 'Xaridorlarga real vaqtda javob bering.' },
    ],
    slFaqs: [
      { q: 'Sotuvdan komissiya olinadimi?', a: 'Yo‘q, komissiya doim 0%.' },
      { q: 'Xaridorlar ro‘yxatdan o‘tishi shartmi?', a: 'Yo‘q, sevimlilar va savat ro‘yxatdan o‘tmasdan ishlaydi.' },
      { q: 'Bildirishnomalar qanday keladi?', a: 'Kabinetda, push va Telegram-bot orqali.' },
      { q: 'Mahsulotlarni eksport qilish mumkinmi?', a: 'Ha, Excel (.xlsx), CSV va JSON formatlarida.' },
    ],
  },
  'uz-Cyrl': {
    becomeSeller: 'Сотувчи бўлиш',
    sellerGuide: 'Сотувчи йўриқномаси',
    sellerSignIn: 'Сотувчилар учун кириш',
    sellOnBazarx: 'BAZARX да сотинг',
    forEntrepreneurs: 'Тадбиркорлар учун',
    backToStorefront: 'Витринага қайтиш',
    contactSellerBtn: 'Сотувчи билан боғланиш',
    contactSellerTitle: 'Алоқа усулини танланг',
    contactSellerSubtitle: 'Комиссиясиз тўғридан-тўғри дўкон билан',
    cartTitle: 'Сават',
    clearSearch: 'Тозалаш',
    searchResultsLabel: (q, n) => `«${q}» бўйича натижалар · ${n} та маҳсулот`,
    catalogCountLabel: (n) => `${n} та маҳсулот`,
    resetFilters: 'Филтрларни тозалаш',
    goHome: 'Бош саҳифага',
    emptyNoMatchTitle: 'Сўровингиз бўйича ҳеч нарса топилмади',
    emptyNoMatchSub: 'Филтрларни тозалаб кўринг ёки бош саҳифага қайтинг.',
    recentlyViewedTitle: 'Кўрилган маҳсулотлар',
    filtersTitle: 'Филтрлар',
    allCategories: 'Барча категориялар',
    subcategoryLabel: 'Ички категория',
    subsubcategoryLabel: 'Бўлим',
    brandFilterLabel: 'Бренд',
    conditionLabel: 'Ҳолати',
    sortRating: 'Рейтинг бўйича',
    exportExcel: 'Excel (.xlsx) юклаш',
    exportCsv: 'CSV юклаш',
    exportJson: 'JSON юклаш',
    exportSubtitle: 'Барча маҳсулотларингизни Excel, CSV ёки JSON форматида юклаб олинг.',
    accountTitle: 'Менинг профилим',
    accountSubtitle: 'Севимлилар, сават, чат, билдиришномалар ва созламалар',
    accountOrdersLink: 'Чат ва сўровлар',
    accountOrdersDesc: 'Сотувчилар билан ёзишмалар',
    accountFavsDesc: 'Сақланган маҳсулотлар',
    accountCartDesc: 'Саватдаги маҳсулотлар',
    accountNotifTitle: 'Билдиришномалар ва push',
    accountTgTitle: 'Telegram тасдиқлаш',
    accountTgVerified: 'Тасдиқланган — чат очиқ',
    accountTgPending: 'Тасдиқланмаган — 20 сонияда тасдиқланг',
    accountSellerCardTitle: 'BAZARX да сотмоқчимисиз?',
    accountSellerCardDesc: 'Ўзбекистон ва Тожикистонда 0% комиссия билан дўкон очинг.',
    accountOpenSeller: 'Сотувчи кабинетига ўтиш',
    accountPreferences: 'Тил, давлат ва мавзу',
    guestSavedNote: 'Ушбу қурилмада сақланди. Синхронлаш учун аккаунтга киринг.',
    slBadge: 'BAZARX Sellers · UZ & TJ',
    slHeroTitle: 'Бутун Ўзбекистон ва Тожикистон бўйлаб BAZARX да сотинг',
    slHeroSub: '5 дақиқада дўкон очинг ва харидорлардан тўғридан-тўғри мурожаат олинг — сотувдан 0% комиссия.',
    slStat1Val: '0%',
    slStat1Label: 'сотувдан комиссия',
    slStat2Val: 'UZ & TJ',
    slStat2Label: 'икки мамлакат бозори',
    slStat3Val: '5 тил',
    slStat3Label: 'автоматик таржима',
    slStat4Val: '24/7',
    slStat4Label: 'тўғридан-тўғри алоқа',
    slWhyTitle: 'Нега сотувчилар BAZARX ни танлайди',
    slStepTitle: '4 қадамда сотишни бошланг',
    slPlanTitle: 'Очиқ ва тушунарли тарифлар',
    slGuideTitle: 'Сотувчи йўриқномаси',
    slCtaBottomTitle: 'Дўкон очишга тайёрмисиз?',
    slCtaBottomSub: 'Қисқа аризани тўлдиринг ва биринчи маҳсулотларни бугуноқ қўшинг.',
    slBenefits: [
      { title: '0% сотув комиссияси', desc: 'Барча тушум ўзингизда қолади.' },
      { title: 'Тўғридан-тўғри алоқа', desc: 'Чат, Telegram, WhatsApp, Instagram ва қўнғироқ.' },
      { title: 'Excel, CSV ва JSON экспорт', desc: 'Каталогни бир кликда юклаб олинг.' },
      { title: 'Икки давлат бир жойда', desc: 'UZS ва TJS курслари ҳамда 5 тилда карточкалар.' },
    ],
    slSteps: [
      { step: '01', title: 'Аккаунт яратинг', desc: 'Email билан рўйхатдан ўтинг ва Telegramни тасдиқланг.' },
      { step: '02', title: 'Дўкон маълумотлари', desc: 'Ном, шаҳар ва алоқа каналларини киритинг.' },
      { step: '03', title: 'Маҳсулот қўшинг', desc: 'Расм, нарх ва 3 даражали категорияни танланг.' },
      { step: '04', title: 'Буюртмалар олинг', desc: 'Харидорларга реал вақтда жавоб беринг.' },
    ],
    slFaqs: [
      { q: 'Сотувдан комиссия олинадими?', a: 'Йўқ, комиссия доим 0%.' },
      { q: 'Харидорлар рўйхатдан ўтиши шартми?', a: 'Йўқ, севимлилар ва сават рўйхатдан ўтмасдан ишлайди.' },
      { q: 'Билдиришномалар қандай келади?', a: 'Кабинетда, push ва Telegram-бот орқали.' },
      { q: 'Маҳсулотларни экспорт қилиш мумкинми?', a: 'Ҳа, Excel (.xlsx), CSV ва JSON форматларида.' },
    ],
  },
  en: {
    becomeSeller: 'Become a seller',
    sellerGuide: 'Seller guide',
    sellerSignIn: 'Seller sign in',
    sellOnBazarx: 'Sell on BAZARX',
    forEntrepreneurs: 'For businesses',
    backToStorefront: 'Back to store',
    contactSellerBtn: 'Contact seller',
    contactSellerTitle: 'Choose contact channel',
    contactSellerSubtitle: 'Direct to the store with zero commission',
    cartTitle: 'Cart',
    clearSearch: 'Clear search',
    searchResultsLabel: (q, n) => `Search results for “${q}” · ${n} ${n === 1 ? 'item' : 'items'}`,
    catalogCountLabel: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    resetFilters: 'Reset filters',
    goHome: 'Go to homepage',
    emptyNoMatchTitle: 'No products matched your filters',
    emptyNoMatchSub: 'Try adjusting your search query, resetting filters, or returning home.',
    recentlyViewedTitle: 'Recently viewed',
    filtersTitle: 'Filters',
    allCategories: 'All categories',
    subcategoryLabel: 'Subcategory',
    subsubcategoryLabel: 'Section',
    brandFilterLabel: 'Brand',
    conditionLabel: 'Condition',
    sortRating: 'Top rated',
    exportExcel: 'Download Excel (.xlsx)',
    exportCsv: 'Download CSV',
    exportJson: 'Download JSON',
    exportSubtitle: 'Export your entire catalog with prices, SKUs, and descriptions.',
    accountTitle: 'My account',
    accountSubtitle: 'Favorites, cart, chats, notifications, and settings',
    accountOrdersLink: 'Chats & inquiries',
    accountOrdersDesc: 'Direct messages with stores',
    accountFavsDesc: 'Saved items and stores',
    accountCartDesc: 'Items ready in your cart',
    accountNotifTitle: 'Notifications & push',
    accountTgTitle: 'Telegram verification',
    accountTgVerified: 'Verified — seller chat unlocked',
    accountTgPending: 'Pending — verify in chat in 20 seconds',
    accountSellerCardTitle: 'Want to sell on BAZARX?',
    accountSellerCardDesc: 'Launch your storefront with 0% sales commission across Uzbekistan and Tajikistan.',
    accountOpenSeller: 'Open seller portal',
    accountPreferences: 'Language, country & theme',
    guestSavedNote: 'Saved on this device. Sign in to sync across devices.',
    slBadge: 'BAZARX Sellers · UZ & TJ',
    slHeroTitle: 'Sell across Uzbekistan & Tajikistan on BAZARX',
    slHeroSub: 'Launch your store in 5 minutes and receive direct buyer inquiries via chat, Telegram, WhatsApp, and phone — 0% sales commission.',
    slStat1Val: '0%',
    slStat1Label: 'sales commission',
    slStat2Val: 'UZ & TJ',
    slStat2Label: 'two-country storefront',
    slStat3Val: '5 langs',
    slStat3Label: 'auto-translated listings',
    slStat4Val: '24/7',
    slStat4Label: 'direct buyer contact',
    slWhyTitle: 'Why sellers choose BAZARX',
    slStepTitle: 'Start selling in 4 steps',
    slPlanTitle: 'Simple flat-rate plans',
    slGuideTitle: 'Seller guide',
    slCtaBottomTitle: 'Ready to launch your store?',
    slCtaBottomSub: 'Complete a short application and publish your first items today.',
    slBenefits: [
      { title: '0% sales commission', desc: 'Keep 100% of every sale — pay only a flat monthly plan.' },
      { title: 'Direct contact channels', desc: 'Buyers reach you via chat, Telegram, WhatsApp, Instagram, or phone.' },
      { title: 'Excel, CSV & JSON export', desc: 'Download full catalog backups in one click.' },
      { title: 'Two markets at once', desc: 'Auto UZS/TJS conversion and 5-language listings.' },
    ],
    slSteps: [
      { step: '01', title: 'Create seller account', desc: 'Register with email and verify Telegram for instant alerts.' },
      { step: '02', title: 'Set up your store', desc: 'Add store name, city, contact links, and delivery zones.' },
      { step: '03', title: 'Add your products', desc: 'Upload photos, prices, specs, and 3-level categories.' },
      { step: '04', title: 'Receive inquiries', desc: 'Respond to buyers in real time from your dashboard.' },
    ],
    slFaqs: [
      { q: 'Does BAZARX take a sales commission?', a: 'No. Sales commission is always 0%. Payments happen directly between you and the buyer.' },
      { q: 'Must buyers register to browse?', a: 'No. Guests can browse, favorite items, and use the cart without signing up.' },
      { q: 'How do I receive verification updates?', a: 'In real time inside the portal, via background push, and via our Telegram bot.' },
      { q: 'Can I export my catalog?', a: 'Yes, download Excel (.xlsx), CSV, or JSON backups anytime.' },
    ],
  },
};

function pluralRu(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'товар';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'товара';
  return 'товаров';
}

export function getUxCopy(locale: Locale): MarketplaceUxCopy {
  return COPY[locale] || COPY.ru;
}
