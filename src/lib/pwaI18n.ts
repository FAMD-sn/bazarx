import type { Locale } from './types';

export interface PwaCopy {
  // Header & Footer
  appShort: string;
  appFooter: string;
  lightTheme: string;
  darkTheme: string;
  disclaimer: string;
  close: string;
  share: string;
  copied: string;
  copyError: string;
  shareCopied: string;
  backHome: string;

  // Offline / Lifecycle
  offlineBanner: string;
  onlineAgain: string;

  // Notifications Bell
  notifAria: string;
  notifEvents: string;
  notifTitle: string;
  notifPushActive: string;
  notifRealtimeTg: string;
  notifReadAll: string;
  notifTestPush: string;
  notifDisable: string;
  notifDenied: string;
  notifEnablePush: string;
  notifEmpty: string;

  // Opt-in Banner
  bannerPushTitle: string;
  bannerPushDesc: string;
  bannerPushBtn: string;
  bannerPushBusy: string;
  bannerInstallTitle: string;
  bannerInstallDesc: string;
  bannerInstallBtn: string;
  bannerIosTitle: string;
  bannerIosDesc: string;
  bannerGuideBtn: string;

  // Download / Install Page (/app)
  pageTitle: string;
  pageSubtitle: string;
  badgeInstant: string;
  badgeInstalled: string;
  badgeNoStore: string;
  installedTitle: string;
  installedDesc: string;
  oneClickBtn: string;
  oneClickHint: string;
  installSuccessToast: string;
  installDismissedToast: string;
  tabAndroid: string;
  tabIos: string;

  // In-app browser helpers
  androidInAppTitle: string;
  androidInAppDesc: string;
  copyForChrome: string;
  chromeCopiedToast: string;
  iosNonSafariTitle: string;
  iosNonSafariDesc: string;
  copyForSafari: string;
  safariCopiedToast: string;

  // Android manual fallback steps
  androidManualHeading: string;
  androidStep1Title: string;
  androidStep1Desc: string;
  androidStep2Title: string;
  androidStep2Desc: string;
  androidStep3Title: string;
  androidStep3Desc: string;

  // iPhone Safari steps
  iosHeading: string;
  iosStep1Title: string;
  iosStep1Desc: string;
  iosStep2Title: string;
  iosStep2Desc: string;
  iosStep3Title: string;
  iosStep3Desc: string;
  iosPushNote: string;
  copySiteLink: string;

  // Benefits
  benefit1Title: string;
  benefit1Desc: string;
  benefit2Title: string;
  benefit2Desc: string;
  benefit3Title: string;
  benefit3Desc: string;
  benefit4Title: string;
  benefit4Desc: string;

  // FAQ
  faqHeading: string;
  faq: Array<{ q: string; a: string }>;

  // Shortcut link inside /app
  openCatalog: string;
  openChat: string;
}

