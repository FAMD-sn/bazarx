import type { Locale, LocalizedText } from './types';

export const LOCALE_OPTIONS: Array<{ code: Locale; label: string; short: string }> = [
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'tg', label: 'Тоҷикӣ', short: 'TG' },
  { code: 'uz-Latn', label: "O'zbek (Lotin)", short: 'UZ-L' },
  { code: 'uz-Cyrl', label: 'Ўзбек (Кирилл)', short: 'UZ-C' },
  { code: 'en', label: 'English', short: 'EN' },
];

export type DictKey =
  // Navigation & Global
  | 'navHome'
  | 'navCatalog'
  | 'navStores'
  | 'navSeller'
  | 'navFavorites'
  | 'navChat'
  | 'navAdmin'
  | 'navAccount'
  | 'signIn'
  | 'signOut'
  | 'menu'
  | 'close'
  | 'back'
  | 'allCategories'
  | 'viewAll'
  | 'showMore'
  | 'loading'
  | 'save'
  | 'saved'
  | 'cancel'
  | 'delete'
  | 'edit'
  | 'copy'
  | 'copied'
  | 'refresh'
  | 'submit'
  | 'searchBtn'
  | 'resetFilters'
  | 'filters'
  | 'applyFilters'
  | 'categoryLabel'
  | 'subcategoryLabel'
  | 'countryLabel'
  | 'cityLabel'
  | 'currencyLabel'
  | 'priceFrom'
  | 'priceTo'
  | 'priceLabel'
  | 'availabilityLabel'
  | 'sortLabel'
  | 'allCountries'
  | 'allCities'
  | 'allCurrencies'
  | 'anyAvailability'
  | 'itemsCount'
  | 'storesCount'
  | 'openStore'
  | 'searchPlaceholder'
  | 'searchPlaceholderShort'
  | 'aiSearchLabel'
  | 'aiSearchBadge'
  | 'catalogDrawerTitle'
  | 'catalogDrawerSub'
  | 'chooseSubcategory'
  // Hero & Home
  | 'heroEyebrow'
  | 'heroTitle'
  | 'heroSubtitle'
  | 'heroCtaCatalog'
  | 'heroCtaSeller'
  | 'heroStatCommission'
  | 'heroStatMarkets'
  | 'heroStatVerified'
  | 'categoriesTitle'
  | 'categoriesSub'
  | 'featuredTitle'
  | 'featuredSub'
  | 'storesTitle'
  | 'storesSub'
  | 'valueTitle'
  | 'valueSub'
  | 'valueCommission'
  | 'valueCommissionDesc'
  | 'valueVerified'
  | 'valueVerifiedDesc'
  | 'valueDirect'
  | 'valueDirectDesc'
  | 'cleanLaunchTitle'
  | 'cleanLaunchDesc'
  | 'cleanLaunchCta'
  | 'cleanLaunchBrowse'
  | 'storesEmptyTitle'
  | 'storesEmptyDesc'
  | 'sellerBannerTitle'
  | 'sellerBannerDesc'
  | 'sellerBannerCta'
  // Product & Store
  | 'contactSeller'
  | 'writeInChat'
  | 'callSeller'
  | 'saveForContact'
  | 'savedForContact'
  | 'addToFavorites'
  | 'inFavorites'
  | 'adLabel'
  | 'sponsoredLabel'
  | 'verifiedStore'
  | 'pendingVerification'
  | 'demoSeedNote'
  | 'approxLabel'
  | 'crossBorderNotice'
  | 'skuLabel'
  | 'brandLabel'
  | 'modelLabel'
  | 'conditionLabel'
  | 'condNew'
  | 'condOpenBox'
  | 'condRefurbished'
  | 'inStock'
  | 'limited'
  | 'preorder'
  | 'outOfStock'
  | 'sortFeatured'
  | 'sortNewest'
  | 'sortPopular'
  | 'sortPriceAsc'
  | 'sortPriceDesc'
  | 'similarProducts'
  | 'moreFromStore'
  | 'reportItem'
  | 'reportTitle'
  | 'reportReason'
  | 'reportDetails'
  | 'reportSend'
  | 'reportSent'
  | 'specsTitle'
  | 'descriptionTitle'
  | 'originalTextNote'
  | 'workingHours'
  | 'addressLabel'
  | 'productsInStore'
  | 'storeNotFound'
  | 'productNotFound'
  | 'shareLabel'
  | 'linkCopied'
  // AI Assistant
  | 'catalogAiTitle'
  | 'catalogAiPlaceholder'
  | 'askAi'
  | 'aiThinking'
  | 'aiRecommended'
  // Empty states
  | 'noResultsTitle'
  | 'noResultsDesc'
  | 'favoritesEmptyTitle'
  | 'favoritesEmptyDesc'
  | 'savedListEmpty'
  | 'recentlyEmpty'
  | 'storesSavedEmpty'
  // Favorites tabs
  | 'tabFavorites'
  | 'tabSavedForContact'
  | 'tabSavedStores'
  | 'tabRecentlyViewed'
  | 'signInRequiredTitle'
  | 'signInRequiredDesc'
  // Chat
  | 'chatTitle'
  | 'chatSubtitle'
  | 'chatEmptyList'
  | 'chatSelectPrompt'
  | 'chatPlaceholder'
  | 'chatSend'
  | 'chatLive'
  | 'chatConnecting'
  | 'chatQuick1'
  | 'chatQuick2'
  | 'chatQuick3'
  | 'chatBlockUser'
  // Auth
  | 'authTitleLogin'
  | 'authTitleRegister'
  | 'authSubtitle'
  | 'authRoleBuyer'
  | 'authRoleSeller'
  | 'authName'
  | 'authEmail'
  | 'authPassword'
  | 'authCountry'
  | 'authCity'
  | 'authPhoneOptional'
  | 'authHaveAccount'
  | 'authNoAccount'
  | 'authAdminSetupTitle'
  | 'authAdminSetupDesc'
  | 'authAdminSetupBtn'
  | 'authErrorDefault'
  // Seller Portal
  | 'sellerPortalTitle'
  | 'sellerTabOverview'
  | 'sellerTabTelegram'
  | 'sellerTabProducts'
  | 'sellerTabSubscription'
  | 'sellerTabAds'
  | 'sellerTabPayments'
  | 'sellerTabBackup'
  | 'sellerOnboardTitle'
  | 'sellerOnboardDesc'
  | 'sellerLegalName'
  | 'sellerRegNumber'
  | 'sellerStoreName'
  | 'sellerStoreDesc'
  | 'sellerAddress'
  | 'sellerHours'
  | 'sellerPhone'
  | 'sellerSubmitOnboard'
  | 'sellerStatusVerified'
  | 'sellerStatusPending'
  | 'sellerStatusRejected'
  | 'sellerTgTitle'
  | 'sellerTgDesc'
  | 'sellerTgVerified'
  | 'sellerTgPhoneLabel'
  | 'sellerTgUsernameLabel'
  | 'sellerTgStartBtn'
  | 'sellerTgOpenBot'
  | 'sellerTgWaiting'
  | 'sellerTgCodePlaceholder'
  | 'sellerTgConfirmBtn'
  | 'sellerTgBotMissing'
  | 'sellerTgIdleWarn'
  | 'sellerTgAutoPoll'
  | 'sellerPayTitle'
  | 'sellerPayDesc'
  | 'sellerPayCardLabel'
  | 'sellerPayAmountLabel'
  | 'sellerPayOrderCode'
  | 'sellerPayUploadReceipt'
  | 'sellerPayTxId'
  | 'sellerPaySubmitReceipt'
  | 'sellerPayEmpty'
  | 'sellerProductsEmpty'
  | 'sellerAddProduct'
  | 'sellerProductTitle'
  | 'sellerProductDesc'
  | 'sellerProductBrand'
  | 'sellerProductModel'
  | 'sellerProductPrice'
  | 'sellerProductImage'
  | 'sellerPublishBtn'
  | 'sellerAutoTranslate'
  | 'sellerActiveQuota'
  | 'sellerPlansTitle'
  | 'sellerAdsTitle'
  | 'sellerBookAd'
  | 'sellerExportJson'
  | 'sellerViews'
  | 'sellerClicks'
  // Footer
  | 'footerTagline'
  | 'footerSections'
  | 'footerForBuyers'
  | 'footerForBusiness'
  | 'footerRatesLabel'
  | 'footerLegal'
  | 'footerNoCheckout'
  | 'footerRights';

