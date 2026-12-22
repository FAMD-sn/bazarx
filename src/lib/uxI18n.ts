import type { Locale } from './types';

export type UxKey =
  | 'heroEyebrow'
  | 'heroHeadline'
  | 'heroSubline'
  | 'heroMetaLine'
  | 'heroBrowseBtn'
  | 'heroSellBtn'
  | 'roleBuyerLabel'
  | 'roleBuyerTitle'
  | 'roleBuyerDesc'
  | 'roleBuyerCta'
  | 'roleSellerLabel'
  | 'roleSellerTitle'
  | 'roleSellerDesc'
  | 'roleSellerCta'
  | 'howTitle'
  | 'howSub'
  | 'howBuyerTab'
  | 'howSellerTab'
  | 'howBuyer1Title'
  | 'howBuyer1Desc'
  | 'howBuyer2Title'
  | 'howBuyer2Desc'
  | 'howBuyer3Title'
  | 'howBuyer3Desc'
  | 'howSeller1Title'
  | 'howSeller1Desc'
  | 'howSeller2Title'
  | 'howSeller2Desc'
  | 'howSeller3Title'
  | 'howSeller3Desc'
  | 'faqTitle'
  | 'faq1Q'
  | 'faq1A'
  | 'faq2Q'
  | 'faq2A'
  | 'faq3Q'
  | 'faq3A'
  | 'faq4Q'
  | 'faq4A'
  | 'channelsHeading'
  | 'channelsNote'
  | 'chChat'
  | 'chCall'
  | 'chTelegram'
  | 'chWhatsApp'
  | 'chInstagram'
  | 'chTikTok'
  | 'chWebsite'
  | 'chCopyPhone'
  | 'chPhoneCopied'
  | 'chNoChannels'
  | 'sellerTabContacts'
  | 'sellerContactsTitle'
  | 'sellerContactsDesc'
  | 'sellerAutoFillHint'
  | 'sellerAutoTag'
  | 'sellerOptionalTag'
  | 'sellerPhoneLabel'
  | 'sellerTelegramLabel'
  | 'sellerWhatsappLabel'
  | 'sellerInstagramLabel'
  | 'sellerTiktokLabel'
  | 'sellerWebsiteLabel'
  | 'sellerAddressLabel'
  | 'sellerHoursLabel'
  | 'sellerSaveContacts'
  | 'sellerContactsSaved'
  | 'sellerPreviewTitle'
  | 'autoModNote'
  | 'autoModApprovedToast'
  | 'autoModRejectedToast'
  | 'statusApproved'
  | 'statusRejected'
  | 'statusPending'
  | 'statusDraft'
  | 'quickStartTitle'
  | 'qsStep1Title'
  | 'qsStep1Desc'
  | 'qsStep2Title'
  | 'qsStep2Desc'
  | 'qsStep3Title'
  | 'qsStep3Desc'
  | 'qsDone'
  | 'qsGo'
  | 'allDeptsTitle'
  | 'subcatsCount';