export const PWA_COPY: Record<Locale, PwaCopy> = {
  ru: {
    appShort: 'Приложение',
    appFooter: 'Установить приложение (Android / iPhone)',
    lightTheme: 'Светлая тема',
    darkTheme: 'Тёмная тема',
    disclaimer:
      'BAZARX — информационный каталог. Площадка не несёт ответственности за товары, цены и сделки, размещаемые продавцами, но старается поддерживать качество, модерацию и удобство сервиса.',
    close: 'Закрыть',
    share: 'Поделиться',
    copied: 'Скопировано',
    copyError: 'Не удалось скопировать ссылку — выделите её вручную.',
    shareCopied: 'Ссылка на установку BAZARX скопирована!',
    backHome: 'На главную',

    offlineBanner: 'Нет интернета — показана сохранённая версия',
    onlineAgain: 'Соединение восстановлено',

    notifAria: 'Уведомления',
    notifEvents: 'События',
    notifTitle: 'Уведомления',
    notifPushActive: 'Фоновые push активны',
    notifRealtimeTg: 'Реальное время + Telegram',
    notifReadAll: 'Прочитать',
    notifTestPush: 'Тест пуш',
    notifDisable: 'Выключить',
    notifDenied: 'Уведомления запрещены в браузере',
    notifEnablePush: 'Включить фоновые push-уведомления',
    notifEmpty: 'Пока нет новых событий. Здесь появятся подтверждения магазина, оплат и сообщения.',

    bannerPushTitle: 'Включите уведомления',
    bannerPushDesc: 'Сообщим о подтверждении магазина, оплате и новых сообщениях — даже когда приложение закрыто.',
    bannerPushBtn: 'Разрешить',
    bannerPushBusy: 'Подключаю…',
    bannerInstallTitle: 'Установить BAZARX в 1 клик',
    bannerInstallDesc: 'Быстрый запуск с экрана телефона без браузера и с мгновенными обновлениями.',
    bannerInstallBtn: 'Установить',
    bannerIosTitle: 'Добавьте BAZARX на экран',
    bannerIosDesc: 'В Safari нажмите «Поделиться» → «На экран „Домой“». Работает как обычное приложение.',
    bannerGuideBtn: 'Как установить',

    pageTitle: 'BAZARX как приложение',
    pageSubtitle:
      'Устанавливается прямо на экран Android и iPhone без скачивания файлов и App Store. Все обновления появляются мгновенно.',
    badgeInstant: 'Автообновление',
    badgeInstalled: 'Уже установлено',
    badgeNoStore: '0 МБ файлов',
    installedTitle: 'BAZARX уже установлен на этом устройстве',
    installedDesc: 'Вы можете пользоваться приложением с главного экрана — оно всегда обновляется само.',
    oneClickBtn: 'Установить в 1 клик',
    oneClickHint: 'Нажмите один раз — подтвердите установку, и иконка появится на главном экране.',
    installSuccessToast: 'BAZARX добавлен на главный экран!',
    installDismissedToast: 'Установку можно повторить в любой момент.',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',

    androidInAppTitle: 'Откройте в Chrome для установки в 1 клик',
    androidInAppDesc:
      'Сейчас сайт открыт внутри Telegram или другого приложения. Скопируйте ссылку и откройте её в Chrome или Samsung Internet.',
    copyForChrome: 'Скопировать ссылку для Chrome',
    chromeCopiedToast: 'Ссылка скопирована — откройте её в Chrome!',
    iosNonSafariTitle: 'Откройте эту страницу в Safari',
    iosNonSafariDesc:
      'Вы открыли сайт не в Safari. Скопируйте ссылку и откройте её в Safari, чтобы добавить иконку BAZARX на экран iPhone.',
    copyForSafari: 'Скопировать ссылку для Safari',
    safariCopiedToast: 'Ссылка скопирована — вставьте её в Safari!',

    androidManualHeading: 'Если кнопка не появилась — 3 простых шага в Chrome',
    androidStep1Title: 'Откройте меню браузера',
    androidStep1Desc: 'Нажмите значок ⋮ в правом верхнем углу Chrome или Samsung Internet.',
    androidStep2Title: 'Выберите «Установить приложение»',
    androidStep2Desc: 'Пункт может называться «Добавить на главный экран».',
    androidStep3Title: 'Подтвердите установку',
    androidStep3Desc: 'Иконка BAZARX появится рядом с остальными приложениями без рамок браузера.',

    iosHeading: 'Как добавить на iPhone / iPad за 10 секунд',
    iosStep1Title: 'Нажмите «Поделиться»',
    iosStep1Desc: 'Внизу экрана Safari нажмите значок квадрата со стрелкой вверх.',
    iosStep2Title: 'На экран «Домой»',
    iosStep2Desc: 'Пролистайте список ниже и нажмите «На экран „Домой“».',
    iosStep3Title: 'Нажмите «Добавить»',
    iosStep3Desc: 'Готово! Открывается на весь экран, без адресной строки и с иконкой BAZARX.',
    iosPushNote: 'На iOS 16.4+ работают фоновые уведомления, офлайн-запуск и мгновенные обновления.',
    copySiteLink: 'Скопировать ссылку',

    benefit1Title: 'Мгновенные обновления',
    benefit1Desc: 'Не нужно переустанавливать или скачивать APK — всё обновляется само.',
    benefit2Title: 'На весь экран',
    benefit2Desc: 'Нет вкладок и адресной строки — ощущается как родное приложение.',
    benefit3Title: 'Быстро и легко',
    benefit3Desc: 'Занимает минимум памяти и быстро открывается даже при слабом интернете.',
    benefit4Title: 'Уведомления',
    benefit4Desc: 'Сообщения чата, проверка магазина и оплаты приходят сразу.',

    faqHeading: 'Частые вопросы',
    faq: [
      {
        q: 'Это точно как обычное приложение?',
        a: 'Да. Иконка появляется на рабочем столе, BAZARX запускается на весь экран без рамок браузера, запоминает ваш язык и тему, поддерживает быстрый чат и уведомления.',
      },
      {
        q: 'Нужно ли обновлять вручную?',
        a: 'Нет. Как только на сайте выходит обновление, ваше приложение на Android и iPhone получает его автоматически при следующем открытии.',
      },
      {
        q: 'Сколько памяти оно занимает?',
        a: 'Практически ноль — в отличие от тяжёлых APK и приложений из магазина, оно не забивает память телефона.',
      },
      {
        q: 'Почему на iPhone установка через Safari?',
        a: 'Так устроен iPhone: Apple разрешает добавлять веб-приложения на экран «Домой» только через Safari. Это безопасно, бесплатно и работает одинаково с Android.',
      },
    ],
    openCatalog: 'Открыть каталог',
    openChat: 'Перейти в чат',
  },

  tg: {
    appShort: 'Барнома',
    appFooter: 'Насб кардани барнома (Android / iPhone)',
    lightTheme: 'Реҷаи равшан',
    darkTheme: 'Реҷаи торик',
    disclaimer:
      'BAZARX — феҳристи иттилоотӣ мебошад. Платформа барои молҳо, нархҳо ва муомилоти фурӯшандагон масъулият надорад, вале сифат, модератсия ва роҳати хизматро нигоҳ медорад.',
    close: 'Пӯшидан',
    share: 'Мубодила',
    copied: 'Нусха шуд',
    copyError: 'Нусха гирифта нашуд — истинодро дастӣ интихоб кунед.',
    shareCopied: 'Истиноди насби BAZARX нусха шуд!',
    backHome: 'Ба саҳифаи асосӣ',

    offlineBanner: 'Интернет нест — нусхаи захирашуда намоиш дода мешавад',
    onlineAgain: 'Пайвастшавӣ барқарор шуд',

    notifAria: 'Огоҳиномаҳо',
    notifEvents: 'Рӯйдодҳо',
    notifTitle: 'Огоҳиномаҳо',
    notifPushActive: 'Push-огоҳиномаҳо фаъоланд',
    notifRealtimeTg: 'Вақти воқеӣ + Telegram',
    notifReadAll: 'Хонда шуд',
    notifTestPush: 'Санҷиши push',
    notifDisable: 'Хомӯш кардан',
    notifDenied: 'Огоҳиномаҳо дар браузер манъ шудаанд',
    notifEnablePush: 'Фаъол кардани push-огоҳиномаҳо',
    notifEmpty: 'Ҳоло рӯйдоди нав нест. Ин ҷо тасдиқи мағоза, пардохтҳо ва паёмҳо меоянд.',

    bannerPushTitle: 'Огоҳиномаҳоро фаъол кунед',
    bannerPushDesc: 'Ҳангоми тасдиқи мағоза, пардохт ва паёмҳои нав фавран хабар медиҳем — ҳатто вақте барнома пӯшида аст.',
    bannerPushBtn: 'Иҷозат додан',
    bannerPushBusy: 'Пайвастшавӣ…',
    bannerInstallTitle: 'Насби BAZARX бо 1 клик',
    bannerInstallDesc: 'Кушоиши зуд аз экрани телефон бе браузер ва бо навсозии худкор.',
    bannerInstallBtn: 'Насб кардан',
    bannerIosTitle: 'BAZARX-ро ба экран илова кунед',
    bannerIosDesc: 'Дар Safari «Мубодила» → «Ба экрани асосӣ»-ро пахш кунед. Мисли барномаи муқаррарӣ кор мекунад.',
    bannerGuideBtn: 'Чӣ тавр насб кунам',

    pageTitle: 'BAZARX ҳамчун барнома',
    pageSubtitle:
      'Бе боргирии файл ва бе App Store ба экрани Android ва iPhone насб мешавад. Ҳама навсозиҳо фавран меоянд.',
    badgeInstant: 'Навсозии худкор',
    badgeInstalled: 'Аллакай насб шудааст',
    badgeNoStore: '0 МБ файл',
    installedTitle: 'BAZARX аллакай дар ин дастгоҳ насб шудааст',
    installedDesc: 'Барномаро аз экрани асосӣ кушоед — он ҳамеша худаш нав мешавад.',
    oneClickBtn: 'Насб бо 1 клик',
    oneClickHint: 'Як бор пахш кунед ва насбро тасдиқ намоед — нишона дар экран пайдо мешавад.',
    installSuccessToast: 'BAZARX ба экрани асосӣ илова шуд!',
    installDismissedToast: 'Шумо метавонед баъдтар низ насб кунед.',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',

    androidInAppTitle: 'Барои насби 1-клик дар Chrome кушоед',
    androidInAppDesc:
      'Ҳоло сайт дар дохили Telegram ё барномаи дигар кушода шудааст. Истинодро нусха гирифта дар Chrome ё Samsung Internet кушоед.',
    copyForChrome: 'Нусхаи истинод барои Chrome',
    chromeCopiedToast: 'Истинод нусха шуд — дар Chrome кушоед!',
    iosNonSafariTitle: 'Ин саҳифаро дар Safari кушоед',
    iosNonSafariDesc:
      'Шумо сайтро берун аз Safari кушодед. Истинодро нусха гирифта дар Safari кушоед, то нишонаи BAZARX-ро ба экрани iPhone илова кунед.',
    copyForSafari: 'Нусхаи истинод барои Safari',
    safariCopiedToast: 'Истинод нусха шуд — дар Safari ворид кунед!',

    androidManualHeading: 'Агар тугма пайдо нашавад — 3 қадами осон дар Chrome',
    androidStep1Title: 'Менюи браузерро кушоед',
    androidStep1Desc: 'Нишонаи ⋮ дар кунҷи рости болои Chrome ё Samsung Internet-ро пахш кунед.',
    androidStep2Title: '«Насб кардани барнома»-ро интихоб кунед',
    androidStep2Desc: 'Ин банд метавонад «Ба экрани асосӣ илова кардан» номида шавад.',
    androidStep3Title: 'Насбро тасдиқ кунед',
    androidStep3Desc: 'Нишонаи BAZARX бе чорчӯбаи браузер дар экран пайдо мешавад.',

    iosHeading: 'Чӣ тавр дар 10 сония ба iPhone / iPad илова кунед',
    iosStep1Title: '«Мубодила»-ро пахш кунед',
    iosStep1Desc: 'Дар поёни Safari нишонаи мураббаъ бо тирчаи болоро пахш кунед.',
    iosStep2Title: '«Ба экрани асосӣ»',
    iosStep2Desc: 'Менюро поён гузаронед ва «Ба экрани асосӣ» (Add to Home Screen)-ро интихоб кунед.',
    iosStep3Title: '«Илова кардан»-ро пахш кунед',
    iosStep3Desc: 'Тайёр! Барнома дар экрани пурра бе сатри суроға кушода мешавад.',
    iosPushNote: 'Дар iOS 16.4+ огоҳиномаҳо, офлайн-кэш ва навсозиҳои фаврӣ кор мекунанд.',
    copySiteLink: 'Нусха гирифтани истинод',

    benefit1Title: 'Навсозии фаврӣ',
    benefit1Desc: 'APK боргирӣ кардан лозим нест — ҳама чиз худаш нав мешавад.',
    benefit2Title: 'Дар экрани пурра',
    benefit2Desc: 'Бе сатри суроға ва ҷадвалҳо — мисли барномаи аслӣ.',
    benefit3Title: 'Тез ва сабук',
    benefit3Desc: 'Хотираи кам мегирад ва ҳатто дар интернети суст тез кор мекунад.',
    benefit4Title: 'Огоҳиномаҳо',
    benefit4Desc: 'Паёмҳои чат, тасдиқи мағоза ва пардохтҳо фавран мерасанд.',

    faqHeading: 'Саволҳои маъмул',
    faq: [
      {
        q: 'Ин мисли барномаи муқаррарӣ кор мекунад?',
        a: 'Бале. Нишона дар экрани телефон меистад, BAZARX дар экрани пурра кушода мешавад, забон ва мавзӯъро дар хотир нигоҳ медорад ва огоҳинома мефиристад.',
      },
      {
        q: 'Оё дастӣ нав кардан лозим аст?',
        a: 'Не. Вақте сайт нав мешавад, барномаи шумо дар Android ва iPhone худкор нав мегардад.',
      },
      {
        q: 'Чанд МБ хотира мегирад?',
        a: 'Қариб ҳеҷ — баръакси APK-ҳои вазнин, хотираи телефонро пур намекунад.',
      },
      {
        q: 'Чаро дар iPhone танҳо тавассути Safari?',
        a: 'Қоидаи Apple чунин аст: илова кардани веб-барнома ба экрани асосӣ танҳо тавассути Safari имконпазир аст. Ин ройгон, бехатар ва мисли Android кор мекунад.',
      },
    ],
    openCatalog: 'Кушодани каталог',
    openChat: 'Гузаштан ба чат',
  },

  'uz-Latn': {
    appShort: 'Ilova',
    appFooter: 'Ilovani o‘rnatish (Android / iPhone)',
    lightTheme: 'Yorug‘ rejim',
    darkTheme: 'Qorong‘i rejim',
    disclaimer:
      'BAZARX — axborot katalogi. Platforma sotuvchilar joylashtirgan tovarlar, narxlar va kelishuvlar uchun javobgar emas, biroq sifat, moderatsiya va qulaylikni saqlashga harakat qiladi.',
    close: 'Yopish',
    share: 'Ulashish',
    copied: 'Nusxalandi',
    copyError: 'Havolani nusxalab bo‘lmadi — qo‘lda belgilang.',
    shareCopied: 'BAZARX o‘rnatish havolasi nusxalandi!',
    backHome: 'Bosh sahifaga',

    offlineBanner: 'Internet yo‘q — saqlangan nusxa ko‘rsatilmoqda',
    onlineAgain: 'Aloqa tiklandi',

    notifAria: 'Bildirishnomalar',
    notifEvents: 'Hodisalar',
    notifTitle: 'Bildirishnomalar',
    notifPushActive: 'Fon push bildirishnomalar faol',
    notifRealtimeTg: 'Real vaqt + Telegram',
    notifReadAll: 'O‘qildi',
    notifTestPush: 'Test push',
    notifDisable: 'O‘chirish',
    notifDenied: 'Bildirishnomalar brauzerda taqiqlangan',
    notifEnablePush: 'Fon push bildirishnomalarni yoqish',
    notifEmpty: 'Hozircha yangi hodisa yo‘q. Do‘kon tasdig‘i, to‘lovlar va xabarlar shu yerda ko‘rinadi.',

    bannerPushTitle: 'Bildirishnomalarni yoqing',
    bannerPushDesc: 'Do‘kon tasdig‘i, to‘lov va yangi xabarlar haqida ilova yopiq bo‘lsa ham darhol xabar beramiz.',
    bannerPushBtn: 'Ruxsat berish',
    bannerPushBusy: 'Ulanmoqda…',
    bannerInstallTitle: 'BAZARX’ni 1 klikda o‘rnating',
    bannerInstallDesc: 'Brauzersiz tezkor ishga tushirish va avtomatik yangilanishlar.',
    bannerInstallBtn: 'O‘rnatish',
    bannerIosTitle: 'BAZARX’ni ekranga qo‘shing',
    bannerIosDesc: 'Safari’da «Ulashish» → «Bosh ekranga qo‘shish». Oddiy ilova kabi ishlaydi.',
    bannerGuideBtn: 'Qanday o‘rnatish',

    pageTitle: 'BAZARX ilova sifatida',
    pageSubtitle:
      'Fayl yuklamasdan va App Store’siz Android hamda iPhone ekraniga o‘rnatiladi. Barcha yangilanishlar darhol paydo bo‘ladi.',
    badgeInstant: 'Avto-yangilanish',
    badgeInstalled: 'O‘rnatilgan',
    badgeNoStore: '0 MB fayl',
    installedTitle: 'BAZARX bu qurilmada allaqachon o‘rnatilgan',
    installedDesc: 'Ilovani bosh ekrandan ochishingiz mumkin — u doim o‘zi yangilanadi.',
    oneClickBtn: '1 klikda o‘rnatish',
    oneClickHint: 'Bir marta bosing va tasdiqlang — belgi bosh ekranda paydo bo‘ladi.',
    installSuccessToast: 'BAZARX bosh ekranga qo‘shildi!',
    installDismissedToast: 'Istalgan vaqtda qayta o‘rnatishingiz mumkin.',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',

    androidInAppTitle: '1 klikda o‘rnatish uchun Chrome’da oching',
    androidInAppDesc:
      'Hozir sayt Telegram yoki boshqa ilova ichida ochilgan. Havolani nusxalab Chrome yoki Samsung Internet’da oching.',
    copyForChrome: 'Chrome uchun havolani nusxalash',
    chromeCopiedToast: 'Havola nusxalandi — uni Chrome’da oching!',
    iosNonSafariTitle: 'Ushbu sahifani Safari’da oching',
    iosNonSafariDesc:
      'Sayt Safari’dan tashqarida ochilgan. BAZARX belgisini iPhone ekraniga qo‘shish uchun havolani nusxalab Safari’da oching.',
    copyForSafari: 'Safari uchun havolani nusxalash',
    safariCopiedToast: 'Havola nusxalandi — Safari’ga kiriting!',

    androidManualHeading: 'Tugma chiqmasa — Chrome’da 3 oson qadam',
    androidStep1Title: 'Brauzer menyusini oching',
    androidStep1Desc: 'Chrome yoki Samsung Internet yuqori o‘ng burchagidagi ⋮ tugmasini bosing.',
    androidStep2Title: '«Ilovani o‘rnatish»ni tanlang',
    androidStep2Desc: 'Bu band «Bosh ekranga qo‘shish» deb ham atalishi mumkin.',
    androidStep3Title: 'O‘rnatishni tasdiqlang',
    androidStep3Desc: 'BAZARX belgisi brauzer ramkasisiz ekraningizda paydo bo‘ladi.',

    iosHeading: 'iPhone / iPad’ga 10 soniyada qo‘shish',
    iosStep1Title: '«Ulashish» tugmasini bosing',
    iosStep1Desc: 'Safari pastki panelidagi yuqoriga strelkali kvadrat belgisini bosing.',
    iosStep2Title: '«Bosh ekranga qo‘shish»',
    iosStep2Desc: 'Menyudan pastga surib «Add to Home Screen» bandini tanlang.',
    iosStep3Title: '«Qo‘shish»ni bosing',
    iosStep3Desc: 'Tayyor! Manzil satrisiz to‘liq ekranda ochiladi.',
    iosPushNote: 'iOS 16.4+ da fon bildirishnomalar, oflayn kesh va tezkor yangilanishlar ishlaydi.',
    copySiteLink: 'Havolani nusxalash',

    benefit1Title: 'Tezkor yangilanish',
    benefit1Desc: 'APK yuklab olish shart emas — hammasi o‘zi yangilanadi.',
    benefit2Title: 'To‘liq ekran',
    benefit2Desc: 'Manzil satri va yorliqlarsiz — haqiqiy ilova kabi.',
    benefit3Title: 'Tez va yengil',
    benefit3Desc: 'Kam joy oladi va sekin internetda ham tez ochiladi.',
    benefit4Title: 'Bildirishnomalar',
    benefit4Desc: 'Chat xabarlari, do‘kon tasdig‘i va to‘lovlar darhol keladi.',

    faqHeading: 'Ko‘p beriladigan savollar',
    faq: [
      {
        q: 'Oddiy ilova bilan farqi bormi?',
        a: 'Yo‘q. Belgi ekranda turadi, BAZARX to‘liq ekranda ochiladi, til va mavzuni eslab qoladi hamda bildirishnomalar yuboradi.',
      },
      {
        q: 'Qo‘lda yangilash kerakmi?',
        a: 'Yo‘q. Sayt yangilanishi bilan Android va iPhone’dagi ilova ham avtomatik yangilanadi.',
      },
      {
        q: 'Qancha xotira oladi?',
        a: 'Deyarli nol — og‘ir APK va do‘kon ilovalaridan farqli ravishda telefon xotirasini band qilmaydi.',
      },
      {
        q: 'Nega iPhone’da Safari orqali o‘rnatiladi?',
        a: 'Apple talabi shunday: veb-ilovani bosh ekranga faqat Safari orqali qo‘shish mumkin. Bu xavfsiz, bepul va Android bilan bir xil ishlaydi.',
      },
    ],
    openCatalog: 'Katalogni ochish',
    openChat: 'Chatga o‘tish',
  },

  'uz-Cyrl': {
    appShort: 'Илова',
    appFooter: 'Иловани ўрнатиш (Android / iPhone)',
    lightTheme: 'Ёруғ режим',
    darkTheme: 'Қоронғи режим',
    disclaimer:
      'BAZARX — ахборот каталоги. Платформа сотувчилар жойлаштирган товарлар, нархлар ва келишувлар учун жавобгар эмас, бироқ сифат, модерация ва қулайликни сақлашга ҳаракат қилади.',
    close: 'Ёпиш',
    share: 'Улашиш',
    copied: 'Нусхаланди',
    copyError: 'Ҳаволани нусхалаб бўлмади — қўлда белгиланг.',
    shareCopied: 'BAZARX ўрнатиш ҳаволаси нусхаланди!',
    backHome: 'Бош саҳифага',

    offlineBanner: 'Интернет йўқ — сақланган нусха кўрсатилмоқда',
    onlineAgain: 'Алоқа тикланди',

    notifAria: 'Билдиришномалар',
    notifEvents: 'Ҳодисалар',
    notifTitle: 'Билдиришномалар',
    notifPushActive: 'Фон push билдиришномалар фаол',
    notifRealtimeTg: 'Реал вақт + Telegram',
    notifReadAll: 'Ўқилди',
    notifTestPush: 'Тест push',
    notifDisable: 'Ўчириш',
    notifDenied: 'Билдиришномалар браузерда тақиқланган',
    notifEnablePush: 'Фон push билдиришномаларни ёқиш',
    notifEmpty: 'Ҳозирча янги ҳодиса йўқ. Дўкон тасдиғи, тўловлар ва хабарлар шу ерда кўринади.',

    bannerPushTitle: 'Билдиришномаларни ёқинг',
    bannerPushDesc: 'Дўкон тасдиғи, тўлов ва янги хабарлар ҳақида илова ёпиқ бўлса ҳам дарҳол хабар берамиз.',
    bannerPushBtn: 'Рухсат бериш',
    bannerPushBusy: 'Уланмоқда…',
    bannerInstallTitle: 'BAZARX’ни 1 кликда ўрнатинг',
    bannerInstallDesc: 'Браузерсиз тезкор ишга тушириш ва автоматик янгиланишлар.',
    bannerInstallBtn: 'Ўрнатиш',
    bannerIosTitle: 'BAZARX’ни экранга қўшинг',
    bannerIosDesc: 'Safari’да «Улашиш» → «Бош экранга қўшиш». Оддий илова каби ишлайди.',
    bannerGuideBtn: 'Қандай ўрнатиш',

    pageTitle: 'BAZARX илова сифатида',
    pageSubtitle:
      'Файл юкламасдан ва App Store’сиз Android ҳамда iPhone экранига ўрнатилади. Барча янгиланишлар дарҳол пайдо бўлади.',
    badgeInstant: 'Авто-янгиланиш',
    badgeInstalled: 'Ўрнатилган',
    badgeNoStore: '0 МБ файл',
    installedTitle: 'BAZARX бу қурилмада аллақачон ўрнатилган',
    installedDesc: 'Иловани бош экрандан очишингиз мумкин — у доим ўзи янгиланади.',
    oneClickBtn: '1 кликда ўрнатиш',
    oneClickHint: 'Бир марта босинг ва тасдиқланг — белги бош экранда пайдо бўлади.',
    installSuccessToast: 'BAZARX бош экранга қўшилди!',
    installDismissedToast: 'Исталган вақтда қайта ўрнатишингиз мумкин.',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',

    androidInAppTitle: '1 кликда ўрнатиш учун Chrome’да очинг',
    androidInAppDesc:
      'Ҳозир сайт Telegram ёки бошқа илова ичида очилган. Ҳаволани нусхалаб Chrome ёки Samsung Internet’да очинг.',
    copyForChrome: 'Chrome учун ҳаволани нусхалаш',
    chromeCopiedToast: 'Ҳавола нусхаланди — уни Chrome’да очинг!',
    iosNonSafariTitle: 'Ушбу саҳифани Safari’да очинг',
    iosNonSafariDesc:
      'Сайт Safari’дан ташқарида очилган. BAZARX белгисини iPhone экранига қўшиш учун ҳаволани нусхалаб Safari’да очинг.',
    copyForSafari: 'Safari учун ҳаволани нусхалаш',
    safariCopiedToast: 'Ҳавола нусхаланди — Safari’га киритинг!',

    androidManualHeading: 'Тугма чиқмаса — Chrome’да 3 осон қадам',
    androidStep1Title: 'Браузер менюсини очинг',
    androidStep1Desc: 'Chrome ёки Samsung Internet юқори ўнг бурчагидаги ⋮ тугмасини босинг.',
    androidStep2Title: '«Иловани ўрнатиш»ни танланг',
    androidStep2Desc: 'Бу банд «Бош экранга қўшиш» деб ҳам аталиши мумкин.',
    androidStep3Title: 'Ўрнатишни тасдиқланг',
    androidStep3Desc: 'BAZARX белгиси браузер рамкасисиз экранингизда пайдо бўлади.',

    iosHeading: 'iPhone / iPad’га 10 сонияда қўшиш',
    iosStep1Title: '«Улашиш» тугмасини босинг',
    iosStep1Desc: 'Safari пастки панелидаги юқорига стрелкали квадрат белгисини босинг.',
    iosStep2Title: '«Бош экранга қўшиш»',
    iosStep2Desc: 'Менюдан пастга суриб «Add to Home Screen» бандини танланг.',
    iosStep3Title: '«Қўшиш»ни босинг',
    iosStep3Desc: 'Тайёр! Манзил сатрисиз тўлиқ экранда очилади.',
    iosPushNote: 'iOS 16.4+ да фон билдиришномалар, офлайн кэш ва тезкор янгиланишлар ишлайди.',
    copySiteLink: 'Ҳаволани нусхалаш',

    benefit1Title: 'Тезкор янгиланиш',
    benefit1Desc: 'APK юклаб олиш шарт эмас — ҳаммаси ўзи янгиланади.',
    benefit2Title: 'Тўлиқ экран',
    benefit2Desc: 'Манзил сатри ва ёрлиқларсиз — ҳақиқий илова каби.',
    benefit3Title: 'Тез ва енгил',
    benefit3Desc: 'Кам жой олади ва секин интернетда ҳам тез очилади.',
    benefit4Title: 'Билдиришномалар',
    benefit4Desc: 'Чат хабарлари, дўкон тасдиғи ва тўловлар дарҳол келади.',

    faqHeading: 'Кўп бериладиган саволлар',
    faq: [
      {
        q: 'Оддий илова билан фарқи борми?',
        a: 'Йўқ. Белги экранда туради, BAZARX тўлиқ экранда очилади, тил ва мавзуни эслаб қолади ҳамда билдиришномалар юборади.',
      },
      {
        q: 'Қўлда янгилаш керакми?',
        a: 'Йўқ. Сайт янгиланиши билан Android ва iPhone’даги илова ҳам автоматик янгиланади.',
      },
      {
        q: 'Қанча хотира олади?',
        a: 'Деярли нол — оғир APK ва дўкон иловаларидан фарқли равишда телефон хотирасини банд қилмайди.',
      },
      {
        q: 'Нега iPhone’да Safari орқали ўрнатилади?',
        a: 'Apple талаби шундай: веб-иловани бош экранга фақат Safari орқали қўшиш мумкин. Бу хавфсиз, бепул ва Android билан бир хил ишлайди.',
      },
    ],
    openCatalog: 'Каталогни очиш',
    openChat: 'Чатга ўтиш',
  },

  en: {
    appShort: 'App',
    appFooter: 'Install App (Android / iPhone)',
    lightTheme: 'Light mode',
    darkTheme: 'Dark mode',
    disclaimer:
      'BAZARX is an informational catalog. The platform is not responsible for products, prices, or deals posted by sellers, while striving to maintain quality, moderation, and convenience.',
    close: 'Close',
    share: 'Share',
    copied: 'Copied',
    copyError: 'Could not copy link — please select and copy it manually.',
    shareCopied: 'BAZARX install link copied!',
    backHome: 'Back home',

    offlineBanner: 'You are offline — showing saved version',
    onlineAgain: 'Back online',

    notifAria: 'Notifications',
    notifEvents: 'Alerts',
    notifTitle: 'Notifications',
    notifPushActive: 'Background push active',
    notifRealtimeTg: 'Real-time + Telegram',
    notifReadAll: 'Mark read',
    notifTestPush: 'Test push',
    notifDisable: 'Disable',
    notifDenied: 'Notifications blocked in browser',
    notifEnablePush: 'Enable background push alerts',
    notifEmpty: 'No events yet. Store approvals, payments, and messages will appear here.',

    bannerPushTitle: 'Enable notifications',
    bannerPushDesc: 'Get instant alerts for store verification, payments, and new messages — even when closed.',
    bannerPushBtn: 'Allow',
    bannerPushBusy: 'Enabling…',
    bannerInstallTitle: 'Install BAZARX in 1 tap',
    bannerInstallDesc: 'Launch straight from your home screen with instant automatic updates.',
    bannerInstallBtn: 'Install',
    bannerIosTitle: 'Add BAZARX to Home Screen',
    bannerIosDesc: 'In Safari tap Share → Add to Home Screen. Runs full-screen like a native app.',
    bannerGuideBtn: 'How to install',

    pageTitle: 'BAZARX as an app',
    pageSubtitle:
      'Install straight to your Android or iPhone home screen with zero downloads and no App Store. Updates apply automatically.',
    badgeInstant: 'Auto-updates',
    badgeInstalled: 'Installed',
    badgeNoStore: '0 MB download',
    installedTitle: 'BAZARX is already installed on this device',
    installedDesc: 'Open it from your home screen anytime — it always stays up to date automatically.',
    oneClickBtn: 'Install in 1 tap',
    oneClickHint: 'Tap once and confirm — the BAZARX icon will appear on your home screen.',
    installSuccessToast: 'BAZARX added to your home screen!',
    installDismissedToast: 'You can install it anytime later.',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',

    androidInAppTitle: 'Open in Chrome for 1-tap install',
    androidInAppDesc:
      'You are viewing this inside Telegram or an in-app browser. Copy the link and open it in Chrome or Samsung Internet.',
    copyForChrome: 'Copy link for Chrome',
    chromeCopiedToast: 'Link copied — open it in Chrome!',
    iosNonSafariTitle: 'Open this page in Safari',
    iosNonSafariDesc:
      'You are not using Safari. Copy the link and open it in Safari to add the BAZARX icon to your iPhone home screen.',
    copyForSafari: 'Copy link for Safari',
    safariCopiedToast: 'Link copied — paste it into Safari!',

    androidManualHeading: 'No button? 3 quick steps in Chrome',
    androidStep1Title: 'Open the browser menu',
    androidStep1Desc: 'Tap ⋮ in the top-right corner of Chrome or Samsung Internet.',
    androidStep2Title: 'Tap "Install app"',
    androidStep2Desc: 'It may also appear as "Add to Home screen".',
    androidStep3Title: 'Confirm install',
    androidStep3Desc: 'The BAZARX icon appears on your screen with full-screen launch.',

    iosHeading: 'Add to iPhone / iPad in 10 seconds',
    iosStep1Title: 'Tap Share',
    iosStep1Desc: 'In Safari’s bottom bar tap the square icon with an upward arrow.',
    iosStep2Title: 'Add to Home Screen',
    iosStep2Desc: 'Scroll down in the sheet and tap "Add to Home Screen".',
    iosStep3Title: 'Tap Add',
    iosStep3Desc: 'Done! Opens full-screen without browser bars using the BAZARX icon.',
    iosPushNote: 'iOS 16.4+ supports background push alerts, offline launch, and instant updates.',
    copySiteLink: 'Copy link',

    benefit1Title: 'Instant updates',
    benefit1Desc: 'No APK downloads or reinstalling — updates arrive automatically.',
    benefit2Title: 'Full-screen mode',
    benefit2Desc: 'No tabs or address bar — feels like a native mobile app.',
    benefit3Title: 'Fast & lightweight',
    benefit3Desc: 'Uses almost no storage and opens fast even on slow mobile networks.',
    benefit4Title: 'Live notifications',
    benefit4Desc: 'Chat messages, store verification, and payment alerts arrive instantly.',

    faqHeading: 'FAQ',
    faq: [
      {
        q: 'Does it work like a regular app?',
        a: 'Yes. The icon sits on your home screen, BAZARX launches full-screen without browser bars, remembers your language and theme, and sends alerts.',
      },
      {
        q: 'Do I ever need to update manually?',
        a: 'No. Every site update automatically appears on both Android and iPhone the next time you open the app.',
      },
      {
        q: 'How much storage does it use?',
        a: 'Almost none — unlike large APKs or store apps, it will not fill up your phone.',
      },
      {
        q: 'Why does iPhone use Safari?',
        a: 'Apple requires Home Screen web apps to be added through Safari. It is safe, free, and provides the exact same experience as Android.',
      },
    ],
    openCatalog: 'Browse catalog',
    openChat: 'Open chat',
  },
};

export function getPwaCopy(locale: Locale): PwaCopy {
  return PWA_COPY[locale] || PWA_COPY.ru;
}