const DICT: Record<Locale, Record<DictKey, string>> = {
  ru: {
    navHome: 'Главная',
    navCatalog: 'Каталог',
    navStores: 'Магазины',
    navSeller: 'Продавцам',
    navFavorites: 'Избранное',
    navChat: 'Чат',
    navAdmin: 'Админ',
    navAccount: 'Кабинет',
    signIn: 'Войти',
    signOut: 'Выйти',
    menu: 'Меню',
    close: 'Закрыть',
    back: 'Назад',
    allCategories: 'Все категории',
    viewAll: 'Смотреть все',
    showMore: 'Показать ещё',
    loading: 'Загрузка…',
    save: 'Сохранить',
    saved: 'Сохранено',
    cancel: 'Отмена',
    delete: 'Удалить',
    edit: 'Изменить',
    copy: 'Копировать',
    copied: 'Скопировано',
    refresh: 'Обновить',
    submit: 'Отправить',
    searchBtn: 'Найти',
    resetFilters: 'Сбросить фильтры',
    filters: 'Фильтры',
    applyFilters: 'Показать результаты',
    categoryLabel: 'Категория',
    subcategoryLabel: 'Подкатегория',
    countryLabel: 'Страна',
    cityLabel: 'Город',
    currencyLabel: 'Валюта',
    priceFrom: 'Цена от',
    priceTo: 'Цена до',
    priceLabel: 'Цена',
    availabilityLabel: 'Наличие',
    sortLabel: 'Сортировка',
    allCountries: 'UZ + TJ',
    allCities: 'Все города',
    allCurrencies: 'Любая валюта',
    anyAvailability: 'Любое наличие',
    itemsCount: 'предложений',
    storesCount: 'магазинов',
    openStore: 'Открыть магазин',
    searchPlaceholder: 'Найти на BAZARX: товар, бренд, услуга или артикул…',
    searchPlaceholderShort: 'Поиск на BAZARX…',
    aiSearchLabel: 'AI-поиск',
    aiSearchBadge: 'Умный поиск',
    catalogDrawerTitle: 'Каталог BAZARX',
    catalogDrawerSub: '6 разделов: от электроники до объявлений',
    chooseSubcategory: 'Выберите подкатегорию',
    heroEyebrow: 'Узбекистан · Таджикистан · 0% комиссии',
    heroTitle: 'Каталог магазинов UZ и TJ без комиссии',
    heroSubtitle:
      '6 разделов в UZS и TJS. Связь с продавцами Ташкента, Душанбе и регионов напрямую — 0% комиссии с продаж.',
    heroCtaCatalog: 'Открыть каталог',
    heroCtaSeller: 'Стать продавцом',
    heroStatCommission: '0% комиссии с продаж',
    heroStatMarkets: 'UZ и TJ · 2 валюты',
    heroStatVerified: 'Проверка через Telegram',
    categoriesTitle: 'Категории каталога',
    categoriesSub: '6 разделов: техника, гардероб, дом, здоровье, досуг и объявления',
    featuredTitle: 'Витрина товаров',
    featuredSub: 'Объявления магазинов в UZS и TJS без наценки площадки',
    storesTitle: 'Проверенные магазины',
    storesSub: 'Компании, подтвердившие регистрацию и Telegram',
    valueTitle: 'Условия BAZARX',
    valueSub: '0% комиссии, 2 страны, 2 валюты и проверка +992 / +998',
    valueCommission: '0% комиссии с продаж',
    valueCommissionDesc: 'Оплата при встрече или по счёту магазина. Площадка берёт 0% со сделки.',
    valueVerified: 'Проверка продавцов',
    valueVerifiedDesc: 'Каждый магазин подтверждает документы и номер в Telegram (+992 / +998).',
    valueDirect: 'Чат и мессенджеры',
    valueDirectDesc: 'Встроенный чат WebSocket и прямые контакты: Telegram, WhatsApp, телефон.',
    cleanLaunchTitle: 'Каталог готов к публикации',
    cleanLaunchDesc:
      '0 тестовых карточек в базе. Зарегистрируйте магазин и опубликуйте товары с 0% комиссии.',
    cleanLaunchCta: 'Разместить первый товар',
    cleanLaunchBrowse: 'Смотреть категории',
    storesEmptyTitle: 'Магазины подключаются',
    storesEmptyDesc: 'Регистрация открыта для компаний Узбекистана и Таджикистана.',
    sellerBannerTitle: 'Продавайте на BAZARX с 0% комиссии',
    sellerBannerDesc: 'Подтвердите Telegram (+992 / +998), добавьте реквизиты и получите 7 дней тарифа STARTER за 0.',
    sellerBannerCta: 'Открыть кабинет продавца',
    contactSeller: 'Связаться с продавцом',
    writeInChat: 'Написать в чат',
    callSeller: 'Позвонить',
    saveForContact: 'В список для связи',
    savedForContact: 'В списке для связи',
    addToFavorites: 'В избранное',
    inFavorites: 'В избранном',
    adLabel: 'Реклама',
    sponsoredLabel: 'Спонсировано',
    verifiedStore: 'Проверенный магазин',
    pendingVerification: 'На проверке',
    demoSeedNote: 'Тест',
    approxLabel: '≈ примерно',
    crossBorderNotice: 'Товар находится в другой стране. Условия доставки, оплаты и таможни уточняйте напрямую у продавца.',
    skuLabel: 'Артикул',
    brandLabel: 'Бренд',
    modelLabel: 'Модель',
    conditionLabel: 'Состояние',
    condNew: 'Новый',
    condOpenBox: 'Открытая коробка',
    condRefurbished: 'Восстановленный',
    inStock: 'В наличии',
    limited: 'Осталось мало',
    preorder: 'Под заказ',
    outOfStock: 'Нет в наличии',
    sortFeatured: 'Рекомендуемые',
    sortNewest: 'Сначала новые',
    sortPopular: 'По популярности',
    sortPriceAsc: 'Сначала дешевле',
    sortPriceDesc: 'Сначала дороже',
    similarProducts: 'Похожие предложения',
    moreFromStore: 'Ещё товары продавца',
    reportItem: 'Пожаловаться',
    reportTitle: 'Отправить жалобу',
    reportReason: 'Причина',
    reportDetails: 'Подробности',
    reportSend: 'Отправить жалобу',
    reportSent: 'Жалоба отправлена модераторам',
    specsTitle: 'Характеристики',
    descriptionTitle: 'Описание',
    originalTextNote: 'Язык оригинала',
    workingHours: 'Часы работы',
    addressLabel: 'Адрес',
    productsInStore: 'Товары магазина',
    storeNotFound: 'Магазин не найден',
    productNotFound: 'Товар не найден',
    shareLabel: 'Поделиться',
    linkCopied: 'Ссылка скопирована',
    catalogAiTitle: 'Умный помощник по каталогу',
    catalogAiPlaceholder: 'Например: «Нужен ноутбук для учёбы в Душанбе»',
    askAi: 'Спросить',
    aiThinking: 'Подбираем…',
    aiRecommended: 'Подходящие предложения',
    noResultsTitle: 'Пока ничего не найдено',
    noResultsDesc: 'Попробуйте сбросить фильтры, выбрать обе страны или изменить запрос.',
    favoritesEmptyTitle: 'В избранном пока пусто',
    favoritesEmptyDesc: 'Сохраняйте понравившиеся товары и магазины, чтобы не потерять их.',
    savedListEmpty: 'Список для связи пуст',
    recentlyEmpty: 'Вы ещё не просматривали товары',
    storesSavedEmpty: 'У вас пока нет сохранённых магазинов',
    tabFavorites: 'Избранное',
    tabSavedForContact: 'Для связи',
    tabSavedStores: 'Магазины',
    tabRecentlyViewed: 'Недавние',
    signInRequiredTitle: 'Войдите в аккаунт',
    signInRequiredDesc: 'Чтобы сохранять товары, писать продавцам и управлять магазином, выполните вход.',
    chatTitle: 'Сообщения',
    chatSubtitle: 'Прямой чат с продавцами и покупателями в реальном времени',
    chatEmptyList: 'Диалогов пока нет. Откройте карточку товара и нажмите «Написать в чат».',
    chatSelectPrompt: 'Выберите диалог слева, чтобы открыть переписку',
    chatPlaceholder: 'Напишите сообщение…',
    chatSend: 'Отправить',
    chatLive: 'В сети',
    chatConnecting: 'Подключение…',
    chatQuick1: 'Здравствуйте! Товар в наличии?',
    chatQuick2: 'Возможна ли доставка по городу?',
    chatQuick3: 'Какая окончательная цена?',
    chatBlockUser: 'Заблокировать',
    authTitleLogin: 'Вход в BAZARX',
    authTitleRegister: 'Создать аккаунт',
    authSubtitle: 'Единый доступ для покупателей, продавцов и администраторов',
    authRoleBuyer: 'Я покупатель',
    authRoleSeller: 'Я продавец',
    authName: 'Имя или название',
    authEmail: 'Электронная почта',
    authPassword: 'Пароль',
    authCountry: 'Страна',
    authCity: 'Город',
    authPhoneOptional: 'Телефон (необязательно)',
    authHaveAccount: 'Уже есть аккаунт? Войти',
    authNoAccount: 'Нет аккаунта? Зарегистрироваться',
    authAdminSetupTitle: 'Первая настройка администратора',
    authAdminSetupDesc: 'Создайте первого супер-администратора платформы BAZARX.',
    authAdminSetupBtn: 'Создать администратора',
    authErrorDefault: 'Не удалось выполнить вход. Проверьте данные.',
    sellerPortalTitle: 'Кабинет продавца',
    sellerTabOverview: 'Обзор',
    sellerTabTelegram: 'Telegram',
    sellerTabProducts: 'Товары',
    sellerTabSubscription: 'Тариф',
    sellerTabAds: 'Реклама',
    sellerTabPayments: 'Оплаты',
    sellerTabBackup: 'Копия JSON',
    sellerOnboardTitle: 'Регистрация магазина',
    sellerOnboardDesc: 'Заполните данные компании для ручной проверки модераторами BAZARX.',
    sellerLegalName: 'Юридическое название',
    sellerRegNumber: 'ИНН / рег. номер',
    sellerStoreName: 'Название магазина',
    sellerStoreDesc: 'Описание магазина',
    sellerAddress: 'Адрес точки',
    sellerHours: 'Режим работы',
    sellerPhone: 'Контактный телефон',
    sellerSubmitOnboard: 'Отправить на проверку',
    sellerStatusVerified: 'Подтверждён',
    sellerStatusPending: 'На проверке',
    sellerStatusRejected: 'Отклонён',
    sellerTgTitle: 'Верификация Telegram (+992 / +998)',
    sellerTgDesc: 'Подтвердите свой реальный аккаунт Telegram Таджикистана или Узбекистана перед активацией и оплатой.',
    sellerTgVerified: 'Telegram подтверждён',
    sellerTgPhoneLabel: 'Номер телефона (+992 или +998)',
    sellerTgUsernameLabel: 'Telegram @username (необязательно)',
    sellerTgStartBtn: 'Получить ссылку на бота',
    sellerTgOpenBot: 'Открыть бот в Telegram',
    sellerTgWaiting: 'Откройте бота, нажмите «Подтвердить мой номер» и дождитесь 6-значного кода.',
    sellerTgCodePlaceholder: '6-значный код из Telegram',
    sellerTgConfirmBtn: 'Подтвердить код',
    sellerTgBotMissing: 'Токен Telegram-бота (TELEGRAM_BOT_TOKEN) ещё не добавлен в Secrets сервера — поэтому код не может быть отправлен.',
    sellerTgIdleWarn: 'Бот настроен, но ни webhook, ни polling сейчас не активны. Проверьте раздел Telegram в админке.',
    sellerTgAutoPoll: 'Статус проверяется автоматически каждые 3 сек.',
    sellerPayTitle: 'Оплата подписки и рекламы (Alif Visa)',
    sellerPayDesc: 'Переведите точную сумму с тийинами на указанную карту и отправьте скриншот чека в бота или сюда.',
    sellerPayCardLabel: 'Карта получателя',
    sellerPayAmountLabel: 'Точная сумма к переводу',
    sellerPayOrderCode: 'Код заказа',
    sellerPayUploadReceipt: 'Загрузить скриншот чека',
    sellerPayTxId: 'Номер операции / TxID (необязательно)',
    sellerPaySubmitReceipt: 'Отправить чек на проверку',
    sellerPayEmpty: 'У вас пока нет счетов на оплату.',
    sellerProductsEmpty: 'В магазине пока нет товаров. Добавьте первый!',
    sellerAddProduct: 'Добавить товар',
    sellerProductTitle: 'Название товара',
    sellerProductDesc: 'Подробное описание',
    sellerProductBrand: 'Бренд',
    sellerProductModel: 'Модель / вариант',
    sellerProductPrice: 'Цена',
    sellerProductImage: 'Фото (URL или загрузка файла)',
    sellerPublishBtn: 'Отправить на модерацию',
    sellerAutoTranslate: 'Перевести на 5 языков (AI)',
    sellerActiveQuota: 'Лимит товаров',
    sellerPlansTitle: 'Тарифные планы BAZARX',
    sellerAdsTitle: 'Продвижение и реклама',
    sellerBookAd: 'Забронировать слот',
    sellerExportJson: 'Скачать JSON-копию',
    sellerViews: 'Просмотры',
    sellerClicks: 'Переходы в контакты',
    footerTagline: 'Международный маркетплейс проверенных магазинов Узбекистана и Таджикистана. 0% комиссии.',
    footerSections: 'Разделы',
    footerForBuyers: 'Покупателям',
    footerForBusiness: 'Бизнесу',
    footerRatesLabel: 'Курсы валют (Frankfurter v2)',
    footerLegal: 'Правовые документы',
    footerNoCheckout: 'BAZARX не принимает платежи покупателей за товары.',
    footerRights: 'Все права защищены.',
  },
  tg: {
    navHome: 'Асосӣ',
    navCatalog: 'Каталог',
    navStores: 'Мағозаҳо',
    navSeller: 'Барои фурӯшанда',
    navFavorites: 'Дӯстдошта',
    navChat: 'Чат',
    navAdmin: 'Админ',
    navAccount: 'Кабинет',
    signIn: 'Ворид шудан',
    signOut: 'Баромадан',
    menu: 'Меню',
    close: 'Пӯшидан',
    back: 'Бозгашт',
    allCategories: 'Ҳамаи категорияҳо',
    viewAll: 'Ҳамаро дидан',
    showMore: 'Бештар нишон додан',
    loading: 'Боргирӣ…',
    save: 'Захира кардан',
    saved: 'Захира шуд',
    cancel: 'Бекор кардан',
    delete: 'Нест кардан',
    edit: 'Таҳрир',
    copy: 'Нусхабардорӣ',
    copied: 'Нусха шуд',
    refresh: 'Навсозӣ',
    submit: 'Фиристодан',
    searchBtn: 'Ҷустуҷӯ',
    resetFilters: 'Тоза кардани филтрҳо',
    filters: 'Филтрҳо',
    applyFilters: 'Намоиши натиҷаҳо',
    categoryLabel: 'Категория',
    subcategoryLabel: 'Зеркатегория',
    countryLabel: 'Кишвар',
    cityLabel: 'Шаҳр',
    currencyLabel: 'Асъор',
    priceFrom: 'Нарх аз',
    priceTo: 'Нарх то',
    priceLabel: 'Нарх',
    availabilityLabel: 'Мавҷудият',
    sortLabel: 'Тартиб',
    allCountries: 'UZ + TJ',
    allCities: 'Ҳамаи шаҳрҳо',
    allCurrencies: 'Ҳар асъор',
    anyAvailability: 'Ҳар ҳолат',
    itemsCount: 'пешниҳод',
    storesCount: 'мағоза',
    openStore: 'Кушодани мағоза',
    searchPlaceholder: 'Ҷустуҷӯ дар BAZARX: мол, бренд, хизмат ё артикул…',
    searchPlaceholderShort: 'Ҷустуҷӯ дар BAZARX…',
    aiSearchLabel: 'Ҷустуҷӯи AI',
    aiSearchBadge: 'Ҷустуҷӯи ҳушманд',
    catalogDrawerTitle: 'Каталоги BAZARX',
    catalogDrawerSub: '6 бахш: аз электроника то эълонҳо',
    chooseSubcategory: 'Зеркатегорияро интихоб кунед',
    heroEyebrow: 'Ӯзбекистон · Тоҷикистон · 0% комиссия',
    heroTitle: 'Каталоги мағозаҳои UZ ва TJ бе комиссия',
    heroSubtitle:
      '6 бахш бо UZS ва TJS. Тамос бо фурӯшандагони Душанбе, Тошканд ва минтақаҳо — 0% комиссия аз фурӯш.',
    heroCtaCatalog: 'Кушодани каталог',
    heroCtaSeller: 'Фурӯшанда шудан',
    heroStatCommission: '0% комиссия аз фурӯш',
    heroStatMarkets: 'UZ ва TJ · 2 асъор',
    heroStatVerified: 'Тасдиқ тавассути Telegram',
    categoriesTitle: 'Категорияҳои каталог',
    categoriesSub: '6 бахш: техника, гардероб, хона, саломатӣ, фароғат ва эълонҳо',
    featuredTitle: 'Витринаи молҳо',
    featuredSub: 'Пешниҳодҳои мағозаҳо бо UZS ва TJS бе изофанарх',
    storesTitle: 'Мағозаҳои тасдиқшуда',
    storesSub: 'Ширкатҳое, ки сабти ном ва Telegram-ро тасдиқ кардаанд',
    valueTitle: 'Шартҳои BAZARX',
    valueSub: '0% комиссия, 2 кишвар, 2 асъор ва тасдиқи +992 / +998',
    valueCommission: '0% комиссия аз фурӯш',
    valueCommissionDesc: 'Пардохт ҳангоми вохӯрӣ ё ба суратҳисоби мағоза. 0% комиссия аз муомила.',
    valueVerified: 'Санҷиши фурӯшандагон',
    valueVerifiedDesc: 'Ҳар мағоза ҳуҷҷатҳо ва рақами Telegram (+992 / +998)-ро тасдиқ мекунад.',
    valueDirect: 'Чат ва паёмрасонҳо',
    valueDirectDesc: 'Чати WebSocket ва истинодҳо ба Telegram, WhatsApp ва телефон.',
    cleanLaunchTitle: 'Каталог барои нашр омода аст',
    cleanLaunchDesc:
      '0 молҳои озмоишӣ дар пойгоҳ. Мағозаро сабт кунед ва молҳоро бо 0% комиссия гузоред.',
    cleanLaunchCta: 'Гузоштани аввалин мол',
    cleanLaunchBrowse: 'Дидани категорияҳо',
    storesEmptyTitle: 'Мағозаҳо пайваст мешаванд',
    storesEmptyDesc: 'Сабти ном барои ширкатҳои Тоҷикистон ва Ӯзбекистон боз аст.',
    sellerBannerTitle: 'Дар BAZARX бо 0% комиссия фурӯшед',
    sellerBannerDesc: 'Telegram (+992 / +998)-ро тасдиқ кунед, реквизитҳоро ворид намоед ва 7 рӯзи STARTER-ро бо нархи 0 гиред.',
    sellerBannerCta: 'Кушодани кабинети фурӯшанда',
    contactSeller: 'Тамос бо фурӯшанда',
    writeInChat: 'Дар чат навиштан',
    callSeller: 'Занг задан',
    saveForContact: 'Барои тамос захира',
    savedForContact: 'Дар рӯйхати тамос',
    addToFavorites: 'Ба дӯстдоштаҳо',
    inFavorites: 'Дар дӯстдоштаҳо',
    adLabel: 'Реклама',
    sponsoredLabel: 'Сарпарастӣ',
    verifiedStore: 'Мағозаи тасдиқшуда',
    pendingVerification: 'Дар санҷиш',
    demoSeedNote: 'Санҷиш',
    approxLabel: '≈ тахминан',
    crossBorderNotice: 'Ин мол дар кишвари дигар аст. Шартҳои интиқол ва пардохтро бо фурӯшанда мувофиқа кунед.',
    skuLabel: 'Артикул',
    brandLabel: 'Бренд',
    modelLabel: 'Модел',
    conditionLabel: 'Ҳолат',
    condNew: 'Нав',
    condOpenBox: 'Қуттии кушода',
    condRefurbished: 'Барқароршуда',
    inStock: 'Дар фурӯш ҳаст',
    limited: 'Кам мондааст',
    preorder: 'Бо фармоиш',
    outOfStock: 'Дар анбор нест',
    sortFeatured: 'Тавсияшуда',
    sortNewest: 'Навтарин',
    sortPopular: 'Маъмултарин',
    sortPriceAsc: 'Аз арзон ба гарон',
    sortPriceDesc: 'Аз гарон ба арзон',
    similarProducts: 'Молҳои монанд',
    moreFromStore: 'Дигар молҳои мағоза',
    reportItem: 'Шикоят кардан',
    reportTitle: 'Фиристодани шикоят',
    reportReason: 'Сабаб',
    reportDetails: 'Тафсилот',
    reportSend: 'Фиристодан',
    reportSent: 'Шикоят ба модераторҳо фиристода шуд',
    specsTitle: 'Хусусиятҳо',
    descriptionTitle: 'Тавсиф',
    originalTextNote: 'Забони асл',
    workingHours: 'Соатҳои корӣ',
    addressLabel: 'Суроға',
    productsInStore: 'Молҳои мағоза',
    storeNotFound: 'Мағоза ёфт нашуд',
    productNotFound: 'Мол ёфт нашуд',
    shareLabel: 'Мубодила',
    linkCopied: 'Истинод нусха шуд',
    catalogAiTitle: 'Ёвари ҳушманди каталог',
    catalogAiPlaceholder: 'Масалан: «Ноутбук барои таҳсил дар Душанбе»',
    askAi: 'Пурсидан',
    aiThinking: 'Ҷустуҷӯ…',
    aiRecommended: 'Пешниҳодҳои мувофиқ',
    noResultsTitle: 'Ягон мол ёфт нашуд',
    noResultsDesc: 'Филтрҳоро тағйир диҳед ё дархостро дигар нависед.',
    favoritesEmptyTitle: 'Рӯйхати дӯстдошта холӣ аст',
    favoritesEmptyDesc: 'Молҳо ва мағозаҳои писандидаро захира кунед.',
    savedListEmpty: 'Рӯйхати тамос холӣ аст',
    recentlyEmpty: 'Шумо ҳанӯз молҳоро надидаед',
    storesSavedEmpty: 'Мағозаҳои захирашуда нестанд',
    tabFavorites: 'Дӯстдошта',
    tabSavedForContact: 'Барои тамос',
    tabSavedStores: 'Мағозаҳо',
    tabRecentlyViewed: 'Охиринҳо',
    signInRequiredTitle: 'Ба ҳисоб ворид шавед',
    signInRequiredDesc: 'Барои захираи молҳо ва чат бо фурӯшанда ворид шавед.',
    chatTitle: 'Паёмҳо',
    chatSubtitle: 'Чати мустақим бо фурӯшандагон ва харидорон',
    chatEmptyList: 'Ҳанӯз сӯҳбат нест. Дар саҳифаи мол тугмаи «Дар чат навиштан»-ро пахш кунед.',
    chatSelectPrompt: 'Барои дидани паёмҳо сӯҳбатро интихоб кунед',
    chatPlaceholder: 'Паём нависед…',
    chatSend: 'Фиристодан',
    chatLive: 'Онлайн',
    chatConnecting: 'Пайвастшавӣ…',
    chatQuick1: 'Салом! Ин мол дар фурӯш ҳаст?',
    chatQuick2: 'Оё интиқол ба дохили шаҳр ҳаст?',
    chatQuick3: 'Нархи охирин чанд аст?',
    chatBlockUser: 'Масдуд кардан',
    authTitleLogin: 'Ворид шудан ба BAZARX',
    authTitleRegister: 'Сохтани ҳисоб',
    authSubtitle: 'Дастрасии ягона барои харидорон, фурӯшандагон ва админ',
    authRoleBuyer: 'Ман харидорам',
    authRoleSeller: 'Ман фурӯшандаам',
    authName: 'Ном',
    authEmail: 'Почтаи электронӣ',
    authPassword: 'Рамз',
    authCountry: 'Кишвар',
    authCity: 'Шаҳр',
    authPhoneOptional: 'Телефон (ихтиёрӣ)',
    authHaveAccount: 'Ҳисоб доред? Ворид шавед',
    authNoAccount: 'Ҳисоб надоред? Сабти ном шавед',
    authAdminSetupTitle: 'Танзими аввалини админ',
    authAdminSetupDesc: 'Аввалин супер-администратори BAZARX-ро эҷод кунед.',
    authAdminSetupBtn: 'Эҷоди админ',
    authErrorDefault: 'Воридшавӣ номуваффақ шуд. Маълумотро санҷед.',
    sellerPortalTitle: 'Кабинети фурӯшанда',
    sellerTabOverview: 'Шарҳ',
    sellerTabTelegram: 'Telegram',
    sellerTabProducts: 'Молҳо',
    sellerTabSubscription: 'Тарофа',
    sellerTabAds: 'Реклама',
    sellerTabPayments: 'Пардохтҳо',
    sellerTabBackup: 'Нусхаи JSON',
    sellerOnboardTitle: 'Бақайдгирии мағоза',
    sellerOnboardDesc: 'Маълумоти ширкатро барои санҷиши модераторҳо пур кунед.',
    sellerLegalName: 'Номи ҳуқуқӣ',
    sellerRegNumber: 'Рақами бақайдгирӣ / РМА',
    sellerStoreName: 'Номи мағоза',
    sellerStoreDesc: 'Тавсифи мағоза',
    sellerAddress: 'Суроға',
    sellerHours: 'Реҷаи корӣ',
    sellerPhone: 'Телефони тамос',
    sellerSubmitOnboard: 'Ба санҷиш фиристодан',
    sellerStatusVerified: 'Тасдиқшуда',
    sellerStatusPending: 'Дар санҷиш',
    sellerStatusRejected: 'Радшуда',
    sellerTgTitle: 'Тасдиқи Telegram (+992 / +998)',
    sellerTgDesc: 'Ҳисоби воқеии Telegram-и худро аз Тоҷикистон ё Ӯзбекистон тасдиқ кунед.',
    sellerTgVerified: 'Telegram тасдиқ шудааст',
    sellerTgPhoneLabel: 'Рақами телефон (+992 ё +998)',
    sellerTgUsernameLabel: 'Telegram @username (ихтиёрӣ)',
    sellerTgStartBtn: 'Гирифтани истиноди бот',
    sellerTgOpenBot: 'Кушодани бот дар Telegram',
    sellerTgWaiting: 'Ботро кушоед, рақамро тасдиқ кунед ва рамзи 6-рақамаро ворид намоед.',
    sellerTgCodePlaceholder: 'Рамзи 6-рақама аз Telegram',
    sellerTgConfirmBtn: 'Тасдиқи рамз',
    sellerTgBotMissing: 'Токени бот (TELEGRAM_BOT_TOKEN) дар Secrets-и сервер насб нашудааст — бинобар ин рамз омада наметавонад.',
    sellerTgIdleWarn: 'Бот танзим шудааст, вале webhook ва polling фаъол нестанд. Бахши Telegram-ро дар админка санҷед.',
    sellerTgAutoPoll: 'Ҳолат ҳар 3 сония худкор санҷида мешавад.',
    sellerPayTitle: 'Пардохти тарофа ва реклама (Alif Visa)',
    sellerPayDesc: 'Маблағи дақиқро ба корти нишондодашуда гузаронед ва чекро ба бот ё инҷо фиристед.',
    sellerPayCardLabel: 'Корти қабулкунанда',
    sellerPayAmountLabel: 'Маблағи дақиқи интиқол',
    sellerPayOrderCode: 'Рамзи фармоиш',
    sellerPayUploadReceipt: 'Боргузории скриншоти чек',
    sellerPayTxId: 'Рақами амалиёт / TxID (ихтиёрӣ)',
    sellerPaySubmitReceipt: 'Фиристодани чек ба санҷиш',
    sellerPayEmpty: 'Шумо ҳанӯз ҳисобномаи пардохт надоред.',
    sellerProductsEmpty: 'Дар мағоза ҳанӯз мол нест. Аввалин молро илова кунед!',
    sellerAddProduct: 'Иловаи мол',
    sellerProductTitle: 'Номи мол',
    sellerProductDesc: 'Тавсифи пурра',
    sellerProductBrand: 'Бренд',
    sellerProductModel: 'Модел / вариант',
    sellerProductPrice: 'Нарх',
    sellerProductImage: 'Расм (URL ё файл)',
    sellerPublishBtn: 'Ба модератсия фиристодан',
    sellerAutoTranslate: 'Тарҷума ба 5 забон (AI)',
    sellerActiveQuota: 'Ҳадди молҳо',
    sellerPlansTitle: 'Нақшаҳои тарофавии BAZARX',
    sellerAdsTitle: 'Таблиғ ва реклама',
    sellerBookAd: 'Брон кардани ҷой',
    sellerExportJson: 'Зеркашии нусхаи JSON',
    sellerViews: 'Боздидҳо',
    sellerClicks: 'Гузариш ба тамос',
    footerTagline: 'Маркетплейси байналмилалии мағозаҳои тасдиқшудаи Тоҷикистон ва Ӯзбекистон. 0% комиссия.',
    footerSections: 'Бахшҳо',
    footerForBuyers: 'Барои харидорон',
    footerForBusiness: 'Барои тиҷорат',
    footerRatesLabel: 'Қурби асъор (Frankfurter v2)',
    footerLegal: 'Ҳуҷҷатҳои ҳуқуқӣ',
    footerNoCheckout: 'BAZARX пардохти харидоронро барои мол қабул намекунад.',
    footerRights: 'Ҳамаи ҳуқуқҳо ҳифз шудаанд.',
  },
  'uz-Latn': {
    navHome: 'Asosiy',
    navCatalog: 'Katalog',
    navStores: "Do'konlar",
    navSeller: 'Sotuvchilarga',
    navFavorites: 'Saralangan',
    navChat: 'Chat',
    navAdmin: 'Admin',
    navAccount: 'Kabinet',
    signIn: 'Kirish',
    signOut: 'Chiqish',
    menu: 'Menyu',
    close: 'Yopish',
    back: 'Orqaga',
    allCategories: 'Barcha kategoriyalar',
    viewAll: "Barchasini ko'rish",
    showMore: "Yana ko'rsatish",
    loading: 'Yuklanmoqda…',
    save: 'Saqlash',
    saved: 'Saqlandi',
    cancel: 'Bekor qilish',
    delete: "O'chirish",
    edit: 'Tahrirlash',
    copy: 'Nusxalash',
    copied: 'Nusxalandi',
    refresh: 'Yangilash',
    submit: 'Yuborish',
    searchBtn: 'Qidirish',
    resetFilters: 'Filtrlarni tozalash',
    filters: 'Filtrlar',
    applyFilters: "Natijalarni ko'rsatish",
    categoryLabel: 'Kategoriya',
    subcategoryLabel: 'Subkategoriya',
    countryLabel: 'Mamlakat',
    cityLabel: 'Shahar',
    currencyLabel: 'Valyuta',
    priceFrom: 'Narx dan',
    priceTo: 'Narx gacha',
    priceLabel: 'Narx',
    availabilityLabel: 'Mavjudligi',
    sortLabel: 'Saralash',
    allCountries: 'UZ + TJ',
    allCities: 'Barcha shaharlar',
    allCurrencies: 'Istalgan valyuta',
    anyAvailability: 'Istalgan holat',
    itemsCount: 'ta taklif',
    storesCount: "ta do'kon",
    openStore: "Do'konni ochish",
    searchPlaceholder: 'BAZARX dan topish: mahsulot, brend, xizmat yoki artikul…',
    searchPlaceholderShort: 'BAZARX dan qidirish…',
    aiSearchLabel: 'AI-qidiruv',
    aiSearchBadge: 'Aqlli qidiruv',
    catalogDrawerTitle: 'BAZARX katalogi',
    catalogDrawerSub: "6 bo'lim: elektronikadan e'lonlargacha",
    chooseSubcategory: 'Subkategoriyani tanlang',
    heroEyebrow: "O'zbekiston · Tojikiston · 0% komissiya",
    heroTitle: "UZ va TJ do'konlari katalogi — 0% komissiya",
    heroSubtitle:
      "UZS va TJS valyutalarida 6 bo'lim. Toshkent, Dushanbe va hududlardagi sotuvchilar bilan bevosita aloqa.",
    heroCtaCatalog: 'Katalogni ochish',
    heroCtaSeller: "Sotuvchi bo'lish",
    heroStatCommission: 'Savdodan 0% komissiya',
    heroStatMarkets: 'UZ va TJ · 2 valyuta',
    heroStatVerified: 'Telegram orqali tasdiq',
    categoriesTitle: 'Katalog kategoriyalari',
    categoriesSub: "6 bo'lim: texnika, garderob, uy, salomatlik, hordiq va e'lonlar",
    featuredTitle: 'Mahsulotlar vitrinasi',
    featuredSub: "UZS va TJS narxlarida do'kon takliflari — platforma ustamasisiz",
    storesTitle: "Tasdiqlangan do'konlar",
    storesSub: "Hujjatlari va Telegram akkaunti tasdiqlangan kompaniyalar",
    valueTitle: 'BAZARX shartlari',
    valueSub: "0% komissiya, 2 davlat, 2 valyuta va +998 / +992 tasdig'i",
    valueCommission: 'Savdodan 0% komissiya',
    valueCommissionDesc: "To'lov uchrashuvda yoki do'kon hisobiga o'tkaziladi. Savdodan 0% komissiya.",
    valueVerified: 'Sotuvchilarni tekshirish',
    valueVerifiedDesc: "Har bir do'kon hujjatlar va Telegram (+998 / +992) raqamini tasdiqlaydi.",
    valueDirect: 'Chat va messenjerlar',
    valueDirectDesc: 'WebSocket chat va Telegram, WhatsApp, telefon havolalari.',
    cleanLaunchTitle: "Katalog nashr uchun tayyor",
    cleanLaunchDesc:
      "Bazada 0 ta test karta. Do'koningizni ro'yxatdan o'tkazing va tovarlarni 0% komissiya bilan joylashtiring.",
    cleanLaunchCta: 'Birinchi mahsulotni joylash',
    cleanLaunchBrowse: "Kategoriyalarni ko'rish",
    storesEmptyTitle: "Do'konlar ulanmoqda",
    storesEmptyDesc: "Ro'yxatdan o'tish O'zbekiston va Tojikiston kompaniyalari uchun ochiq.",
    sellerBannerTitle: 'BAZARX da 0% komissiya bilan soting',
    sellerBannerDesc: "Telegram (+998 / +992) ni tasdiqlang, rekvizitlarni kiriting va 7 kunlik STARTER tarifini 0 ga oling.",
    sellerBannerCta: 'Sotuvchi kabinetini ochish',
    contactSeller: "Sotuvchi bilan bog'lanish",
    writeInChat: 'Chatda yozish',
    callSeller: "Qo'ng'iroq qilish",
    saveForContact: "Aloqa ro'yxatiga",
    savedForContact: "Aloqa ro'yxatida",
    addToFavorites: 'Saralash',
    inFavorites: 'Saralangan',
    adLabel: 'Reklama',
    sponsoredLabel: 'Homiylik',
    verifiedStore: "Tasdiqlangan do'kon",
    pendingVerification: 'Tekshiruvda',
    demoSeedNote: 'Sinov',
    approxLabel: '≈ taxminan',
    crossBorderNotice: "Mahsulot boshqa mamlakatda. Yetkazib berish va to'lov shartlarini sotuvchidan aniqlashtiring.",
    skuLabel: 'Artikul',
    brandLabel: 'Brend',
    modelLabel: 'Model',
    conditionLabel: 'Holati',
    condNew: 'Yangi',
    condOpenBox: 'Ochilgan quti',
    condRefurbished: 'Tiklangan',
    inStock: 'Mavjud',
    limited: 'Oz qolgan',
    preorder: 'Buyurtma bilan',
    outOfStock: 'Mavjud emas',
    sortFeatured: 'Tavsiya etilgan',
    sortNewest: 'Yangi',
    sortPopular: 'Mashhur',
    sortPriceAsc: 'Arzondan qimmatga',
    sortPriceDesc: 'Qimmatdan arzonga',
    similarProducts: "O'xshash takliflar",
    moreFromStore: "Do'konning boshqa tovarlari",
    reportItem: 'Shikoyat qilish',
    reportTitle: 'Shikoyat yuborish',
    reportReason: 'Sabab',
    reportDetails: 'Tafsilotlar',
    reportSend: 'Yuborish',
    reportSent: 'Shikoyat moderatorlarga yuborildi',
    specsTitle: 'Xususiyatlar',
    descriptionTitle: 'Tavsif',
    originalTextNote: 'Asl til',
    workingHours: 'Ish vaqti',
    addressLabel: 'Manzil',
    productsInStore: "Do'kon mahsulotlari",
    storeNotFound: "Do'kon topilmadi",
    productNotFound: 'Mahsulot topilmadi',
    shareLabel: 'Ulashish',
    linkCopied: 'Havola nusxalandi',
    catalogAiTitle: 'Aqlli katalog yordamchisi',
    catalogAiPlaceholder: "Masalan: «Toshkentda o'qish uchun noutbuk»",
    askAi: "So'rash",
    aiThinking: 'Qidirilmoqda…',
    aiRecommended: 'Mos takliflar',
    noResultsTitle: 'Hech narsa topilmadi',
    noResultsDesc: "Filtrlarni tozalang yoki so'rovni o'zgartiring.",
    favoritesEmptyTitle: "Saralanganlar bo'sh",
    favoritesEmptyDesc: "Yoqqan mahsulot va do'konlarni saqlab qo'ying.",
    savedListEmpty: "Aloqa ro'yxati bo'sh",
    recentlyEmpty: "Hali mahsulot ko'rmadingiz",
    storesSavedEmpty: "Saqlangan do'konlar yo'q",
    tabFavorites: 'Saralangan',
    tabSavedForContact: 'Aloqa uchun',
    tabSavedStores: "Do'konlar",
    tabRecentlyViewed: 'Yaqinda',
    signInRequiredTitle: 'Hisobga kiring',
    signInRequiredDesc: "Mahsulotlarni saqlash va sotuvchiga yozish uchun tizimga kiring.",
    chatTitle: 'Xabarlar',
    chatSubtitle: "Sotuvchilar va xaridorlar bilan jonli chat",
    chatEmptyList: "Hali suhbatlar yo'q. Mahsulot sahifasida «Chatda yozish» tugmasini bosing.",
    chatSelectPrompt: 'Yozishmalarni ochish uchun suhbatni tanlang',
    chatPlaceholder: 'Xabar yozing…',
    chatSend: 'Yuborish',
    chatLive: 'Onlayn',
    chatConnecting: 'Ulanmoqda…',
    chatQuick1: 'Assalomu alaykum! Mahsulot mavjudmi?',
    chatQuick2: 'Shahar ichida yetkazib berish bormi?',
    chatQuick3: 'Oxirgi narxi qancha?',
    chatBlockUser: 'Bloklash',
    authTitleLogin: 'BAZARX ga kirish',
    authTitleRegister: 'Hisob yaratish',
    authSubtitle: 'Xaridorlar, sotuvchilar va adminlar uchun yagona kirish',
    authRoleBuyer: 'Men xaridorman',
    authRoleSeller: 'Men sotuvchiman',
    authName: 'Ism yoki nom',
    authEmail: 'Elektron pochta',
    authPassword: 'Parol',
    authCountry: 'Mamlakat',
    authCity: 'Shahar',
    authPhoneOptional: 'Telefon (ixtiyoriy)',
    authHaveAccount: 'Hisobingiz bormi? Kirish',
    authNoAccount: "Hisobingiz yo'qmi? Ro'yxatdan o'tish",
    authAdminSetupTitle: 'Birinchi admin sozlash',
    authAdminSetupDesc: 'BAZARX ning birinchi super-administratorini yarating.',
    authAdminSetupBtn: 'Admin yaratish',
    authErrorDefault: "Kirib bo'lmadi. Ma'lumotlarni tekshiring.",
    sellerPortalTitle: 'Sotuvchi kabineti',
    sellerTabOverview: "Ko'rish",
    sellerTabTelegram: 'Telegram',
    sellerTabProducts: 'Mahsulotlar',
    sellerTabSubscription: 'Tarif',
    sellerTabAds: 'Reklama',
    sellerTabPayments: "To'lovlar",
    sellerTabBackup: 'JSON zaxira',
    sellerOnboardTitle: "Do'konni ro'yxatdan o'tkazish",
    sellerOnboardDesc: "Moderatorlar tekshiruvi uchun kompaniya ma'lumotlarini kiriting.",
    sellerLegalName: 'Yuridik nomi',
    sellerRegNumber: 'STIR / reg. raqam',
    sellerStoreName: "Do'kon nomi",
    sellerStoreDesc: "Do'kon tavsifi",
    sellerAddress: 'Manzil',
    sellerHours: 'Ish vaqti',
    sellerPhone: 'Aloqa telefoni',
    sellerSubmitOnboard: 'Tekshiruvga yuborish',
    sellerStatusVerified: 'Tasdiqlangan',
    sellerStatusPending: 'Tekshiruvda',
    sellerStatusRejected: 'Rad etilgan',
    sellerTgTitle: 'Telegram tasdiqlash (+998 / +992)',
    sellerTgDesc: "Faollashtirishdan oldin O'zbekiston yoki Tojikiston Telegram hisobingizni tasdiqlang.",
    sellerTgVerified: 'Telegram tasdiqlangan',
    sellerTgPhoneLabel: 'Telefon raqami (+998 yoki +992)',
    sellerTgUsernameLabel: 'Telegram @username (ixtiyoriy)',
    sellerTgStartBtn: 'Bot havolasini olish',
    sellerTgOpenBot: 'Botni Telegramda ochish',
    sellerTgWaiting: 'Botni oching, raqamingizni tasdiqlang va 6 xonali kodni kiriting.',
    sellerTgCodePlaceholder: 'Telegramdan kelgan 6 xonali kod',
    sellerTgConfirmBtn: 'Kodni tasdiqlash',
    sellerTgBotMissing: "Server Secrets da TELEGRAM_BOT_TOKEN sozlanmagan — shuning uchun kod yuborib bo'lmaydi.",
    sellerTgIdleWarn: "Bot sozlangan, lekin webhook ham, polling ham faol emas. Admin paneldagi Telegram bo'limini tekshiring.",
    sellerTgAutoPoll: 'Holat har 3 soniyada avtomatik tekshiriladi.',
    sellerPayTitle: "Tarif va reklama to'lovi (Alif Visa)",
    sellerPayDesc: "Aniq summani ko'rsatilgan kartaga o'tkazing va chek skrinshotini botga yoki shu yerga yuboring.",
    sellerPayCardLabel: 'Qabul qiluvchi karta',
    sellerPayAmountLabel: "O'tkazish uchun aniq summa",
    sellerPayOrderCode: 'Buyurtma kodi',
    sellerPayUploadReceipt: 'Chek skrinshotini yuklash',
    sellerPayTxId: 'Operatsiya raqami / TxID (ixtiyoriy)',
    sellerPaySubmitReceipt: 'Chekni tekshiruvga yuborish',
    sellerPayEmpty: "Hozircha to'lov hisobnomalari yo'q.",
    sellerProductsEmpty: "Do'konda hali mahsulot yo'q. Birinchisini qo'shing!",
    sellerAddProduct: "Mahsulot qo'shish",
    sellerProductTitle: 'Mahsulot nomi',
    sellerProductDesc: 'Batafsil tavsif',
    sellerProductBrand: 'Brend',
    sellerProductModel: 'Model / variant',
    sellerProductPrice: 'Narx',
    sellerProductImage: 'Rasm (URL yoki fayl)',
    sellerPublishBtn: 'Moderatsiyaga yuborish',
    sellerAutoTranslate: '5 tilga tarjima (AI)',
    sellerActiveQuota: 'Mahsulot limiti',
    sellerPlansTitle: 'BAZARX tarif rejalari',
    sellerAdsTitle: 'Reklama va targʻibot',
    sellerBookAd: 'Joy band qilish',
    sellerExportJson: 'JSON zaxira yuklab olish',
    sellerViews: "Ko'rishlar",
    sellerClicks: "Aloqaga o'tishlar",
    footerTagline: "O'zbekiston va Tojikistonning tasdiqlangan do'konlari xalqaro marketpleysi. 0% komissiya.",
    footerSections: "Bo'limlar",
    footerForBuyers: 'Xaridorlarga',
    footerForBusiness: 'Biznesga',
    footerRatesLabel: 'Valyuta kurslari (Frankfurter v2)',
    footerLegal: 'Huquqiy hujjatlar',
    footerNoCheckout: "BAZARX mahsulotlar uchun xaridorlardan to'lov qabul qilmaydi.",
    footerRights: 'Barcha huquqlar himoyalangan.',
  },
  'uz-Cyrl': {
    navHome: 'Асосий',
    navCatalog: 'Каталог',
    navStores: 'Дўконлар',
    navSeller: 'Сотувчиларга',
    navFavorites: 'Сараланган',
    navChat: 'Чат',
    navAdmin: 'Админ',
    navAccount: 'Кабинет',
    signIn: 'Кириш',
    signOut: 'Чиқиш',
    menu: 'Меню',
    close: 'Ёпиш',
    back: 'Орқага',
    allCategories: 'Барча категориялар',
    viewAll: 'Барчасини кўриш',
    showMore: 'Яна кўрсатиш',
    loading: 'Юкланмоқда…',
    save: 'Сақлаш',
    saved: 'Сақланди',
    cancel: 'Бекор қилиш',
    delete: 'Ўчириш',
    edit: 'Таҳрирлаш',
    copy: 'Нусхалаш',
    copied: 'Нусхаланди',
    refresh: 'Янгилаш',
    submit: 'Юбориш',
    searchBtn: 'Қидириш',
    resetFilters: 'Филтрларни тозалаш',
    filters: 'Филтрлар',
    applyFilters: 'Натижаларни кўрсатиш',
    categoryLabel: 'Категория',
    subcategoryLabel: 'Субкатегория',
    countryLabel: 'Мамлакат',
    cityLabel: 'Шаҳар',
    currencyLabel: 'Валюта',
    priceFrom: 'Нарх дан',
    priceTo: 'Нарх гача',
    priceLabel: 'Нарх',
    availabilityLabel: 'Мавжудлиги',
    sortLabel: 'Саралаш',
    allCountries: 'UZ + TJ',
    allCities: 'Барча шаҳарлар',
    allCurrencies: 'Исталган валюта',
    anyAvailability: 'Исталган ҳолат',
    itemsCount: 'та таклиф',
    storesCount: 'та дўкон',
    openStore: 'Дўконни очиш',
    searchPlaceholder: 'BAZARX дан топиш: маҳсулот, бренд, хизмат ёки артикул…',
    searchPlaceholderShort: 'BAZARX дан қидириш…',
    aiSearchLabel: 'AI-қидирув',
    aiSearchBadge: 'Ақлли қидирув',
    catalogDrawerTitle: 'BAZARX каталоги',
    catalogDrawerSub: '6 бўлим: электроникадан эълонларгача',
    chooseSubcategory: 'Субкатегорияни танланг',
    heroEyebrow: 'Ўзбекистон · Тожикистон · 0% комиссия',
    heroTitle: 'UZ ва TJ дўконлари каталоги — 0% комиссия',
    heroSubtitle:
      'UZS ва TJS валюталарида 6 бўлим. Тошкент, Душанбе ва ҳудудлардаги сотувчилар билан бевосита алоқа.',
    heroCtaCatalog: 'Каталогни очиш',
    heroCtaSeller: 'Сотувчи бўлиш',
    heroStatCommission: 'Савдодан 0% комиссия',
    heroStatMarkets: 'UZ ва TJ · 2 валюта',
    heroStatVerified: 'Telegram орқали тасдиқ',
    categoriesTitle: 'Каталог категориялари',
    categoriesSub: '6 бўлим: техника, гардероб, уй, саломатлик, ҳордиқ ва эълонлар',
    featuredTitle: 'Маҳсулотлар витринаси',
    featuredSub: 'UZS ва TJS нархларида дўкон таклифлари — платформа устамасисиз',
    storesTitle: 'Тасдиқланган дўконлар',
    storesSub: 'Ҳужжатлари ва Telegram аккаунти тасдиқланган компаниялар',
    valueTitle: 'BAZARX шартлари',
    valueSub: '0% комиссия, 2 давлат, 2 валюта ва +998 / +992 тасдиғи',
    valueCommission: 'Савдодан 0% комиссия',
    valueCommissionDesc: 'Тўлов учрашувда ёки дўкон ҳисобига ўтказилади. Савдодан 0% комиссия.',
    valueVerified: 'Сотувчиларни текшириш',
    valueVerifiedDesc: 'Ҳар бир дўкон ҳужжатлар ва Telegram (+998 / +992) рақамини тасдиқлайди.',
    valueDirect: 'Чат ва мессенжерлар',
    valueDirectDesc: 'WebSocket чат ва Telegram, WhatsApp, телефон ҳаволалари.',
    cleanLaunchTitle: 'Каталог нашр учун тайёр',
    cleanLaunchDesc:
      'Базада 0 та тест карта. Дўконингизни рўйхатдан ўтказинг ва товарларни 0% комиссия билан жойлаштиринг.',
    cleanLaunchCta: 'Биринчи маҳсулотни жойлаш',
    cleanLaunchBrowse: 'Категорияларни кўриш',
    storesEmptyTitle: 'Дўконлар уланмоқда',
    storesEmptyDesc: 'Рўйхатдан ўтиш Ўзбекистон ва Тожикистон компаниялари учун очиқ.',
    sellerBannerTitle: 'BAZARX да 0% комиссия билан сотинг',
    sellerBannerDesc: 'Telegram (+998 / +992) ни тасдиқланг, реквизитларни киритинг ва 7 кунлик STARTER тарифини 0 га олинг.',
    sellerBannerCta: 'Сотувчи кабинетини очиш',
    contactSeller: 'Сотувчи билан боғланиш',
    writeInChat: 'Чатда ёзиш',
    callSeller: 'Қўнғироқ қилиш',
    saveForContact: 'Алоқа рўйхатига',
    savedForContact: 'Алоқа рўйхатида',
    addToFavorites: 'Саралаш',
    inFavorites: 'Сараланган',
    adLabel: 'Реклама',
    sponsoredLabel: 'Ҳомийлик',
    verifiedStore: 'Тасдиқланган дўкон',
    pendingVerification: 'Текширувда',
    demoSeedNote: 'Синов',
    approxLabel: '≈ тахминан',
    crossBorderNotice: 'Маҳсулот бошқа мамлакатда. Етказиб бериш ва тўлов шартларини сотувчидан аниқлаштиринг.',
    skuLabel: 'Артикул',
    brandLabel: 'Бренд',
    modelLabel: 'Модел',
    conditionLabel: 'Ҳолати',
    condNew: 'Янги',
    condOpenBox: 'Очилган қути',
    condRefurbished: 'Тикланган',
    inStock: 'Мавжуд',
    limited: 'Оз қолган',
    preorder: 'Буюртма билан',
    outOfStock: 'Мавжуд эмас',
    sortFeatured: 'Тавсия этилган',
    sortNewest: 'Янги',
    sortPopular: 'Машҳур',
    sortPriceAsc: 'Арзондан қимматга',
    sortPriceDesc: 'Қимматдан арзонга',
    similarProducts: 'Ўхшаш таклифлар',
    moreFromStore: 'Дўконнинг бошқа товарлари',
    reportItem: 'Шикоят қилиш',
    reportTitle: 'Шикоят юбориш',
    reportReason: 'Сабаб',
    reportDetails: 'Тафсилотлар',
    reportSend: 'Юбориш',
    reportSent: 'Шикоят модераторларга юборилди',
    specsTitle: 'Хусусиятлар',
    descriptionTitle: 'Тавсиф',
    originalTextNote: 'Асл тил',
    workingHours: 'Иш вақти',
    addressLabel: 'Манзил',
    productsInStore: 'Дўкон маҳсулотлари',
    storeNotFound: 'Дўкон топилмади',
    productNotFound: 'Маҳсулот топилмади',
    shareLabel: 'Улашиш',
    linkCopied: 'Ҳавола нусхаланди',
    catalogAiTitle: 'Ақлли каталог ёрдамчиси',
    catalogAiPlaceholder: 'Масалан: «Тошкентда ўқиш учун ноутбук»',
    askAi: 'Сўраш',
    aiThinking: 'Қидирилмоқда…',
    aiRecommended: 'Мос таклифлар',
    noResultsTitle: 'Ҳеч нарса топилмади',
    noResultsDesc: 'Филтрларни тозаланг ёки сўровни ўзгартиринг.',
    favoritesEmptyTitle: 'Сараланганлар бўш',
    favoritesEmptyDesc: 'Ёққан маҳсулот ва дўконларни сақлаб қўйинг.',
    savedListEmpty: 'Алоқа рўйхати бўш',
    recentlyEmpty: 'Ҳали маҳсулот кўрмадингиз',
    storesSavedEmpty: 'Сақланган дўконлар йўқ',
    tabFavorites: 'Сараланган',
    tabSavedForContact: 'Алоқа учун',
    tabSavedStores: 'Дўконлар',
    tabRecentlyViewed: 'Яқинда',
    signInRequiredTitle: 'Ҳисобга киринг',
    signInRequiredDesc: 'Маҳсулотларни сақлаш ва сотувчига ёзиш учун тизимга киринг.',
    chatTitle: 'Хабарлар',
    chatSubtitle: 'Сотувчилар ва харидорлар билан жонли чат',
    chatEmptyList: 'Ҳали суҳбатлар йўқ. Маҳсулот саҳифасида «Чатда ёзиш» тугмасини босинг.',
    chatSelectPrompt: 'Ёзишмаларни очиш учун суҳбатни танланг',
    chatPlaceholder: 'Хабар ёзинг…',
    chatSend: 'Юбориш',
    chatLive: 'Онлайн',
    chatConnecting: 'Уланмоқда…',
    chatQuick1: 'Ассалому алайкум! Маҳсулот мавжудми?',
    chatQuick2: 'Шаҳар ичида етказиб бериш борми?',
    chatQuick3: 'Охирги нархи қанча?',
    chatBlockUser: 'Блоклаш',
    authTitleLogin: 'BAZARX га кириш',
    authTitleRegister: 'Ҳисоб яратиш',
    authSubtitle: 'Харидорлар, сотувчилар ва админлар учун ягона кириш',
    authRoleBuyer: 'Мен харидорман',
    authRoleSeller: 'Мен сотувчиман',
    authName: 'Исм ёки ном',
    authEmail: 'Электрон почта',
    authPassword: 'Парол',
    authCountry: 'Мамлакат',
    authCity: 'Шаҳар',
    authPhoneOptional: 'Телефон (ихтиёрий)',
    authHaveAccount: 'Ҳисобингиз борми? Кириш',
    authNoAccount: 'Ҳисобингиз йўқми? Рўйхатдан ўтиш',
    authAdminSetupTitle: 'Биринчи админ созлаш',
    authAdminSetupDesc: 'BAZARX нинг биринчи супер-администраторини яратинг.',
    authAdminSetupBtn: 'Админ яратиш',
    authErrorDefault: 'Кириб бўлмади. Маълумотларни текширинг.',
    sellerPortalTitle: 'Сотувчи кабинети',
    sellerTabOverview: 'Кўриш',
    sellerTabTelegram: 'Telegram',
    sellerTabProducts: 'Маҳсулотлар',
    sellerTabSubscription: 'Тариф',
    sellerTabAds: 'Реклама',
    sellerTabPayments: 'Тўловлар',
    sellerTabBackup: 'JSON захира',
    sellerOnboardTitle: 'Дўконни рўйхатдан ўтказиш',
    sellerOnboardDesc: 'Модераторлар текшируви учун компания маълумотларини киритинг.',
    sellerLegalName: 'Юридик номи',
    sellerRegNumber: 'СТИР / рег. рақам',
    sellerStoreName: 'Дўкон номи',
    sellerStoreDesc: 'Дўкон тавсифи',
    sellerAddress: 'Манзил',
    sellerHours: 'Иш вақти',
    sellerPhone: 'Алоқа телефони',
    sellerSubmitOnboard: 'Текширувга юбориш',
    sellerStatusVerified: 'Тасдиқланган',
    sellerStatusPending: 'Текширувда',
    sellerStatusRejected: 'Рад этилган',
    sellerTgTitle: 'Telegram тасдиқлаш (+998 / +992)',
    sellerTgDesc: 'Фаоллаштиришдан олдин Ўзбекистон ёки Тожикистон Telegram ҳисобингизни тасдиқланг.',
    sellerTgVerified: 'Telegram тасдиқланган',
    sellerTgPhoneLabel: 'Телефон рақами (+998 ёки +992)',
    sellerTgUsernameLabel: 'Telegram @username (ихтиёрий)',
    sellerTgStartBtn: 'Бот ҳаволасини олиш',
    sellerTgOpenBot: 'Ботни Telegramда очиш',
    sellerTgWaiting: 'Ботни очинг, рақамингизни тасдиқланг ва 6 хонали кодни киритинг.',
    sellerTgCodePlaceholder: 'Telegramдан келган 6 хонали код',
    sellerTgConfirmBtn: 'Кодни тасдиқлаш',
    sellerTgBotMissing: 'Server Secrets да TELEGRAM_BOT_TOKEN созланмаган — шунинг учун код юбориб бўлмайди.',
    sellerTgIdleWarn: 'Бот созланган, лекин webhook ҳам, polling ҳам фаол эмас. Админ панелдаги Telegram бўлимини текширинг.',
    sellerTgAutoPoll: 'Ҳолат ҳар 3 сонияда автоматик текширилади.',
    sellerPayTitle: 'Тариф ва реклама тўлови (Alif Visa)',
    sellerPayDesc: 'Аниқ суммани кўрсатилган картага ўтказинг ва чек скриншотини ботга ёки шу ерга юборинг.',
    sellerPayCardLabel: 'Қабул қилувчи карта',
    sellerPayAmountLabel: 'Ўтказиш учун аниқ сумма',
    sellerPayOrderCode: 'Буюртма коди',
    sellerPayUploadReceipt: 'Чек скриншотини юклаш',
    sellerPayTxId: 'Операция рақами / TxID (ихтиёрий)',
    sellerPaySubmitReceipt: 'Чекни текширувга юбориш',
    sellerPayEmpty: 'Ҳозирча тўлов ҳисобномалари йўқ.',
    sellerProductsEmpty: 'Дўконда ҳали маҳсулот йўқ. Биринчисини қўшинг!',
    sellerAddProduct: 'Маҳсулот қўшиш',
    sellerProductTitle: 'Маҳсулот номи',
    sellerProductDesc: 'Батафсил тавсиф',
    sellerProductBrand: 'Бренд',
    sellerProductModel: 'Модел / вариант',
    sellerProductPrice: 'Нарх',
    sellerProductImage: 'Расм (URL ёки файл)',
    sellerPublishBtn: 'Модерацияга юбориш',
    sellerAutoTranslate: '5 тилга таржима (AI)',
    sellerActiveQuota: 'Маҳсулот лимити',
    sellerPlansTitle: 'BAZARX тариф режалари',
    sellerAdsTitle: 'Реклама ва тарғибот',
    sellerBookAd: 'Жой банд қилиш',
    sellerExportJson: 'JSON захира юклаб олиш',
    sellerViews: 'Кўришлар',
    sellerClicks: 'Алоқага ўтишлар',
    footerTagline: 'Ўзбекистон ва Тожикистоннинг тасдиқланган дўконлари халқаро маркетплейси. 0% комиссия.',
    footerSections: 'Бўлимлар',
    footerForBuyers: 'Харидорларга',
    footerForBusiness: 'Бизнесга',
    footerRatesLabel: 'Валюта курслари (Frankfurter v2)',
    footerLegal: 'Ҳуқуқий ҳужжатлар',
    footerNoCheckout: 'BAZARX маҳсулотлар учун харидорлардан тўлов қабул қилмайди.',
    footerRights: 'Барча ҳуқуқлар ҳифзланган.',
  },
  en: {
    navHome: 'Home',
    navCatalog: 'Catalog',
    navStores: 'Stores',
    navSeller: 'For Sellers',
    navFavorites: 'Saved',
    navChat: 'Chat',
    navAdmin: 'Admin',
    navAccount: 'Account',
    signIn: 'Sign in',
    signOut: 'Sign out',
    menu: 'Menu',
    close: 'Close',
    back: 'Back',
    allCategories: 'All categories',
    viewAll: 'View all',
    showMore: 'Show more',
    loading: 'Loading…',
    save: 'Save',
    saved: 'Saved',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    copy: 'Copy',
    copied: 'Copied',
    refresh: 'Refresh',
    submit: 'Submit',
    searchBtn: 'Search',
    resetFilters: 'Reset filters',
    filters: 'Filters',
    applyFilters: 'Show results',
    categoryLabel: 'Category',
    subcategoryLabel: 'Subcategory',
    countryLabel: 'Country',
    cityLabel: 'City',
    currencyLabel: 'Currency',
    priceFrom: 'Price from',
    priceTo: 'Price to',
    priceLabel: 'Price',
    availabilityLabel: 'Availability',
    sortLabel: 'Sort by',
    allCountries: 'UZ + TJ',
    allCities: 'All cities',
    allCurrencies: 'Any currency',
    anyAvailability: 'Any availability',
    itemsCount: 'listings',
    storesCount: 'stores',
    openStore: 'Open store',
    searchPlaceholder: 'Search BAZARX: product, brand, service, or SKU…',
    searchPlaceholderShort: 'Search BAZARX…',
    aiSearchLabel: 'AI Search',
    aiSearchBadge: 'Smart Search',
    catalogDrawerTitle: 'BAZARX Catalog',
    catalogDrawerSub: '6 departments: from electronics to classifieds',
    chooseSubcategory: 'Choose a subcategory',
    heroEyebrow: 'Uzbekistan · Tajikistan · 0% commission',
    heroTitle: 'UZ & TJ store catalog — 0% commission',
    heroSubtitle:
      '6 departments priced in UZS and TJS. Contact stores in Tashkent, Dushanbe, and regions directly.',
    heroCtaCatalog: 'Browse catalog',
    heroCtaSeller: 'Become a seller',
    heroStatCommission: '0% sales commission',
    heroStatMarkets: 'UZ & TJ · 2 currencies',
    heroStatVerified: 'Telegram verified',
    categoriesTitle: 'Departments',
    categoriesSub: '6 departments: electronics, wardrobe, home, health, leisure, classifieds',
    featuredTitle: 'Storefront listings',
    featuredSub: 'Store prices in UZS and TJS with 0% platform markup',
    storesTitle: 'Verified stores',
    storesSub: 'Businesses verified by documents and Telegram',
    valueTitle: 'BAZARX terms',
    valueSub: '0% commission, 2 countries, 2 currencies, +992 / +998 check',
    valueCommission: '0% sales commission',
    valueCommissionDesc: 'Pay at pickup or via store invoice. 0% fee taken on goods.',
    valueVerified: 'Verified sellers',
    valueVerifiedDesc: 'Every store submits business docs and confirms Telegram (+992 / +998).',
    valueDirect: 'Chat & messengers',
    valueDirectDesc: 'WebSocket chat plus Telegram, WhatsApp, and phone links.',
    cleanLaunchTitle: 'Catalog ready for listings',
    cleanLaunchDesc:
      '0 demo items in the database. Register a store and list products with 0% commission.',
    cleanLaunchCta: 'List the first item',
    cleanLaunchBrowse: 'Explore categories',
    storesEmptyTitle: 'Stores onboarding',
    storesEmptyDesc: 'Registration is open for businesses in Uzbekistan and Tajikistan.',
    sellerBannerTitle: 'Sell on BAZARX with 0% commission',
    sellerBannerDesc: 'Verify Telegram (+992 / +998), add business details, and activate 7 days of STARTER at 0 cost.',
    sellerBannerCta: 'Open seller portal',
    contactSeller: 'Contact seller',
    writeInChat: 'Message in chat',
    callSeller: 'Call seller',
    saveForContact: 'Save for inquiry',
    savedForContact: 'Saved for inquiry',
    addToFavorites: 'Favorite',
    inFavorites: 'Favorited',
    adLabel: 'Ad',
    sponsoredLabel: 'Sponsored',
    verifiedStore: 'Verified store',
    pendingVerification: 'Pending review',
    demoSeedNote: 'Test',
    approxLabel: '≈ approx.',
    crossBorderNotice: 'This item is in another country. Confirm shipping, payment, and customs terms with the seller.',
    skuLabel: 'SKU',
    brandLabel: 'Brand',
    modelLabel: 'Model',
    conditionLabel: 'Condition',
    condNew: 'New',
    condOpenBox: 'Open box',
    condRefurbished: 'Refurbished',
    inStock: 'In stock',
    limited: 'Limited stock',
    preorder: 'Pre-order',
    outOfStock: 'Out of stock',
    sortFeatured: 'Featured',
    sortNewest: 'Newest',
    sortPopular: 'Popular',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    similarProducts: 'Similar listings',
    moreFromStore: 'More from this seller',
    reportItem: 'Report',
    reportTitle: 'Submit a report',
    reportReason: 'Reason',
    reportDetails: 'Details',
    reportSend: 'Send report',
    reportSent: 'Report sent to moderators',
    specsTitle: 'Specifications',
    descriptionTitle: 'Description',
    originalTextNote: 'Source language',
    workingHours: 'Working hours',
    addressLabel: 'Address',
    productsInStore: 'Store listings',
    storeNotFound: 'Store not found',
    productNotFound: 'Product not found',
    shareLabel: 'Share',
    linkCopied: 'Link copied',
    catalogAiTitle: 'Smart Catalog Assistant',
    catalogAiPlaceholder: 'Example: "Work laptop in Dushanbe under 12,500 TJS"',
    askAi: 'Ask',
    aiThinking: 'Searching…',
    aiRecommended: 'Recommended matches',
    noResultsTitle: 'No matching listings yet',
    noResultsDesc: 'Try resetting your filters, showing both countries, or adjusting your query.',
    favoritesEmptyTitle: 'Your saved list is empty',
    favoritesEmptyDesc: 'Save favorite listings and stores here for quick access.',
    savedListEmpty: 'Inquiry list is empty',
    recentlyEmpty: 'You have not viewed any items yet',
    storesSavedEmpty: 'No saved stores yet',
    tabFavorites: 'Favorites',
    tabSavedForContact: 'Inquiry list',
    tabSavedStores: 'Stores',
    tabRecentlyViewed: 'Recently viewed',
    signInRequiredTitle: 'Sign in required',
    signInRequiredDesc: 'Sign in to save listings, message sellers, and manage your store.',
    chatTitle: 'Messages',
    chatSubtitle: 'Real-time direct messaging with buyers and sellers',
    chatEmptyList: 'No conversations yet. Open a product and click "Message in chat".',
    chatSelectPrompt: 'Select a conversation on the left to start chatting',
    chatPlaceholder: 'Write a message…',
    chatSend: 'Send',
    chatLive: 'Online',
    chatConnecting: 'Connecting…',
    chatQuick1: 'Hello! Is this item available?',
    chatQuick2: 'Do you offer city delivery?',
    chatQuick3: 'What is the final price?',
    chatBlockUser: 'Block user',
    authTitleLogin: 'Sign in to BAZARX',
    authTitleRegister: 'Create account',
    authSubtitle: 'One account for buyers, sellers, and administrators',
    authRoleBuyer: 'I am a buyer',
    authRoleSeller: 'I am a seller',
    authName: 'Full name',
    authEmail: 'Email address',
    authPassword: 'Password',
    authCountry: 'Country',
    authCity: 'City',
    authPhoneOptional: 'Phone (optional)',
    authHaveAccount: 'Already have an account? Sign in',
    authNoAccount: 'New to BAZARX? Create an account',
    authAdminSetupTitle: 'First-run admin setup',
    authAdminSetupDesc: 'Create the first SUPER_ADMIN account for BAZARX.',
    authAdminSetupBtn: 'Create admin',
    authErrorDefault: 'Authentication failed. Check your details.',
    sellerPortalTitle: 'Seller Portal',
    sellerTabOverview: 'Overview',
    sellerTabTelegram: 'Telegram',
    sellerTabProducts: 'Products',
    sellerTabSubscription: 'Plan',
    sellerTabAds: 'Ads',
    sellerTabPayments: 'Payments',
    sellerTabBackup: 'JSON Backup',
    sellerOnboardTitle: 'Store Registration',
    sellerOnboardDesc: 'Submit your business details for manual moderator verification.',
    sellerLegalName: 'Legal business name',
    sellerRegNumber: 'Registration / Tax ID',
    sellerStoreName: 'Store name',
    sellerStoreDesc: 'Store description',
    sellerAddress: 'Store address',
    sellerHours: 'Working hours',
    sellerPhone: 'Contact phone',
    sellerSubmitOnboard: 'Submit for review',
    sellerStatusVerified: 'Verified',
    sellerStatusPending: 'Pending review',
    sellerStatusRejected: 'Rejected',
    sellerTgTitle: 'Telegram Verification (+992 / +998)',
    sellerTgDesc: 'Verify your Tajikistan or Uzbekistan Telegram account before activation and payments.',
    sellerTgVerified: 'Telegram verified',
    sellerTgPhoneLabel: 'Phone number (+992 or +998)',
    sellerTgUsernameLabel: 'Telegram @username (optional)',
    sellerTgStartBtn: 'Get bot link',
    sellerTgOpenBot: 'Open bot in Telegram',
    sellerTgWaiting: 'Open the bot, tap "Confirm my phone", and enter the 6-digit code sent to you.',
    sellerTgCodePlaceholder: '6-digit code from Telegram',
    sellerTgConfirmBtn: 'Verify code',
    sellerTgBotMissing: 'TELEGRAM_BOT_TOKEN is not set in server Secrets yet, so verification codes cannot be sent.',
    sellerTgIdleWarn: 'Bot token is set, but neither webhook nor polling is active. Check Telegram diagnostics in Admin.',
    sellerTgAutoPoll: 'Status refreshes automatically every 3 seconds.',
    sellerPayTitle: 'Plan & Ad Payments (Alif Visa)',
    sellerPayDesc: 'Transfer the exact tiyin amount to the card shown and submit your receipt in the bot or here.',
    sellerPayCardLabel: 'Recipient card',
    sellerPayAmountLabel: 'Exact transfer amount',
    sellerPayOrderCode: 'Order code',
    sellerPayUploadReceipt: 'Upload receipt screenshot',
    sellerPayTxId: 'Transaction ID / TxID (optional)',
    sellerPaySubmitReceipt: 'Submit receipt for review',
    sellerPayEmpty: 'No payment orders yet.',
    sellerProductsEmpty: 'Your store has no products yet. Add your first item!',
    sellerAddProduct: 'Add product',
    sellerProductTitle: 'Product title',
    sellerProductDesc: 'Full description',
    sellerProductBrand: 'Brand',
    sellerProductModel: 'Model / variant',
    sellerProductPrice: 'Price',
    sellerProductImage: 'Photo (URL or file upload)',
    sellerPublishBtn: 'Submit for moderation',
    sellerAutoTranslate: 'Translate to 5 languages (AI)',
    sellerActiveQuota: 'Product quota',
    sellerPlansTitle: 'BAZARX Subscription Plans',
    sellerAdsTitle: 'Promotions & Advertising',
    sellerBookAd: 'Book slot',
    sellerExportJson: 'Download JSON backup',
    sellerViews: 'Views',
    sellerClicks: 'Contact clicks',
    footerTagline: 'International marketplace of verified stores across Uzbekistan and Tajikistan. 0% commission.',
    footerSections: 'Departments',
    footerForBuyers: 'For Buyers',
    footerForBusiness: 'For Business',
    footerRatesLabel: 'Exchange rates (Frankfurter v2)',
    footerLegal: 'Legal documents',
    footerNoCheckout: 'BAZARX does not process buyer-to-seller payments for goods.',
    footerRights: 'All rights reserved.',
  },
};