const UX_DICT: Record<Locale, Record<UxKey, string>> = {
  ru: {
    heroEyebrow: 'Таджикистан · Узбекистан · 0% комиссии',
    heroHeadline: 'Прямой каталог товаров и проверенных магазинов',
    heroSubline:
      'Покупатели находят товары и связываются с продавцом напрямую — в чате, Telegram, WhatsApp, Instagram, TikTok или по телефону.',
    heroMetaLine: '0% комиссии · UZS и TJS · 5 языков · Публикация сразу',
    heroBrowseBtn: 'Открыть каталог',
    heroSellBtn: 'Разместить магазин',
    roleBuyerLabel: 'Покупателю',
    roleBuyerTitle: 'Находите товары и пишите напрямую',
    roleBuyerDesc: 'Без регистрации и наценок — сравнивайте цены в TJS и UZS и уточняйте наличие сразу у магазина.',
    roleBuyerCta: 'Смотреть товары',
    roleSellerLabel: 'Продавцу',
    roleSellerTitle: 'Откройте витрину за 2 минуты',
    roleSellerDesc: 'Автопроверка публикует товары сразу. Телефон и Telegram подключаются автоматически, соцсети — по желанию.',
    roleSellerCta: 'Начать продавать',
    howTitle: 'Как устроен BAZARX',
    howSub: 'Без корзины с онлайн-оплатой и скрытых комиссий: мы соединяем покупателя и магазин напрямую.',
    howBuyerTab: 'Если вы покупаете',
    howSellerTab: 'Если вы продаёте',
    howBuyer1Title: 'Найдите товар',
    howBuyer1Desc: 'Поиск по категориям, стране (TJ / UZ), валюте и наличию.',
    howBuyer2Title: 'Выберите канал связи',
    howBuyer2Desc: 'Чат на сайте, звонок, Telegram, WhatsApp, Instagram или TikTok продавца.',
    howBuyer3Title: 'Договоритесь напрямую',
    howBuyer3Desc: 'Уточните наличие, способ оплаты и доставку без наценки площадки.',
    howSeller1Title: 'Подтвердите Telegram',
    howSeller1Desc: 'Номер телефона и ссылка на Telegram автоматически добавятся в магазин.',
    howSeller2Title: 'Укажите контакты и соцсети',
    howSeller2Desc: 'По желанию добавьте WhatsApp, Instagram, TikTok, сайт и график работы.',
    howSeller3Title: 'Добавьте товары',
    howSeller3Desc: 'Система автоматически проверяет объявление и сразу открывает его в каталоге.',
    faqTitle: 'Частые вопросы',
    faq1Q: 'Можно ли оплатить картой прямо на сайте?',
    faq1A: 'Нет. BAZARX — прямой каталог: вы договариваетесь об оплате и доставке напрямую с магазином, поэтому нет комиссий площадки.',
    faq2Q: 'Сколько стоит размещение товаров?',
    faq2A: 'Первые 7 дней бесплатны на тарифе STARTER. Комиссия с продаж — 0%.',
    faq3Q: 'Нужно ли ждать ручную проверку товара?',
    faq3A: 'Нет. Товары проходят автоматическую системную проверку и сразу публикуются, если не нарушают правила площадки.',
    faq4Q: 'Как покупатель свяжется со мной?',
    faq4A: 'В карточке товара и магазина видны встроенный чат, телефон и Telegram (подтягиваются автоматически), плюс любые соцсети, которые вы укажете.',
    channelsHeading: 'Связаться с продавцом',
    channelsNote: 'Оплата и доставка напрямую с магазином · 0% комиссии',
    chChat: 'Чат',
    chCall: 'Позвонить',
    chTelegram: 'Telegram',
    chWhatsApp: 'WhatsApp',
    chInstagram: 'Instagram',
    chTikTok: 'TikTok',
    chWebsite: 'Сайт',
    chCopyPhone: 'Копировать номер',
    chPhoneCopied: 'Номер скопирован',
    chNoChannels: 'Используйте встроенный чат BAZARX для связи с магазином.',
    sellerTabContacts: 'Контакты',
    sellerContactsTitle: 'Каналы связи и соцсети магазина',
    sellerContactsDesc:
      'Покупатели видят эти кнопки на странице каждого вашего товара и в профиле магазина. Телефон и Telegram подтягиваются автоматически после подтверждения.',
    sellerAutoFillHint: 'Подтягивается автоматически из подтверждённого Telegram',
    sellerAutoTag: 'авто',
    sellerOptionalTag: 'по желанию',
    sellerPhoneLabel: 'Телефон',
    sellerTelegramLabel: 'Telegram (@username или ссылка)',
    sellerWhatsappLabel: 'WhatsApp (номер или ссылка wa.me)',
    sellerInstagramLabel: 'Instagram (@username или ссылка)',
    sellerTiktokLabel: 'TikTok (@username или ссылка)',
    sellerWebsiteLabel: 'Сайт магазина',
    sellerAddressLabel: 'Адрес / точка выдачи',
    sellerHoursLabel: 'Режим работы',
    sellerSaveContacts: 'Сохранить контакты',
    sellerContactsSaved: 'Контакты магазина обновлены',
    sellerPreviewTitle: 'Так покупатель увидит ваши кнопки связи',
    autoModNote: 'Автоматическая проверка: корректные товары публикуются в каталоге сразу после сохранения.',
    autoModApprovedToast: 'Товар проверен системой и сразу опубликован в каталоге!',
    autoModRejectedToast: 'Товар отклонён автопроверкой: ',
    statusApproved: 'Опубликован',
    statusRejected: 'Отклонён проверкой',
    statusPending: 'На проверке',
    statusDraft: 'Черновик',
    quickStartTitle: 'Быстрый старт магазина',
    qsStep1Title: 'Подтвердите Telegram',
    qsStep1Desc: 'Телефон и Telegram заполнятся автоматически',
    qsStep2Title: 'Проверьте контакты и соцсети',
    qsStep2Desc: 'Добавьте WhatsApp, Instagram или TikTok по желанию',
    qsStep3Title: 'Опубликуйте первый товар',
    qsStep3Desc: 'Автопроверка и мгновенная публикация',
    qsDone: 'Готово',
    qsGo: 'Перейти',
    allDeptsTitle: 'Категории каталога',
    subcatsCount: 'подкатегорий',
  },
  tg: {
    heroEyebrow: 'Тоҷикистон · Ӯзбекистон · 0% комиссия',
    heroHeadline: 'Каталоги мустақими молҳо ва мағозаҳои тасдиқшуда',
    heroSubline:
      'Харидорон молро ёфта, мустақиман бо фурӯшанда тамос мегиранд — дар чат, Telegram, WhatsApp, Instagram, TikTok ё бо телефон.',
    heroMetaLine: '0% комиссия · TJS ва UZS · 5 забон · Нашри фаврӣ',
    heroBrowseBtn: 'Кушодани каталог',
    heroSellBtn: 'Кушодани мағоза',
    roleBuyerLabel: 'Барои харидор',
    roleBuyerTitle: 'Молро ёбед ва мустақим нависед',
    roleBuyerDesc: 'Бе сабти ном ва иловапулӣ — нархҳоро дар TJS ва UZS муқоиса кунед ва мустақим аз мағоза пурсед.',
    roleBuyerCta: 'Дидани молҳо',
    roleSellerLabel: 'Барои фурӯшанда',
    roleSellerTitle: 'Мағозаро дар 2 дақиқа кушоед',
    roleSellerDesc: 'Санҷиши худкор молҳоро фавран нашр мекунад. Телефон ва Telegram худкор пайваст мешаванд.',
    roleSellerCta: 'Оғози фурӯш',
    howTitle: 'BAZARX чӣ гуна кор мекунад',
    howSub: 'Бе пардохти онлайн ва комиссияҳои пинҳонӣ: харидор ва мағоза мустақиман пайваст мешаванд.',
    howBuyerTab: 'Агар харидор бошед',
    howSellerTab: 'Агар фурӯшанда бошед',
    howBuyer1Title: 'Молро ёбед',
    howBuyer1Desc: 'Ҷустуҷӯ аз рӯи категория, кишвар (TJ / UZ), асъор ва мавҷудият.',
    howBuyer2Title: 'Роҳи тамосро интихоб кунед',
    howBuyer2Desc: 'Чати сайт, занг, Telegram, WhatsApp, Instagram ё TikTok-и фурӯшанда.',
    howBuyer3Title: 'Мустақим созиш кунед',
    howBuyer3Desc: 'Мавҷудият, пардохт ва интиқолро бе комиссияи платформа мувофиқа кунед.',
    howSeller1Title: 'Telegram-ро тасдиқ кунед',
    howSeller1Desc: 'Рақами телефон ва истиноди Telegram худкор ба мағоза илова мешаванд.',
    howSeller2Title: 'Тамосҳо ва шабакаҳои иҷтимоиро ворид кунед',
    howSeller2Desc: 'Бо хоҳиши худ WhatsApp, Instagram, TikTok, сомона ва реҷаи корро илова кунед.',
    howSeller3Title: 'Молҳоро илова кунед',
    howSeller3Desc: 'Система эълонро худкор месанҷад ва фавран дар каталог нишон медиҳад.',
    faqTitle: 'Саволҳои маъмул',
    faq1Q: 'Оё дар сайт бо корт пардохт кардан мумкин аст?',
    faq1A: 'Не. BAZARX каталоги мустақим аст: пардохт ва интиқол мустақиман бо мағоза мувофиқа мешавад.',
    faq2Q: 'Ҷойгир кардани молҳо чанд пул аст?',
    faq2A: '7 рӯзи аввал дар тарифи STARTER ройгон аст. Комиссия аз фурӯш — 0%.',
    faq3Q: 'Оё санҷиши дастии молро интизор шудан лозим аст?',
    faq3A: 'Не. Молҳо аз санҷиши худкор мегузаранд ва фавран нашр мешаванд.',
    faq4Q: 'Харидор бо ман чӣ гуна тамос мегирад?',
    faq4A: 'Дар саҳифаи мол ва мағоза чат, телефон, Telegram (худкор) ва ҳамаи шабакаҳои иловакардаатон намоён мешаванд.',
    channelsHeading: 'Тамос бо фурӯшанда',
    channelsNote: 'Пардохт ва интиқол мустақиман бо мағоза · 0% комиссия',
    chChat: 'Чат',
    chCall: 'Занг задан',
    chTelegram: 'Telegram',
    chWhatsApp: 'WhatsApp',
    chInstagram: 'Instagram',
    chTikTok: 'TikTok',
    chWebsite: 'Сомона',
    chCopyPhone: 'Нусхаи рақам',
    chPhoneCopied: 'Рақам нусха шуд',
    chNoChannels: 'Барои тамос бо мағоза аз чати дохилии BAZARX истифода баред.',
    sellerTabContacts: 'Тамосҳо',
    sellerContactsTitle: 'Роҳҳои тамос ва шабакаҳои иҷтимоии мағоза',
    sellerContactsDesc:
      'Харидорон ин тугмаҳоро дар ҳар як моли шумо ва дар саҳифаи мағоза мебинанд. Телефон ва Telegram баъд аз тасдиқ худкор ворид мешаванд.',
    sellerAutoFillHint: 'Худкор аз Telegram-и тасдиқшуда ворид мешавад',
    sellerAutoTag: 'худкор',
    sellerOptionalTag: 'бо хоҳиш',
    sellerPhoneLabel: 'Телефон',
    sellerTelegramLabel: 'Telegram (@username ё истинод)',
    sellerWhatsappLabel: 'WhatsApp (рақам ё истинод wa.me)',
    sellerInstagramLabel: 'Instagram (@username ё истинод)',
    sellerTiktokLabel: 'TikTok (@username ё истинод)',
    sellerWebsiteLabel: 'Сомонаи мағоза',
    sellerAddressLabel: 'Суроға / нуқтаи қабул',
    sellerHoursLabel: 'Реҷаи кор',
    sellerSaveContacts: 'Захираи тамосҳо',
    sellerContactsSaved: 'Тамосҳои мағоза нав карда шуданд',
    sellerPreviewTitle: 'Харидор тугмаҳои тамоси шуморо чунин мебинад',
    autoModNote: 'Санҷиши худкор: молҳои дуруст фавран пас аз захира дар каталог нашр мешаванд.',
    autoModApprovedToast: 'Мол аз санҷиш гузашт ва фавран дар каталог нашр шуд!',
    autoModRejectedToast: 'Мол аз ҷониби санҷиши худкор рад шуд: ',
    statusApproved: 'Нашр шудааст',
    statusRejected: 'Рад шудааст',
    statusPending: 'Дар санҷиш',
    statusDraft: 'Лоиҳа',
    quickStartTitle: 'Оғози зуди мағоза',
    qsStep1Title: 'Telegram-ро тасдиқ кунед',
    qsStep1Desc: 'Телефон ва Telegram худкор пур мешаванд',
    qsStep2Title: 'Тамосҳо ва шабакаҳоро санҷед',
    qsStep2Desc: 'WhatsApp, Instagram ё TikTok-ро бо хоҳиш илова кунед',
    qsStep3Title: 'Моли аввалинро нашр кунед',
    qsStep3Desc: 'Санҷиши худкор ва нашри фаврӣ',
    qsDone: 'Тайёр',
    qsGo: 'Кушодан',
    allDeptsTitle: 'Категорияҳои каталог',
    subcatsCount: 'зеркатегория',
  },
  'uz-Latn': {
    heroEyebrow: 'Tojikiston · O‘zbekiston · 0% komissiya',
    heroHeadline: 'Tasdiqlangan do‘konlar va mahsulotlar katalogi',
    heroSubline:
      'Xaridorlar mahsulotni topib, sotuvchi bilan bevosita bog‘lanadi — chat, Telegram, WhatsApp, Instagram, TikTok yoki telefon orqali.',
    heroMetaLine: '0% komissiya · UZS va TJS · 5 til · Darhol joylash',
    heroBrowseBtn: 'Katalogni ochish',
    heroSellBtn: 'Do‘kon ochish',
    roleBuyerLabel: 'Xaridorga',
    roleBuyerTitle: 'Mahsulot toping va bevosita yozing',
    roleBuyerDesc: 'Ro‘yxatdan o‘tish va ustamasiz — UZS va TJS narxlarni solishtiring va mavjudligini darhol aniqlang.',
    roleBuyerCta: 'Mahsulotlarni ko‘rish',
    roleSellerLabel: 'Sotuvchiga',
    roleSellerTitle: '2 daqiqada do‘kon oching',
    roleSellerDesc: 'Avtomatik tekshiruv mahsulotlarni darhol chiqaradi. Telefon va Telegram avtomatik ulanadi.',
    roleSellerCta: 'Sotishni boshlash',
    howTitle: 'BAZARX qanday ishlaydi',
    howSub: 'Onlayn to‘lov savati va yashirin komissiyalarsiz: xaridor va do‘kon to‘g‘ridan-to‘g‘ri bog‘lanadi.',
    howBuyerTab: 'Xarid qilmoqchi bo‘lsangiz',
    howSellerTab: 'Sotmoqchi bo‘lsangiz',
    howBuyer1Title: 'Mahsulotni toping',
    howBuyer1Desc: 'Kategoriya, mamlakat (TJ / UZ), valyuta va mavjudlik bo‘yicha qidiruv.',
    howBuyer2Title: 'Aloqa kanalini tanlang',
    howBuyer2Desc: 'Sayt chati, qo‘ng‘iroq, Telegram, WhatsApp, Instagram yoki TikTok.',
    howBuyer3Title: 'To‘g‘ridan-to‘g‘ri kelishing',
    howBuyer3Desc: 'Mavjudlik, to‘lov va yetkazib berishni ustamasiz kelishib oling.',
    howSeller1Title: 'Telegramni tasdiqlang',
    howSeller1Desc: 'Telefon raqami va Telegram havolasi do‘konga avtomatik qo‘shiladi.',
    howSeller2Title: 'Aloqa va tarmoqlarni kiriting',
    howSeller2Desc: 'Ixtiyoriy ravishda WhatsApp, Instagram, TikTok, sayt va ish vaqtini qo‘shing.',
    howSeller3Title: 'Mahsulot qo‘shing',
    howSeller3Desc: 'Tizim e’lonni avtomatik tekshirib, darhol katalogga chiqaradi.',
    faqTitle: 'Ko‘p beriladigan savollar',
    faq1Q: 'Saytda karta bilan to‘lash mumkinmi?',
    faq1A: 'Yo‘q. BAZARX — to‘g‘ridan-to‘g‘ri katalog: to‘lov va yetkazib berishni do‘kon bilan kelishasiz.',
    faq2Q: 'Mahsulot joylash qancha turadi?',
    faq2A: 'STARTER tarifida dastlabki 7 kun bepul. Savdodan komissiya — 0%.',
    faq3Q: 'Qo‘lda moderatsiyani kutish kerakmi?',
    faq3A: 'Yo‘q. Mahsulotlar tizim tomonidan avtomatik tekshirilib darhol chop etiladi.',
    faq4Q: 'Xaridor men bilan qanday bog‘lanadi?',
    faq4A: 'Mahsulot va do‘kon sahifasida chat, telefon, Telegram (avtomatik) va siz qo‘shgan ijtimoiy tarmoqlar ko‘rinadi.',
    channelsHeading: 'Sotuvchi bilan bog‘lanish',
    channelsNote: 'To‘lov va yetkazib berish do‘kon bilan · 0% komissiya',
    chChat: 'Chat',
    chCall: 'Qo‘ng‘iroq',
    chTelegram: 'Telegram',
    chWhatsApp: 'WhatsApp',
    chInstagram: 'Instagram',
    chTikTok: 'TikTok',
    chWebsite: 'Sayt',
    chCopyPhone: 'Raqamni nusxalash',
    chPhoneCopied: 'Raqam nusxalandi',
    chNoChannels: 'Bog‘lanish uchun BAZARX ichki chatidan foydalaning.',
    sellerTabContacts: 'Aloqa',
    sellerContactsTitle: 'Aloqa kanallari va ijtimoiy tarmoqlar',
    sellerContactsDesc:
      'Xaridorlar bu tugmalarni har bir mahsulot va do‘kon sahifasida ko‘radi. Telefon va Telegram tasdiqlangach avtomatik to‘ldiriladi.',
    sellerAutoFillHint: 'Tasdiqlangan Telegramdan avtomatik olinadi',
    sellerAutoTag: 'avto',
    sellerOptionalTag: 'ixtiyoriy',
    sellerPhoneLabel: 'Telefon',
    sellerTelegramLabel: 'Telegram (@username yoki havola)',
    sellerWhatsappLabel: 'WhatsApp (raqam yoki wa.me)',
    sellerInstagramLabel: 'Instagram (@username yoki havola)',
    sellerTiktokLabel: 'TikTok (@username yoki havola)',
    sellerWebsiteLabel: 'Do‘kon sayti',
    sellerAddressLabel: 'Manzil',
    sellerHoursLabel: 'Ish vaqti',
    sellerSaveContacts: 'Aloqani saqlash',
    sellerContactsSaved: 'Do‘kon aloqalari yangilandi',
    sellerPreviewTitle: 'Xaridor sizning aloqa tugmalaringizni shunday ko‘radi',
    autoModNote: 'Avtomatik tekshiruv: to‘g‘ri mahsulotlar saqlangandan so‘ng darhol chop etiladi.',
    autoModApprovedToast: 'Mahsulot avtomatik tekshiruvdan o‘tdi va darhol chop etildi!',
    autoModRejectedToast: 'Mahsulot avtomatik tekshiruvda rad etildi: ',
    statusApproved: 'Chop etilgan',
    statusRejected: 'Rad etilgan',
    statusPending: 'Tekshiruvda',
    statusDraft: 'Qoralama',
    quickStartTitle: 'Do‘konni tez boshlash',
    qsStep1Title: 'Telegramni tasdiqlang',
    qsStep1Desc: 'Telefon va Telegram avtomatik qo‘shiladi',
    qsStep2Title: 'Aloqa va tarmoqlarni tekshiring',
    qsStep2Desc: 'WhatsApp, Instagram yoki TikTok qo‘shing',
    qsStep3Title: 'Birinchi mahsulotni joylang',
    qsStep3Desc: 'Avtomatik tekshiruv va darhol nashr',
    qsDone: 'Tayyor',
    qsGo: 'Ochish',
    allDeptsTitle: 'Katalog bo‘limlari',
    subcatsCount: 'kichik bo‘lim',
  },
  'uz-Cyrl': {
    heroEyebrow: 'Тожикистон · Ўзбекистон · 0% комиссия',
    heroHeadline: 'Тасдиқланган дўконлар ва маҳсулотлар каталоги',
    heroSubline:
      'Харидорлар маҳсулотни топиб, сотувчи билан бевосита боғланади — чат, Telegram, WhatsApp, Instagram, TikTok ёки телефон орқали.',
    heroMetaLine: '0% комиссия · UZS ва TJS · 5 тил · Дарҳол жойлаш',
    heroBrowseBtn: 'Каталогни очиш',
    heroSellBtn: 'Дўкон очиш',
    roleBuyerLabel: 'Харидорга',
    roleBuyerTitle: 'Маҳсулот топинг ва бевосита ёзинг',
    roleBuyerDesc: 'Рўйхатдан ўтиш ва устамасиз — UZS ва TJS нархларни солиштиринг ва мавжудлигини дарҳол аниқланг.',
    roleBuyerCta: 'Маҳсулотларни кўриш',
    roleSellerLabel: 'Сотувчига',
    roleSellerTitle: '2 дақиқада дўкон очинг',
    roleSellerDesc: 'Автоматик текширув маҳсулотларни дарҳол чиқаради. Телефон ва Telegram автоматик уланади.',
    roleSellerCta: 'Сотишни бошлаш',
    howTitle: 'BAZARX қандай ишлайди',
    howSub: 'Онлайн тўлов савати ва яширин комиссияларсиз: харидор ва дўкон тўғридан-тўғри боғланади.',
    howBuyerTab: 'Харид қилмоқчи бўлсангиз',
    howSellerTab: 'Сотмоқчи бўлсангиз',
    howBuyer1Title: 'Маҳсулотни топинг',
    howBuyer1Desc: 'Категория, мамлакат (TJ / UZ), валюта ва мавжудлик бўйича қидирув.',
    howBuyer2Title: 'Алоқа каналини танланг',
    howBuyer2Desc: 'Сайт чати, қўнғироқ, Telegram, WhatsApp, Instagram ёки TikTok.',
    howBuyer3Title: 'Тўғридан-тўғри келишинг',
    howBuyer3Desc: 'Мавжудлик, тўлов ва етказиб беришни устамасиз келишиб олинг.',
    howSeller1Title: 'Telegramни тасдиқланг',
    howSeller1Desc: 'Телефон рақами ва Telegram ҳаволаси дўконга автоматик қўшилади.',
    howSeller2Title: 'Алоқа ва тармоқларни киритинг',
    howSeller2Desc: 'Ихтиёрий равишда WhatsApp, Instagram, TikTok, сайт ва иш вақтини қўшинг.',
    howSeller3Title: 'Маҳсулот қўшинг',
    howSeller3Desc: 'Тизим эълонни автоматик текшириб, дарҳол каталогга чиқаради.',
    faqTitle: 'Кўп бериладиган саволлар',
    faq1Q: 'Сайтда карта билан тўлаш мумкинми?',
    faq1A: 'Йўқ. BAZARX — тўғридан-тўғри каталог: тўлов ва етказиб беришни дўкон билан келишасиз.',
    faq2Q: 'Маҳсулот жойлаш қанча туради?',
    faq2A: 'STARTER тарифида дастлабки 7 кун бепул. Савдодан комиссия — 0%.',
    faq3Q: 'Қўлда модерацияни кутиш керакми?',
    faq3A: 'Йўқ. Маҳсулотлар тизим томонидан автоматик текширилиб дарҳол чоп этилади.',
    faq4Q: 'Харидор мен билан қандай боғланади?',
    faq4A: 'Маҳсулот ва дўкон саҳифасида чат, телефон, Telegram (автоматик) ва сиз қўшган ижтимоий тармоқлар кўринади.',
    channelsHeading: 'Сотувчи билан боғланиш',
    channelsNote: 'Тўлов ва етказиб бериш дўкон билан · 0% комиссия',
    chChat: 'Чат',
    chCall: 'Қўнғироқ',
    chTelegram: 'Telegram',
    chWhatsApp: 'WhatsApp',
    chInstagram: 'Instagram',
    chTikTok: 'TikTok',
    chWebsite: 'Сайт',
    chCopyPhone: 'Рақамни нусхалаш',
    chPhoneCopied: 'Рақам нусхаланди',
    chNoChannels: 'Боғланиш учун BAZARX ички чатидан фойдаланинг.',
    sellerTabContacts: 'Алоқа',
    sellerContactsTitle: 'Алоқа каналлари ва ижтимоий тармоқлар',
    sellerContactsDesc:
      'Харидорлар бу тугмаларни ҳар бир маҳсулот ва дўкон саҳифасида кўради. Телефон ва Telegram тасдиқлангач автоматик тўлдирилади.',
    sellerAutoFillHint: 'Тасдиқланган Telegramдан автоматик олинади',
    sellerAutoTag: 'авто',
    sellerOptionalTag: 'ихтиёрий',
    sellerPhoneLabel: 'Телефон',
    sellerTelegramLabel: 'Telegram (@username ёки ҳавола)',
    sellerWhatsappLabel: 'WhatsApp (рақам ёки wa.me)',
    sellerInstagramLabel: 'Instagram (@username ёки ҳавола)',
    sellerTiktokLabel: 'TikTok (@username ёки ҳавола)',
    sellerWebsiteLabel: 'Дўкон сайти',
    sellerAddressLabel: 'Манзил',
    sellerHoursLabel: 'Иш вақти',
    sellerSaveContacts: 'Алоқани сақлаш',
    sellerContactsSaved: 'Дўкон алоқалари янгиланди',
    sellerPreviewTitle: 'Харидор сизнинг алоқа тугмаларингизни шундай кўради',
    autoModNote: 'Автоматик текширув: тўғри маҳсулотлар сақлангандан сўнг дарҳол чоп этилади.',
    autoModApprovedToast: 'Маҳсулот автоматик текширувдан ўтди ва дарҳол чоп этилди!',
    autoModRejectedToast: 'Маҳсулот автоматик текширувда рад этилди: ',
    statusApproved: 'Чоп этилган',
    statusRejected: 'Рад этилган',
    statusPending: 'Текширувда',
    statusDraft: 'Қоралама',
    quickStartTitle: 'Дўконни тез бошлаш',
    qsStep1Title: 'Telegramни тасдиқланг',
    qsStep1Desc: 'Телефон ва Telegram автоматик қўшилади',
    qsStep2Title: 'Алоқа ва тармоқларни текширинг',
    qsStep2Desc: 'WhatsApp, Instagram ёки TikTok қўшинг',
    qsStep3Title: 'Биринчи маҳсулотни жойланг',
    qsStep3Desc: 'Автоматик текширув ва дарҳол нашр',
    qsDone: 'Тайёр',
    qsGo: 'Очиш',
    allDeptsTitle: 'Каталог бўлимлари',
    subcatsCount: 'кичик бўлим',
  },
  en: {
    heroEyebrow: 'Tajikistan · Uzbekistan · 0% commission',
    heroHeadline: 'Direct catalog of products and verified local stores',
    heroSubline:
      'Buyers discover products and contact sellers directly — via built-in chat, Telegram, WhatsApp, Instagram, TikTok, or phone.',
    heroMetaLine: '0% commission · UZS & TJS · 5 languages · Instant publish',
    heroBrowseBtn: 'Browse catalog',
    heroSellBtn: 'Open a store',
    roleBuyerLabel: 'For buyers',
    roleBuyerTitle: 'Find items and contact directly',
    roleBuyerDesc: 'No markups or forced checkout — compare TJS and UZS prices and confirm stock directly with the store.',
    roleBuyerCta: 'Explore products',
    roleSellerLabel: 'For sellers',
    roleSellerTitle: 'Launch your storefront in 2 minutes',
    roleSellerDesc: 'Automated checks publish listings immediately. Phone and Telegram auto-fill; socials are optional.',
    roleSellerCta: 'Start selling',
    howTitle: 'How BAZARX works',
    howSub: 'No online checkout cart or hidden fees: we connect buyers directly to verified local stores.',
    howBuyerTab: 'Buying',
    howSellerTab: 'Selling',
    howBuyer1Title: 'Find a product',
    howBuyer1Desc: 'Filter by category, country (TJ / UZ), currency, and stock.',
    howBuyer2Title: 'Pick your channel',
    howBuyer2Desc: 'In-app chat, phone call, Telegram, WhatsApp, Instagram, or TikTok.',
    howBuyer3Title: 'Agree directly',
    howBuyer3Desc: 'Confirm availability, payment, and delivery with zero platform fee.',
    howSeller1Title: 'Verify Telegram',
    howSeller1Desc: 'Your phone number and Telegram link auto-populate in your store.',
    howSeller2Title: 'Add contact channels',
    howSeller2Desc: 'Optionally link WhatsApp, Instagram, TikTok, website, and store hours.',
    howSeller3Title: 'Publish products',
    howSeller3Desc: 'Automated moderation approves clean listings and puts them live right away.',
    faqTitle: 'Frequently asked questions',
    faq1Q: 'Do I pay by card on the website?',
    faq1A: 'No. BAZARX is a direct catalog: you agree on payment and delivery straight with the seller with zero commission.',
    faq2Q: 'How much does it cost to sell?',
    faq2A: 'The first 7 days on STARTER are free. Sales commission is 0%.',
    faq3Q: 'Do listings wait for manual admin approval?',
    faq3A: 'No. Automated checks review listings and publish compliant products immediately.',
    faq4Q: 'How do buyers reach me?',
    faq4A: 'Every product and store page shows built-in chat, phone, Telegram (auto-linked), and any extra social links you add.',
    channelsHeading: 'Contact the seller',
    channelsNote: 'Payment and delivery directly with the store · 0% fee',
    chChat: 'Chat',
    chCall: 'Call',
    chTelegram: 'Telegram',
    chWhatsApp: 'WhatsApp',
    chInstagram: 'Instagram',
    chTikTok: 'TikTok',
    chWebsite: 'Website',
    chCopyPhone: 'Copy number',
    chPhoneCopied: 'Phone number copied',
    chNoChannels: 'Use built-in BAZARX chat to reach this store.',
    sellerTabContacts: 'Contacts',
    sellerContactsTitle: 'Contact channels & social links',
    sellerContactsDesc:
      'Buyers see these buttons on every product and your store page. Phone and Telegram auto-fill after verification.',
    sellerAutoFillHint: 'Auto-filled from your verified Telegram account',
    sellerAutoTag: 'auto',
    sellerOptionalTag: 'optional',
    sellerPhoneLabel: 'Phone',
    sellerTelegramLabel: 'Telegram (@username or link)',
    sellerWhatsappLabel: 'WhatsApp (number or wa.me link)',
    sellerInstagramLabel: 'Instagram (@username or link)',
    sellerTiktokLabel: 'TikTok (@username or link)',
    sellerWebsiteLabel: 'Website',
    sellerAddressLabel: 'Address / pickup point',
    sellerHoursLabel: 'Working hours',
    sellerSaveContacts: 'Save contacts',
    sellerContactsSaved: 'Store contacts updated',
    sellerPreviewTitle: 'Preview of how buyers see your contact buttons',
    autoModNote: 'Automated check: compliant products go live in the catalog immediately.',
    autoModApprovedToast: 'Product passed automatic check and is now live!',
    autoModRejectedToast: 'Product rejected by automatic check: ',
    statusApproved: 'Live',
    statusRejected: 'Rejected',
    statusPending: 'In review',
    statusDraft: 'Draft',
    quickStartTitle: 'Quick start checklist',
    qsStep1Title: 'Verify Telegram',
    qsStep1Desc: 'Phone and Telegram fill in automatically',
    qsStep2Title: 'Review contacts & socials',
    qsStep2Desc: 'Add WhatsApp, Instagram, or TikTok optionally',
    qsStep3Title: 'Publish your first product',
    qsStep3Desc: 'Auto-checked and published instantly',
    qsDone: 'Done',
    qsGo: 'Open',
    allDeptsTitle: 'Browse categories',
    subcatsCount: 'subcategories',
  },
};

export function uxT(locale: Locale, key: UxKey): string {
  return UX_DICT[locale]?.[key] ?? UX_DICT.ru[key] ?? key;
}

export function uxStatusLabel(locale: Locale, status: string): string {
  switch (status) {
    case 'APPROVED':
      return uxT(locale, 'statusApproved');
    case 'REJECTED':
      return uxT(locale, 'statusRejected');
    case 'PENDING_MANUAL_REVIEW':
    case 'PENDING_AI_REVIEW':
      return uxT(locale, 'statusPending');
    default:
      return uxT(locale, 'statusDraft');
  }
}