export function t(locale: Locale, key: DictKey): string {
  return DICT[locale]?.[key] || DICT.ru[key];
}

export function pickLocalized(text: LocalizedText | null | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] || text.ru || text.en || '';
}

export function formatMoney(amount: number, currency: 'UZS' | 'TJS' | 'USD', locale: Locale): string {
  const intlLocale =
    locale === 'en' ? 'en-US' : locale === 'uz-Latn' ? 'uz-Latn-UZ' : 'ru-RU';
  const formatted = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(amount);
  if (currency === 'UZS') return `${formatted} soʻm`;
  if (currency === 'TJS') return `${formatted} сом.`;
  return `$${formatted}`;
}

export function formatApproxConversion(
  amount: number,
  fromCurrency: 'UZS' | 'TJS',
  uzsPerTjs: number,
  locale: Locale
): { currency: 'UZS' | 'TJS'; label: string } {
  const target: 'UZS' | 'TJS' = fromCurrency === 'UZS' ? 'TJS' : 'UZS';
  const converted =
    fromCurrency === 'UZS'
      ? Math.round(amount / uzsPerTjs)
      : Math.round(amount * uzsPerTjs);
  return {
    currency: target,
    label: `${t(locale, 'approxLabel')} ${formatMoney(converted, target, locale)}`,
  };
}

export function formatDate(
  iso:
    | string
    | number
    | Date
    | { _seconds?: number; seconds?: number; toDate?: () => Date }
    | null
    | undefined,
  locale: Locale
): string {
  if (iso === null || iso === undefined || iso === '') return '—';
  let date: Date;
  if (iso instanceof Date) {
    date = iso;
  } else if (typeof iso === 'object') {
    if (typeof iso.toDate === 'function') {
      date = iso.toDate();
    } else if (typeof iso._seconds === 'number') {
      date = new Date(iso._seconds * 1000);
    } else if (typeof iso.seconds === 'number') {
      date = new Date(iso.seconds * 1000);
    } else {
      return '—';
    }
  } else {
    date = new Date(iso);
  }
  if (Number.isNaN(date.getTime())) {
    return typeof iso === 'string' ? iso.slice(0, 10) : '—';
  }
  try {
    const intlLocale = locale === 'en' ? 'en-US' : 'ru-RU';
    return new Intl.DateTimeFormat(intlLocale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
