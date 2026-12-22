import type { Locale } from './types';

export interface AdminStrings {
  // Shell & Access
  consoleEyebrow: string;
  consoleTitle: string;
  refresh: string;
  firstRunEyebrow: string;
  firstRunTitle: string;
  firstRunDesc: string;
  adminNamePlaceholder: string;
  adminEmailPlaceholder: string;
  adminPassPlaceholder: string;
  initSuperAdmin: string;
  setupSuccess: string;
  setupFailed: string;
  accessDeniedTitle: string;
  accessDeniedDesc: string;
  signIn: string;
  adminLoadFailed: string;

  // Navigation Tabs
  tabOverview: string;
  tabPayments: string;
  tabTelegram: string;
  tabVerifications: string;
  tabModeration: string;
  tabUsers: string;
  tabAds: string;
  tabReports: string;
  tabLedger: string;
  tabSettings: string;
  tabAudit: string;

  // Overview KPIs
  kpiUsers: string;
  kpiTgVerified: string;
  kpiVerifiedStores: string;
  kpiPendingBiz: string;
  kpiPendingReceipts: string;
  kpiAwaitingTransfer: string;
  kpiPaidRevenue: string;
  kpiPendingSkus: string;
  kpiPendingAds: string;
  kpiOpenReports: string;

  // Overview Health Table
  healthTitle: string;
  syncRatesBtn: string;
  healthRates: string;
  healthTelegram: string;
  healthAlifCard: string;
  healthGemini: string;
  healthSessionEnv: string;
  configured: string;
  missing: string;
  notConfigured: string;
  yes: string;
  no: string;
  webhookSecretLabel: string;
  moderatorsLabel: string;
  ocrEnabledLabel: string;
  advisoryOnly: string;
  envSource: string;
  ephemeralFallback: string;
  dbOnly: string;

  // Payments
  searchPayPlaceholder: string;
  filterAll: string;
  colOrder: string;
  colStore: string;
  colExactTjs: string;
  colRisk: string;
  colStatus: string;
  colInspect: string;
  reviewAction: string;
  emptyPayments: string;
  closeReviewAria: string;
  noReceiptImage: string;
  expectedExactTjs: string;
  ocrExtractedAmount: string;
  claimedOcrTxId: string;
  ownerTelegram: string;
  receiptSha256: string;
  fraudFlagsTitle: string;
  advisoryOcrNote: string;
  confidenceLabel: string;
  hintsLabel: string;
  moderatorNoteOptional: string;
  approveActivate: string;
  reject: string;
  reviewedByPrefix: string;
  viaChannel: string;
  receiptAlt: string;

  // Telegram Diagnostics & Sessions
  tgDiagTitle: string;
  tgDiagDesc: string;
  checkBot: string;
  registerWebhook: string;
  registeringWebhook: string;
  tgBotIdentity: string;
  tgDeliveryMode: string;
  tgPendingUpdates: string;
  tgSecretMods: string;
  tgOffline: string;
  tgSecOk: string;
  tgSecNo: string;
  tgModCount: string;
  tgWebhookUrlLabel: string;
  tgSuggestedWebhookLabel: string;
  tgBotErrorLabel: string;
  tgPollErrorLabel: string;
  tgModeWebhook: string;
  tgModePolling: string;
  tgModeIdle: string;
  tgModeUnconfigured: string;
  tgModeHintIdle: string;
  colUser: string;
  colPhoneCountry: string;
  colUsername: string;
  colAttempts: string;
  colCreated: string;
  colActions: string;
  revoke: string;
  emptyTgSessions: string;

  // Business Verification
  colLegalEntity: string;
  colRegLocation: string;
  colOwnerTg: string;
  colNote: string;
  notePlaceholder: string;
  verifyBtn: string;
  suspendBtn: string;
  emptyBusinesses: string;

  // Product Moderation
  searchProdPlaceholder: string;
  colSku: string;
  colProduct: string;
  colAiNote: string;
  modNotePlaceholder: string;
  approveBtn: string;
  emptyProducts: string;

  // Users & Roles
  searchUserPlaceholder: string;
  onlySuperAdminNote: string;
  colTelegram: string;
  colRegion: string;
  colRole: string;
  colJoined: string;
  unverified: string;
  verified: string;
  emptyUsers: string;

  // Ads & Pricing
  adQueueTitle: string;
  colFormat: string;
  colDates: string;
  colUsd: string;
  activateBtn: string;
  emptyAds: string;
  plansEditorTitle: string;
  colCode: string;
  colPerMonth: string;
  colMaxSku: string;
  colTrial: string;
  colSave: string;
  saveBtn: string;
  adFormatsEditorTitle: string;
  colFormatId: string;
  colPerDay: string;
  colSlots: string;

  // Reports
  colTarget: string;
  colReasonDetails: string;
  colResolutionNote: string;
  resolveBtn: string;
  dismissBtn: string;
  emptyReports: string;

  // Ledger
  paidTotalLabel: string;
  pendingTotalLabel: string;
  exportCsv: string;
  colDate: string;
  colRef: string;
  colType: string;
  colDescription: string;
  colTjs: string;
  emptyLedger: string;

  // Settings
  ratesCardTitle: string;
  sourceLabel: string;
  syncNow: string;
  manualUzsPerTjs: string;
  manualUsdToTjs: string;
  saveManualRates: string;
  policiesTitle: string;
  policyAiModTitle: string;
  policyAiModDesc: string;
  policyOcrTitle: string;
  policyOcrDesc: string;
  policyTgReqTitle: string;
  policyTgReqDesc: string;

  // Audit
  searchAuditPlaceholder: string;
  colTimestamp: string;
  colActor: string;
  colAction: string;
  colSummary: string;
  emptyAudit: string;

  // Toasts
  toastWebhookRegistered: string;
  toastWebhookUpdated: string;
  toastWebhookFailed: string;
  toastPaymentUpdated: string;
  toastPaymentFailed: string;
  toastTgRevoked: string;
  toastTgRevokeFailed: string;
  toastBizUpdated: string;
  toastBizFailed: string;
  toastProdUpdated: string;
  toastProdFailed: string;
  toastRoleUpdated: string;
  toastRoleFailed: string;
  toastAdUpdated: string;
  toastAdFailed: string;
  toastPlanSaved: string;
  toastPlanFailed: string;
  toastAdFmtSaved: string;
  toastAdFmtFailed: string;
  toastReportUpdated: string;
  toastReportFailed: string;
  toastCsvExported: string;
  toastCsvFailed: string;
  toastRatesSynced: string;
  toastRatesSyncFailed: string;
  toastSettingsSaved: string;
  toastSettingsFailed: string;
}

const ru: AdminStrings = {
  consoleEyebrow: 'Панель управления',
  consoleTitle: 'BAZARX Админ',
  refresh: 'Обновить',
  firstRunEyebrow: 'Первичная настройка',
  firstRunTitle: 'Создайте первого администратора',
  firstRunDesc:
    'В базе ещё нет администратора (или задайте ADMIN_EMAIL и ADMIN_PASSCODE в переменных окружения сервера). Создайте учётную запись SUPER_ADMIN для управления модерацией, платежами, тарифами и журналом действий.',
  adminNamePlaceholder: 'Имя администратора',
  adminEmailPlaceholder: 'Email администратора',
  adminPassPlaceholder: 'Пароль (от 8 символов)',
  initSuperAdmin: 'Создать SUPER_ADMIN',
  setupSuccess: 'Учётная запись SUPER_ADMIN создана.',
  setupFailed: 'Не удалось выполнить настройку',
  accessDeniedTitle: 'Требуется доступ администратора',
  accessDeniedDesc:
    'Войдите под учётной записью администратора, чтобы управлять проверкой магазинов, чеками, ролями и настройками платформы.',
  signIn: 'Войти',
  adminLoadFailed: 'Не удалось загрузить данные админки',

  tabOverview: 'Обзор',
  tabPayments: 'Платежи и чеки',
  tabTelegram: 'Telegram-бот',
  tabVerifications: 'Магазины',
  tabModeration: 'Товары',
  tabUsers: 'Пользователи и роли',
  tabAds: 'Реклама и тарифы',
  tabReports: 'Жалобы',
  tabLedger: 'Финансы',
  tabSettings: 'Настройки и курсы',
  tabAudit: 'Журнал действий',

  kpiUsers: 'Пользователи',
  kpiTgVerified: 'TG подтверждён',
  kpiVerifiedStores: 'Магазины (одобр.)',
  kpiPendingBiz: 'Заявки магазинов',
  kpiPendingReceipts: 'Чеки на проверке',
  kpiAwaitingTransfer: 'Ожидают перевода',
  kpiPaidRevenue: 'Оплачено',
  kpiPendingSkus: 'Товары на проверке',
  kpiPendingAds: 'Заявки на рекламу',
  kpiOpenReports: 'Открытые жалобы',

  healthTitle: 'Состояние интеграций и безопасности',
  syncRatesBtn: 'Обновить курсы',
  healthRates: 'Курсы валют',
  healthTelegram: 'Telegram-бот',
  healthAlifCard: 'Карта Alif Visa',
  healthGemini: 'Распознавание чеков OCR',
  healthSessionEnv: 'Секрет сессий и админ-env',
  configured: 'ПОДКЛЮЧЁН',
  missing: 'НЕ ЗАДАН',
  notConfigured: 'НЕ НАСТРОЕН',
  yes: 'ДА',
  no: 'НЕТ',
  webhookSecretLabel: 'Секрет webhook',
  moderatorsLabel: 'Модераторов',
  ocrEnabledLabel: 'OCR включён',
  advisoryOnly: 'только подсказка',
  envSource: 'ИЗ ENV',
  ephemeralFallback: 'ВРЕМЕННЫЙ КЛЮЧ',
  dbOnly: 'ТОЛЬКО БД',

  searchPayPlaceholder: 'Поиск по коду BX, магазину или TxID…',
  filterAll: 'Все',
  colOrder: 'Заказ',
  colStore: 'Магазин',
  colExactTjs: 'Сумма TJS',
  colRisk: 'Риск',
  colStatus: 'Статус',
  colInspect: 'Проверка',
  reviewAction: 'Открыть',
  emptyPayments: 'Нет платежей по выбранному фильтру.',
  closeReviewAria: 'Закрыть карточку проверки',
  noReceiptImage: 'Скриншот чека ещё не загружен.',
  expectedExactTjs: 'Ожидаемая сумма',
  ocrExtractedAmount: 'Сумма по OCR',
  claimedOcrTxId: 'TxID (заявка / OCR)',
  ownerTelegram: 'Telegram владельца',
  receiptSha256: 'Хэш чека SHA-256',
  fraudFlagsTitle: 'Сигналы антифрода',
  advisoryOcrNote: 'Подсказка OCR',
  confidenceLabel: 'точность',
  hintsLabel: 'Замечания',
  moderatorNoteOptional: 'Комментарий модератора (необязательно)',
  approveActivate: 'Подтвердить и активировать',
  reject: 'Отклонить',
  reviewedByPrefix: 'Проверил',
  viaChannel: 'через',
  receiptAlt: 'Чек',

  tgDiagTitle: 'Диагностика Telegram-бота',
  tgDiagDesc: 'Живой статус getMe, getWebhookInfo и цикла polling.',
  checkBot: 'Проверить бота',
  registerWebhook: 'Зарегистрировать Webhook',
  registeringWebhook: 'Регистрация…',
  tgBotIdentity: 'Аккаунт бота',
  tgDeliveryMode: 'Режим работы',
  tgPendingUpdates: 'В очереди обновлений',
  tgSecretMods: 'Секрет / модераторы',
  tgOffline: 'НЕДОСТУПЕН',
  tgSecOk: 'СЕКРЕТ: OK',
  tgSecNo: 'СЕКРЕТ: НЕТ',
  tgModCount: 'мод.',
  tgWebhookUrlLabel: 'Активный Webhook URL',
  tgSuggestedWebhookLabel: 'Рекомендуемый Webhook URL',
  tgBotErrorLabel: 'Ошибка бота / webhook',
  tgPollErrorLabel: 'Ошибка polling',
  tgModeWebhook: 'WEBHOOK',
  tgModePolling: 'POLLING',
  tgModeIdle: 'ОЖИДАНИЕ',
  tgModeUnconfigured: 'НЕ НАСТРОЕН',
  tgModeHintIdle:
    'Бот не получает обновления. Нажмите «Зарегистрировать Webhook» или проверьте, что на другом сервере отключён polling (TELEGRAM_POLLING=false).',
  colUser: 'Пользователь',
  colPhoneCountry: 'Телефон / страна',
  colUsername: 'Username',
  colAttempts: 'Попытки',
  colCreated: 'Создано',
  colActions: 'Действия',
  revoke: 'Отозвать',
  emptyTgSessions: 'Сессий подтверждения Telegram пока нет.',

  colLegalEntity: 'Юрлицо / магазин',
  colRegLocation: 'Рег. № / регион',
  colOwnerTg: 'TG владельца',
  colNote: 'Комментарий',
  notePlaceholder: 'Заметка…',
  verifyBtn: 'Одобрить',
  suspendBtn: 'Приостановить',
  emptyBusinesses: 'Заявок на регистрацию магазинов пока нет.',

  searchProdPlaceholder: 'Поиск по SKU, названию или бренду…',
  colSku: 'SKU',
  colProduct: 'Товар',
  colAiNote: 'Проверка / комментарий',
  modNotePlaceholder: 'Комментарий модератора…',
  approveBtn: 'Одобрить',
  emptyProducts: 'Товаров по выбранному фильтру нет.',

  searchUserPlaceholder: 'Поиск по email или имени…',
  onlySuperAdminNote: 'Изменять роли пользователей может только SUPER_ADMIN.',
  colTelegram: 'Telegram',
  colRegion: 'Регион',
  colRole: 'Роль',
  colJoined: 'Регистрация',
  unverified: 'Не подтверждён',
  verified: 'Подтверждён',
  emptyUsers: 'Пользователи не найдены.',

  adQueueTitle: 'Заявки на размещение рекламы',
  colFormat: 'Формат',
  colDates: 'Период',
  colUsd: 'USD',
  activateBtn: 'Активировать',
  emptyAds: 'Рекламных заявок пока нет.',
  plansEditorTitle: 'Тарифы продавцов',
  colCode: 'Тариф',
  colPerMonth: '$/мес',
  colMaxSku: 'Макс. SKU',
  colTrial: 'Триал (дн.)',
  colSave: 'Сохранить',
  saveBtn: 'Сохранить',
  adFormatsEditorTitle: 'Форматы рекламы',
  colFormatId: 'Формат',
  colPerDay: '$/день',
  colSlots: 'Слоты',

  colTarget: 'Объект',
  colReasonDetails: 'Причина и детали',
  colResolutionNote: 'Комментарий решения',
  resolveBtn: 'Решить',
  dismissBtn: 'Отклонить',
  emptyReports: 'Жалоб пока нет.',

  paidTotalLabel: 'Оплачено',
  pendingTotalLabel: 'В ожидании',
  exportCsv: 'Экспорт CSV',
  colDate: 'Дата',
  colRef: 'ID операции',
  colType: 'Тип',
  colDescription: 'Описание',
  colTjs: 'TJS',
  emptyLedger: 'Операций по выбранному фильтру нет.',

  ratesCardTitle: 'Курсы валют (Frankfurter v2)',
  sourceLabel: 'Источник',
  syncNow: 'Синхронизировать',
  manualUzsPerTjs: 'Курс вручную: UZS за 1 TJS',
  manualUsdToTjs: 'Курс вручную: TJS за 1 USD',
  saveManualRates: 'Сохранить ручной курс',
  policiesTitle: 'Политики модерации и проверок',
  policyAiModTitle: 'Автопроверка карточек товаров',
  policyAiModDesc: 'Предварительная проверка новых товаров перед попаданием в очередь модератора.',
  policyOcrTitle: 'OCR-подсказка по чекам (без автоодобрения)',
  policyOcrDesc: 'Извлекает сумму TJS, TxID и признаки редактирования для модератора.',
  policyTgReqTitle: 'Обязательное подтверждение Telegram (+992 / +998)',
  policyTgReqDesc: 'Отслеживать привязку номера Telegram при верификации продавцов.',

  searchAuditPlaceholder: 'Поиск по автору, действию или описанию…',
  colTimestamp: 'Дата и время',
  colActor: 'Кто выполнил',
  colAction: 'Действие',
  colSummary: 'Описание',
  emptyAudit: 'Записей в журнале не найдено.',

  toastWebhookRegistered: 'Webhook зарегистрирован',
  toastWebhookUpdated: 'Webhook обновлён.',
  toastWebhookFailed: 'Не удалось зарегистрировать webhook',
  toastPaymentUpdated: 'Статус платежа обновлён',
  toastPaymentFailed: 'Ошибка проверки платежа',
  toastTgRevoked: 'Подтверждение Telegram отозвано.',
  toastTgRevokeFailed: 'Не удалось отозвать Telegram',
  toastBizUpdated: 'Статус магазина обновлён',
  toastBizFailed: 'Ошибка обновления статуса магазина',
  toastProdUpdated: 'Статус товара обновлён',
  toastProdFailed: 'Ошибка модерации товара',
  toastRoleUpdated: 'Роль обновлена',
  toastRoleFailed: 'Не удалось изменить роль',
  toastAdUpdated: 'Статус рекламы обновлён',
  toastAdFailed: 'Ошибка обработки заявки на рекламу',
  toastPlanSaved: 'Тариф обновлён.',
  toastPlanFailed: 'Не удалось сохранить тариф',
  toastAdFmtSaved: 'Формат рекламы обновлён.',
  toastAdFmtFailed: 'Не удалось сохранить формат рекламы',
  toastReportUpdated: 'Статус жалобы обновлён',
  toastReportFailed: 'Ошибка обновления жалобы',
  toastCsvExported: 'CSV-выгрузка сохранена.',
  toastCsvFailed: 'Ошибка экспорта CSV',
  toastRatesSynced: 'Курсы валют обновлены из Frankfurter v2.',
  toastRatesSyncFailed: 'Ошибка синхронизации курсов',
  toastSettingsSaved: 'Настройки сохранены.',
  toastSettingsFailed: 'Не удалось сохранить настройки',
};

const tg: AdminStrings = {
  consoleEyebrow: 'Лавҳаи идоракунӣ',
  consoleTitle: 'BAZARX Админ',
  refresh: 'Навсозӣ',
  firstRunEyebrow: 'Танзимоти аввалия',
  firstRunTitle: 'Аввалин администраторро созед',
  firstRunDesc:
    'Дар пойгоҳ ҳанӯз администратор нест (ё ADMIN_EMAIL ва ADMIN_PASSCODE-ро дар танзимоти сервер ворид кунед). Барои идоракунии мағозаҳо, пардохтҳо ва сабтҳо ҳисоби SUPER_ADMIN созед.',
  adminNamePlaceholder: 'Номи администратор',
  adminEmailPlaceholder: 'Email-и администратор',
  adminPassPlaceholder: 'Рамз (ҳадди ақал 8 аломат)',
  initSuperAdmin: 'Сохтани SUPER_ADMIN',
  setupSuccess: 'Ҳисоби SUPER_ADMIN сохта шуд.',
  setupFailed: 'Танзимот иҷро нашуд',
  accessDeniedTitle: 'Дастрасии администратор лозим аст',
  accessDeniedDesc:
    'Барои идоракунии тасдиқи мағозаҳо, чекҳо, нақшҳо ва танзимоти платформа бо ҳисоби администратор ворид шавед.',
  signIn: 'Ворид шудан',
  adminLoadFailed: 'Маълумоти админ бор карда нашуд',

  tabOverview: 'Шарҳи умумӣ',
  tabPayments: 'Пардохтҳо ва чекҳо',
  tabTelegram: 'Telegram-бот',
  tabVerifications: 'Мағозаҳо',
  tabModeration: 'Молҳо',
  tabUsers: 'Корбарон ва нақшҳо',
  tabAds: 'Реклама ва тарифҳо',
  tabReports: 'Шикоятҳо',
  tabLedger: 'Молия',
  tabSettings: 'Танзимот ва қурбҳо',
  tabAudit: 'Сабти амалҳо',

  kpiUsers: 'Корбарон',
  kpiTgVerified: 'TG тасдиқшуда',
  kpiVerifiedStores: 'Мағозаҳо (тасдиқ)',
  kpiPendingBiz: 'Дархости мағозаҳо',
  kpiPendingReceipts: 'Чекҳои интизор',
  kpiAwaitingTransfer: 'Интизори интиқол',
  kpiPaidRevenue: 'Пардохтшуда',
  kpiPendingSkus: 'Молҳои интизор',
  kpiPendingAds: 'Дархости реклама',
  kpiOpenReports: 'Шикоятҳои кушод',

  healthTitle: 'Ҳолати ҳамгироӣ ва амният',
  syncRatesBtn: 'Навсозии қурбҳо',
  healthRates: 'Қурби асъор',
  healthTelegram: 'Telegram-бот',
  healthAlifCard: 'Корти Alif Visa',
  healthGemini: 'Шинохти чек OCR',
  healthSessionEnv: 'Калиди сессия ва env',
  configured: 'ПАЙВАСТ ШУД',
  missing: 'НАДОРАД',
  notConfigured: 'ТАНЗИМ НАШУДААСТ',
  yes: 'ҲА',
  no: 'НЕ',
  webhookSecretLabel: 'Сирри webhook',
  moderatorsLabel: 'Модераторон',
  ocrEnabledLabel: 'OCR фаъол',
  advisoryOnly: 'танҳо ёрирасон',
  envSource: 'АЗ ENV',
  ephemeralFallback: 'КАЛИДИ МУВАҚҚАТӢ',
  dbOnly: 'ТАНҲО ПОЙГОҲ',

  searchPayPlaceholder: 'Ҷустуҷӯ аз рӯи рамзи BX, мағоза ё TxID…',
  filterAll: 'Ҳама',
  colOrder: 'Фармоиш',
  colStore: 'Мағоза',
  colExactTjs: 'Маблағ TJS',
  colRisk: 'Хавф',
  colStatus: 'Ҳолат',
  colInspect: 'Санҷиш',
  reviewAction: 'Кушодан',
  emptyPayments: 'Аз рӯи ин филтр пардохт нест.',
  closeReviewAria: 'Пӯшидани равзанаи санҷиш',
  noReceiptImage: 'Акси чек ҳанӯз бор нашудааст.',
  expectedExactTjs: 'Маблағи интизоршаванда',
  ocrExtractedAmount: 'Маблағ аз OCR',
  claimedOcrTxId: 'TxID (дархост / OCR)',
  ownerTelegram: 'Telegram-и соҳиб',
  receiptSha256: 'Ҳэши чек SHA-256',
  fraudFlagsTitle: 'Нишонаҳои хавф',
  advisoryOcrNote: 'Маълумоти OCR',
  confidenceLabel: 'дақиқӣ',
  hintsLabel: 'Эзоҳҳо',
  moderatorNoteOptional: 'Эзоҳи модератор (ихтиёрӣ)',
  approveActivate: 'Тасдиқ ва фаъолсозӣ',
  reject: 'Рад кардан',
  reviewedByPrefix: 'Санҷида шуд аз ҷониби',
  viaChannel: 'тавассути',
  receiptAlt: 'Чек',

  tgDiagTitle: 'Ташхиси Telegram-бот',
  tgDiagDesc: 'Ҳолати воқеии getMe, getWebhookInfo ва polling.',
  checkBot: 'Санҷиши бот',
  registerWebhook: 'Сабти Webhook',
  registeringWebhook: 'Сабт шуда истодааст…',
  tgBotIdentity: 'Ҳисоби бот',
  tgDeliveryMode: 'Ҳолати кор',
  tgPendingUpdates: 'Навбати навсозиҳо',
  tgSecretMods: 'Сирр / модераторон',
  tgOffline: 'ДАСТНОРАС',
  tgSecOk: 'СИРР: OK',
  tgSecNo: 'СИРР: НЕСТ',
  tgModCount: 'мод.',
  tgWebhookUrlLabel: 'Webhook URL-и фаъол',
  tgSuggestedWebhookLabel: 'Webhook URL-и тавсияшуда',
  tgBotErrorLabel: 'Хатои бот / webhook',
  tgPollErrorLabel: 'Хатои polling',
  tgModeWebhook: 'WEBHOOK',
  tgModePolling: 'POLLING',
  tgModeIdle: 'ИНТИЗОРӢ',
  tgModeUnconfigured: 'ТАНЗИМ НАШУДА',
  tgModeHintIdle:
    'Бот навсозиҳоро намегирад. «Сабти Webhook»-ро пахш кунед ё дар сервери дигар polling-ро хомӯш кунед (TELEGRAM_POLLING=false).',
  colUser: 'Корбар',
  colPhoneCountry: 'Телефон / кишвар',
  colUsername: 'Username',
  colAttempts: 'Кӯшишҳо',
  colCreated: 'Сана',
  colActions: 'Амалҳо',
  revoke: 'Бекор кардан',
  emptyTgSessions: 'Ҳанӯз сессияҳои тасдиқи Telegram нест.',

  colLegalEntity: 'Ширкат / мағоза',
  colRegLocation: 'Рақами бақайдг. / минтақа',
  colOwnerTg: 'TG-и соҳиб',
  colNote: 'Эзоҳ',
  notePlaceholder: 'Эзоҳ…',
  verifyBtn: 'Тасдиқ',
  suspendBtn: 'Боздоштан',
  emptyBusinesses: 'Дархостҳои бақайдгирии мағозаҳо нест.',

  searchProdPlaceholder: 'Ҷустуҷӯ аз рӯи SKU, ном ё бренд…',
  colSku: 'SKU',
  colProduct: 'Мол',
  colAiNote: 'Санҷиш / эзоҳ',
  modNotePlaceholder: 'Эзоҳи модератор…',
  approveBtn: 'Тасдиқ',
  emptyProducts: 'Аз рӯи ин филтр мол нест.',

  searchUserPlaceholder: 'Ҷустуҷӯ аз рӯи email ё ном…',
  onlySuperAdminNote: 'Танҳо SUPER_ADMIN метавонад нақши корбаронро иваз кунад.',
  colTelegram: 'Telegram',
  colRegion: 'Минтақа',
  colRole: 'Нақш',
  colJoined: 'Санаи сабт',
  unverified: 'Тасдиқ нашуда',
  verified: 'Тасдиқ шуда',
  emptyUsers: 'Корбарон ёфт нашуданд.',

  adQueueTitle: 'Дархостҳои реклама',
  colFormat: 'Формат',
  colDates: 'Давра',
  colUsd: 'USD',
  activateBtn: 'Фаъолсозӣ',
  emptyAds: 'Дархостҳои реклама ҳанӯз нест.',
  plansEditorTitle: 'Тарифҳои фурӯшандагон',
  colCode: 'Тариф',
  colPerMonth: '$/моҳ',
  colMaxSku: 'Ҳадди SKU',
  colTrial: 'Санҷиш (рӯз)',
  colSave: 'Захира',
  saveBtn: 'Захира',
  adFormatsEditorTitle: 'Форматҳои реклама',
  colFormatId: 'Формат',
  colPerDay: '$/рӯз',
  colSlots: 'Ҷойҳо',

  colTarget: 'Ҳадаф',
  colReasonDetails: 'Сабаб ва тафсилот',
  colResolutionNote: 'Эзоҳи қарор',
  resolveBtn: 'Ҳал кардан',
  dismissBtn: 'Рад кардан',
  emptyReports: 'Шикоятҳо нест.',

  paidTotalLabel: 'Пардохтшуда',
  pendingTotalLabel: 'Дар интизорӣ',
  exportCsv: 'Боргирии CSV',
  colDate: 'Сана',
  colRef: 'Рақами амалиёт',
  colType: 'Навъ',
  colDescription: 'Тавсиф',
  colTjs: 'TJS',
  emptyLedger: 'Аз рӯи ин филтр сабти молиявӣ нест.',

  ratesCardTitle: 'Қурби асъор (Frankfurter v2)',
  sourceLabel: 'Манбаъ',
  syncNow: 'Ҳамоҳангсозӣ',
  manualUzsPerTjs: 'Қурби дастӣ: UZS барои 1 TJS',
  manualUsdToTjs: 'Қурби дастӣ: TJS барои 1 USD',
  saveManualRates: 'Захираи қурби дастӣ',
  policiesTitle: 'Сиёсати модератсия ва санҷиш',
  policyAiModTitle: 'Санҷиши худкори молҳо',
  policyAiModDesc: 'Санҷиши пешакии молҳои нав пеш аз навбати модератор.',
  policyOcrTitle: 'Ёрирасони OCR барои чекҳо',
  policyOcrDesc: 'Маблағи TJS, TxID ва нишонаҳои таҳрирро барои модератор нишон медиҳад.',
  policyTgReqTitle: 'Тасдиқи ҳатмии Telegram (+992 / +998)',
  policyTgReqDesc: 'Пайгирии тасдиқи рақами Telegram ҳангоми санҷиши фурӯшандагон.',

  searchAuditPlaceholder: 'Ҷустуҷӯ аз рӯи иҷрокунанда, амал ё тавсиф…',
  colTimestamp: 'Сана ва вақт',
  colActor: 'Иҷрокунанда',
  colAction: 'Амал',
  colSummary: 'Тавсиф',
  emptyAudit: 'Сабтҳои аудит ёфт нашуданд.',

  toastWebhookRegistered: 'Webhook сабт шуд',
  toastWebhookUpdated: 'Webhook нав карда шуд.',
  toastWebhookFailed: 'Сабти webhook ноком шуд',
  toastPaymentUpdated: 'Ҳолати пардохт нав шуд',
  toastPaymentFailed: 'Хатои санҷиши пардохт',
  toastTgRevoked: 'Тасдиқи Telegram бекор карда шуд.',
  toastTgRevokeFailed: 'Бекор кардани Telegram ноком шуд',
  toastBizUpdated: 'Ҳолати мағоза нав шуд',
  toastBizFailed: 'Хатои навсозии мағоза',
  toastProdUpdated: 'Ҳолати мол нав шуд',
  toastProdFailed: 'Хатои модератсияи мол',
  toastRoleUpdated: 'Нақш нав шуд',
  toastRoleFailed: 'Иваз кардани нақш ноком шуд',
  toastAdUpdated: 'Ҳолати реклама нав шуд',
  toastAdFailed: 'Хатои коркарди реклама',
  toastPlanSaved: 'Тариф захира шуд.',
  toastPlanFailed: 'Захираи тариф ноком шуд',
  toastAdFmtSaved: 'Формати реклама захира шуд.',
  toastAdFmtFailed: 'Захираи формати реклама ноком шуд',
  toastReportUpdated: 'Ҳолати шикоят нав шуд',
  toastReportFailed: 'Хатои навсозии шикоят',
  toastCsvExported: 'Файли CSV боргирӣ шуд.',
  toastCsvFailed: 'Хатои содироти CSV',
  toastRatesSynced: 'Қурби асъор аз Frankfurter v2 нав шуд.',
  toastRatesSyncFailed: 'Хатои навсозии қурбҳо',
  toastSettingsSaved: 'Танзимот захира шуданд.',
  toastSettingsFailed: 'Захираи танзимот ноком шуд',
};

const uzLatn: AdminStrings = {
  consoleEyebrow: 'Boshqaruv paneli',
  consoleTitle: 'BAZARX Admin',
  refresh: 'Yangilash',
  firstRunEyebrow: 'Dastlabki sozlash',
  firstRunTitle: 'Birinchi administratorni yarating',
  firstRunDesc:
    "Bazada hali administrator yo'q (yoki server sozlamalarida ADMIN_EMAIL va ADMIN_PASSCODE ni belgilang). Do'konlar, to'lovlar, tariflar va jurnalni boshqarish uchun SUPER_ADMIN hisobini yarating.",
  adminNamePlaceholder: 'Administrator ismi',
  adminEmailPlaceholder: 'Administrator emaili',
  adminPassPlaceholder: 'Parol (kamida 8 belgi)',
  initSuperAdmin: 'SUPER_ADMIN yaratish',
  setupSuccess: 'SUPER_ADMIN hisobi yaratildi.',
  setupFailed: 'Sozlash amalga oshmadi',
  accessDeniedTitle: 'Administrator ruxsati talab qilinadi',
  accessDeniedDesc:
    "Do'konlarni tekshirish, cheklar, rollar va platforma sozlamalarini boshqarish uchun administrator hisobi bilan kiring.",
  signIn: 'Kirish',
  adminLoadFailed: "Admin ma'lumotlari yuklanmadi",

  tabOverview: 'Umumiy',
  tabPayments: "To'lovlar va cheklar",
  tabTelegram: 'Telegram-bot',
  tabVerifications: "Do'konlar",
  tabModeration: 'Mahsulotlar',
  tabUsers: 'Foydalanuvchilar',
  tabAds: 'Reklama va tariflar',
  tabReports: 'Shikoyatlar',
  tabLedger: 'Moliya',
  tabSettings: 'Sozlamalar va kurslar',
  tabAudit: 'Amallar jurnali',

  kpiUsers: 'Foydalanuvchilar',
  kpiTgVerified: 'TG tasdiqlangan',
  kpiVerifiedStores: "Tasdiqlangan do'konlar",
  kpiPendingBiz: "Do'kon arizalari",
  kpiPendingReceipts: 'Kutilayotgan cheklar',
  kpiAwaitingTransfer: "O'tkazma kutilmoqda",
  kpiPaidRevenue: "To'langan",
  kpiPendingSkus: 'Tekshiruvdagi SKU',
  kpiPendingAds: 'Reklama arizalari',
  kpiOpenReports: 'Ochiq shikoyatlar',

  healthTitle: 'Integratsiyalar va xavfsizlik holati',
  syncRatesBtn: 'Kurslarni yangilash',
  healthRates: 'Valyuta kurslari',
  healthTelegram: 'Telegram-bot',
  healthAlifCard: 'Alif Visa kartasi',
  healthGemini: 'Chek OCR tekshiruvi',
  healthSessionEnv: 'Sessiya kaliti va env',
  configured: 'ULANGAN',
  missing: 'KIRITILMAGAN',
  notConfigured: 'SOZLANMAGAN',
  yes: 'HA',
  no: "YO'Q",
  webhookSecretLabel: 'Webhook siri',
  moderatorsLabel: 'Moderatorlar',
  ocrEnabledLabel: 'OCR yoqilgan',
  advisoryOnly: 'faqat tavsiya',
  envSource: 'ENV DAN',
  ephemeralFallback: 'VAQTINCHALIK KALIT',
  dbOnly: 'FAQAT BAZA',

  searchPayPlaceholder: "BX kodi, do'kon yoki TxID bo'yicha qidirish…",
  filterAll: 'Barchasi',
  colOrder: 'Buyurtma',
  colStore: "Do'kon",
  colExactTjs: 'Summa TJS',
  colRisk: 'Xavf',
  colStatus: 'Holat',
  colInspect: 'Tekshiruv',
  reviewAction: 'Ochish',
  emptyPayments: "Tanlangan filtr bo'yicha to'lov yo'q.",
  closeReviewAria: 'Tekshiruv oynasini yopish',
  noReceiptImage: 'Chek rasmi hali yuklanmagan.',
  expectedExactTjs: 'Kutilayotgan summa',
  ocrExtractedAmount: "OCR bo'yicha summa",
  claimedOcrTxId: 'TxID (ariza / OCR)',
  ownerTelegram: 'Egasi Telegrami',
  receiptSha256: 'Chek SHA-256 xeshi',
  fraudFlagsTitle: 'Antifrod signallari',
  advisoryOcrNote: 'OCR izohi',
  confidenceLabel: 'aniqlik',
  hintsLabel: 'Eslatmalar',
  moderatorNoteOptional: 'Moderator izohi (ixtiyoriy)',
  approveActivate: 'Tasdiqlash va faollashtirish',
  reject: 'Rad etish',
  reviewedByPrefix: 'Tekshirdi',
  viaChannel: 'orqali',
  receiptAlt: 'Chek',

  tgDiagTitle: 'Telegram-bot diagnostikasi',
  tgDiagDesc: 'getMe, getWebhookInfo va polling holati.',
  checkBot: 'Botni tekshirish',
  registerWebhook: "Webhook ro'yxatdan o'tkazish",
  registeringWebhook: 'Ulanmoqda…',
  tgBotIdentity: 'Bot hisobi',
  tgDeliveryMode: 'Ishlash rejimi',
  tgPendingUpdates: 'Navbatdagi xabarlar',
  tgSecretMods: 'Sir / moderatorlar',
  tgOffline: 'OFLAYN',
  tgSecOk: 'SIR: OK',
  tgSecNo: "SIR: YO'Q",
  tgModCount: 'mod.',
  tgWebhookUrlLabel: 'Faol Webhook URL',
  tgSuggestedWebhookLabel: 'Tavsiya etilgan Webhook URL',
  tgBotErrorLabel: 'Bot / webhook xatosi',
  tgPollErrorLabel: 'Polling xatosi',
  tgModeWebhook: 'WEBHOOK',
  tgModePolling: 'POLLING',
  tgModeIdle: 'KUTISH',
  tgModeUnconfigured: 'SOZLANMAGAN',
  tgModeHintIdle:
    "Bot yangilanishlarni olmayapti. «Webhook ro'yxatdan o'tkazish» tugmasini bosing yoki boshqa serverda TELEGRAM_POLLING=false qiling.",
  colUser: 'Foydalanuvchi',
  colPhoneCountry: 'Telefon / mamlakat',
  colUsername: 'Username',
  colAttempts: 'Urinishlar',
  colCreated: 'Yaratilgan',
  colActions: 'Amallar',
  revoke: 'Bekor qilish',
  emptyTgSessions: "Telegram tasdiqlash sessiyalari hali yo'q.",

  colLegalEntity: "Yuridik shaxs / do'kon",
  colRegLocation: 'Roʻyxat № / hudud',
  colOwnerTg: 'Egasi TG',
  colNote: 'Izoh',
  notePlaceholder: 'Izoh…',
  verifyBtn: 'Tasdiqlash',
  suspendBtn: "To'xtatish",
  emptyBusinesses: "Do'kon arizalari hali yo'q.",

  searchProdPlaceholder: "SKU, nom yoki brend bo'yicha qidirish…",
  colSku: 'SKU',
  colProduct: 'Mahsulot',
  colAiNote: 'Tekshiruv / izoh',
  modNotePlaceholder: 'Moderator izohi…',
  approveBtn: 'Tasdiqlash',
  emptyProducts: "Tanlangan filtr bo'yicha mahsulot yo'q.",

  searchUserPlaceholder: "Email yoki ism bo'yicha qidirish…",
  onlySuperAdminNote: "Foydalanuvchi rollarini faqat SUPER_ADMIN o'zgartira oladi.",
  colTelegram: 'Telegram',
  colRegion: 'Hudud',
  colRole: 'Rol',
  colJoined: "Qo'shilgan",
  unverified: 'Tasdiqlanmagan',
  verified: 'Tasdiqlangan',
  emptyUsers: 'Foydalanuvchilar topilmadi.',

  adQueueTitle: 'Reklama joylashtirish arizalari',
  colFormat: 'Format',
  colDates: 'Sanalar',
  colUsd: 'USD',
  activateBtn: 'Faollashtirish',
  emptyAds: "Reklama arizalari hali yo'q.",
  plansEditorTitle: 'Sotuvchi tariflari',
  colCode: 'Tarif',
  colPerMonth: '$/oy',
  colMaxSku: 'Maks. SKU',
  colTrial: 'Sinov (kun)',
  colSave: 'Saqlash',
  saveBtn: 'Saqlash',
  adFormatsEditorTitle: 'Reklama formatlari',
  colFormatId: 'Format',
  colPerDay: '$/kun',
  colSlots: 'Slotlar',

  colTarget: 'Obyekt',
  colReasonDetails: 'Sabab va tafsilotlar',
  colResolutionNote: 'Qaror izohi',
  resolveBtn: 'Hal qilish',
  dismissBtn: 'Rad etish',
  emptyReports: "Shikoyatlar yo'q.",

  paidTotalLabel: "To'langan",
  pendingTotalLabel: 'Kutilmoqda',
  exportCsv: 'CSV eksport',
  colDate: 'Sana',
  colRef: 'Operatsiya ID',
  colType: 'Turi',
  colDescription: 'Tavsif',
  colTjs: 'TJS',
  emptyLedger: "Tanlangan filtr bo'yicha yozuvlar yo'q.",

  ratesCardTitle: 'Valyuta kurslari (Frankfurter v2)',
  sourceLabel: 'Manba',
  syncNow: 'Sinxronlash',
  manualUzsPerTjs: "Qo'lda kurs: 1 TJS uchun UZS",
  manualUsdToTjs: "Qo'lda kurs: 1 USD uchun TJS",
  saveManualRates: "Qo'lda kursni saqlash",
  policiesTitle: 'Moderatsiya va tekshiruv siyosati',
  policyAiModTitle: 'Mahsulotlarni avtomatik tekshirish',
  policyAiModDesc: 'Yangi mahsulotlarni moderator navbatidan oldin tekshirish.',
  policyOcrTitle: 'Chek OCR yordamchisi (avto-tasdiqsiz)',
  policyOcrDesc: 'Moderator uchun TJS summasi, TxID va tahrir belgilarini ajratadi.',
  policyTgReqTitle: 'Majburiy Telegram tasdiqlash (+992 / +998)',
  policyTgReqDesc: 'Sotuvchilarni tekshirishda Telegram raqami bogʻlanganini kuzatish.',

  searchAuditPlaceholder: "Muallif, amal yoki tavsif bo'yicha qidirish…",
  colTimestamp: 'Sana va vaqt',
  colActor: 'Bajargan',
  colAction: 'Amal',
  colSummary: 'Tavsif',
  emptyAudit: 'Jurnal yozuvlari topilmadi.',

  toastWebhookRegistered: "Webhook ro'yxatdan o'tkazildi",
  toastWebhookUpdated: 'Webhook yangilandi.',
  toastWebhookFailed: "Webhook ro'yxatdan o'tmadi",
  toastPaymentUpdated: "To'lov holati yangilandi",
  toastPaymentFailed: "To'lovni tekshirishda xato",
  toastTgRevoked: 'Telegram tasdiqlash bekor qilindi.',
  toastTgRevokeFailed: 'Telegramni bekor qilib boʻlmadi',
  toastBizUpdated: "Do'kon holati yangilandi",
  toastBizFailed: "Do'kon holatini yangilashda xato",
  toastProdUpdated: 'Mahsulot holati yangilandi',
  toastProdFailed: 'Mahsulot moderatsiyasida xato',
  toastRoleUpdated: 'Rol yangilandi',
  toastRoleFailed: "Rolni o'zgartirib bo'lmadi",
  toastAdUpdated: 'Reklama holati yangilandi',
  toastAdFailed: 'Reklamani tekshirishda xato',
  toastPlanSaved: 'Tarif yangilandi.',
  toastPlanFailed: 'Tarifni saqlab boʻlmadi',
  toastAdFmtSaved: 'Reklama formati yangilandi.',
  toastAdFmtFailed: 'Reklama formatini saqlab boʻlmadi',
  toastReportUpdated: 'Shikoyat holati yangilandi',
  toastReportFailed: 'Shikoyatni yangilashda xato',
  toastCsvExported: 'CSV fayli yuklandi.',
  toastCsvFailed: 'CSV eksportda xato',
  toastRatesSynced: 'Valyuta kurslari Frankfurter v2 dan yangilandi.',
  toastRatesSyncFailed: 'Kurslarni yangilashda xato',
  toastSettingsSaved: 'Sozlamalar saqlandi.',
  toastSettingsFailed: 'Sozlamalarni saqlab boʻlmadi',
};

const uzCyrl: AdminStrings = {
  consoleEyebrow: 'Бошқарув панели',
  consoleTitle: 'BAZARX Админ',
  refresh: 'Янгилаш',
  firstRunEyebrow: 'Дастлабки созлаш',
  firstRunTitle: 'Биринчи администраторни яратинг',
  firstRunDesc:
    'Базада ҳали администратор йўқ (ёки сервер созламаларида ADMIN_EMAIL ва ADMIN_PASSCODE ни белгиланг). Дўконлар, тўловлар, тарифлар ва журнални бошқариш учун SUPER_ADMIN ҳисобини яратинг.',
  adminNamePlaceholder: 'Администратор исми',
  adminEmailPlaceholder: 'Администратор emailи',
  adminPassPlaceholder: 'Парол (камида 8 белги)',
  initSuperAdmin: 'SUPER_ADMIN яратиш',
  setupSuccess: 'SUPER_ADMIN ҳисоби яратилди.',
  setupFailed: 'Созлаш амалга ошмади',
  accessDeniedTitle: 'Администратор рухсати талаб қилинади',
  accessDeniedDesc:
    'Дўконларни текшириш, чеклар, роллар ва платформа созламаларини бошқариш учун администратор ҳисоби билан киринг.',
  signIn: 'Кириш',
  adminLoadFailed: 'Админ маълумотлари юкланмади',

  tabOverview: 'Умумий',
  tabPayments: 'Тўловлар ва чеклар',
  tabTelegram: 'Telegram-бот',
  tabVerifications: 'Дўконлар',
  tabModeration: 'Маҳсулотлар',
  tabUsers: 'Фойдаланувчилар',
  tabAds: 'Реклама ва тарифлар',
  tabReports: 'Шикоятлар',
  tabLedger: 'Молия',
  tabSettings: 'Созламалар ва курслар',
  tabAudit: 'Амаллар журнали',

  kpiUsers: 'Фойдаланувчилар',
  kpiTgVerified: 'TG тасдиқланган',
  kpiVerifiedStores: 'Тасдиқланган дўконлар',
  kpiPendingBiz: 'Дўкон аризалари',
  kpiPendingReceipts: 'Кутилаётган чеклар',
  kpiAwaitingTransfer: 'Ўтказма кутилмоқда',
  kpiPaidRevenue: 'Тўланган',
  kpiPendingSkus: 'Текширувдаги SKU',
  kpiPendingAds: 'Реклама аризалари',
  kpiOpenReports: 'Очиқ шикоятлар',

  healthTitle: 'Интеграциялар ва хавфсизлик ҳолати',
  syncRatesBtn: 'Курсларни янгилаш',
  healthRates: 'Валюта курслари',
  healthTelegram: 'Telegram-бот',
  healthAlifCard: 'Alif Visa картаси',
  healthGemini: 'Чек OCR текшируви',
  healthSessionEnv: 'Сессия калити ва env',
  configured: 'УЛАНГАН',
  missing: 'КИРИТИЛМАГАН',
  notConfigured: 'СОЗЛАНМАГАН',
  yes: 'ҲА',
  no: 'ЙЎҚ',
  webhookSecretLabel: 'Webhook сири',
  moderatorsLabel: 'Модераторлар',
  ocrEnabledLabel: 'OCR ёқилган',
  advisoryOnly: 'фақат тавсия',
  envSource: 'ENV ДАН',
  ephemeralFallback: 'ВАҚТИНЧАЛИК КАЛИТ',
  dbOnly: 'ФАҚАТ БАЗА',

  searchPayPlaceholder: 'BX коди, дўкон ёки TxID бўйича қидириш…',
  filterAll: 'Барчаси',
  colOrder: 'Буюртма',
  colStore: 'Дўкон',
  colExactTjs: 'Сумма TJS',
  colRisk: 'Хавф',
  colStatus: 'Ҳолат',
  colInspect: 'Текширув',
  reviewAction: 'Очиш',
  emptyPayments: 'Танланган филтр бўйича тўлов йўқ.',
  closeReviewAria: 'Текширув ойнасини ёпиш',
  noReceiptImage: 'Чек расми ҳали юкланмаган.',
  expectedExactTjs: 'Кутилаётган сумма',
  ocrExtractedAmount: 'OCR бўйича сумма',
  claimedOcrTxId: 'TxID (ариза / OCR)',
  ownerTelegram: 'Эгаси Telegramи',
  receiptSha256: 'Чек SHA-256 хеши',
  fraudFlagsTitle: 'Антифрод сигналлари',
  advisoryOcrNote: 'OCR изоҳи',
  confidenceLabel: 'аниқлик',
  hintsLabel: 'Эслатмалар',
  moderatorNoteOptional: 'Модератор изоҳи (ихтиёрий)',
  approveActivate: 'Тасдиқлаш ва фаоллаштириш',
  reject: 'Рад этиш',
  reviewedByPrefix: 'Текширди',
  viaChannel: 'орқали',
  receiptAlt: 'Чек',

  tgDiagTitle: 'Telegram-бот диагностикаси',
  tgDiagDesc: 'getMe, getWebhookInfo ва polling ҳолати.',
  checkBot: 'Ботни текшириш',
  registerWebhook: 'Webhook рўйхатдан ўтказиш',
  registeringWebhook: 'Уланмоқда…',
  tgBotIdentity: 'Бот ҳисоби',
  tgDeliveryMode: 'Ишлаш режими',
  tgPendingUpdates: 'Навбатдаги хабарлар',
  tgSecretMods: 'Сир / модераторлар',
  tgOffline: 'ОФЛАЙН',
  tgSecOk: 'СИР: OK',
  tgSecNo: 'СИР: ЙЎҚ',
  tgModCount: 'мод.',
  tgWebhookUrlLabel: 'Фаол Webhook URL',
  tgSuggestedWebhookLabel: 'Тавсия этилган Webhook URL',
  tgBotErrorLabel: 'Бот / webhook хатоси',
  tgPollErrorLabel: 'Polling хатоси',
  tgModeWebhook: 'WEBHOOK',
  tgModePolling: 'POLLING',
  tgModeIdle: 'КУТИШ',
  tgModeUnconfigured: 'СОЗЛАНМАГАН',
  tgModeHintIdle:
    'Бот янгиланишларни олмаяпти. «Webhook рўйхатдан ўтказиш» тугмасини босинг ёки бошқа серверда TELEGRAM_POLLING=false қилинг.',
  colUser: 'Фойдаланувчи',
  colPhoneCountry: 'Телефон / мамлакат',
  colUsername: 'Username',
  colAttempts: 'Уринишлар',
  colCreated: 'Яратилган',
  colActions: 'Амаллар',
  revoke: 'Бекор қилиш',
  emptyTgSessions: 'Telegram тасдиқлаш сессиялари ҳали йўқ.',

  colLegalEntity: 'Юридик шахс / дўкон',
  colRegLocation: 'Рўйхат № / ҳудуд',
  colOwnerTg: 'Эгаси TG',
  colNote: 'Изоҳ',
  notePlaceholder: 'Изоҳ…',
  verifyBtn: 'Тасдиқлаш',
  suspendBtn: 'Тўхтатиш',
  emptyBusinesses: 'Дўкон аризалари ҳали йўқ.',

  searchProdPlaceholder: 'SKU, ном ёки бренд бўйича қидириш…',
  colSku: 'SKU',
  colProduct: 'Маҳсулот',
  colAiNote: 'Текширув / изоҳ',
  modNotePlaceholder: 'Модератор изоҳи…',
  approveBtn: 'Тасдиқлаш',
  emptyProducts: 'Танланган филтр бўйича маҳсулот йўқ.',

  searchUserPlaceholder: 'Email ёки исм бўйича қидириш…',
  onlySuperAdminNote: 'Фойдаланувчи ролларини фақат SUPER_ADMIN ўзгартира олади.',
  colTelegram: 'Telegram',
  colRegion: 'Ҳудуд',
  colRole: 'Рол',
  colJoined: 'Қўшилган',
  unverified: 'Тасдиқланмаган',
  verified: 'Тасдиқланган',
  emptyUsers: 'Фойдаланувчилар топилмади.',

  adQueueTitle: 'Реклама жойлаштириш аризалари',
  colFormat: 'Формат',
  colDates: 'Саналар',
  colUsd: 'USD',
  activateBtn: 'Фаоллаштириш',
  emptyAds: 'Реклама аризалари ҳали йўқ.',
  plansEditorTitle: 'Сотувчи тарифлари',
  colCode: 'Тариф',
  colPerMonth: '$/ой',
  colMaxSku: 'Макс. SKU',
  colTrial: 'Синов (кун)',
  colSave: 'Сақлаш',
  saveBtn: 'Сақлаш',
  adFormatsEditorTitle: 'Реклама форматлари',
  colFormatId: 'Формат',
  colPerDay: '$/кун',
  colSlots: 'Слотлар',

  colTarget: 'Объект',
  colReasonDetails: 'Сабаб ва тафсилотлар',
  colResolutionNote: 'Қарор изоҳи',
  resolveBtn: 'Ҳал қилиш',
  dismissBtn: 'Рад этиш',
  emptyReports: 'Шикоятлар йўқ.',

  paidTotalLabel: 'Тўланган',
  pendingTotalLabel: 'Кутилмоқда',
  exportCsv: 'CSV экспорт',
  colDate: 'Сана',
  colRef: 'Операция ID',
  colType: 'Тури',
  colDescription: 'Тавсиф',
  colTjs: 'TJS',
  emptyLedger: 'Танланган филтр бўйича ёзувлар йўқ.',

  ratesCardTitle: 'Валюта курслари (Frankfurter v2)',
  sourceLabel: 'Манба',
  syncNow: 'Синхронлаш',
  manualUzsPerTjs: 'Қўлда курс: 1 TJS учун UZS',
  manualUsdToTjs: 'Қўлда курс: 1 USD учун TJS',
  saveManualRates: 'Қўлда курсни сақлаш',
  policiesTitle: 'Модерация ва текширув сиёсати',
  policyAiModTitle: 'Маҳсулотларни автоматик текшириш',
  policyAiModDesc: 'Янги маҳсулотларни модератор навбатидан олдин текшириш.',
  policyOcrTitle: 'Чек OCR ёрдамчиси (авто-тасдиқсиз)',
  policyOcrDesc: 'Модератор учун TJS суммаси, TxID ва таҳрир белгиларини ажратади.',
  policyTgReqTitle: 'Мажбурий Telegram тасдиқлаш (+992 / +998)',
  policyTgReqDesc: 'Сотувчиларни текширишда Telegram рақами боғланганини кузатиш.',

  searchAuditPlaceholder: 'Муаллиф, амал ёки тавсиф бўйича қидириш…',
  colTimestamp: 'Сана ва вақт',
  colActor: 'Бажарган',
  colAction: 'Амал',
  colSummary: 'Тавсиф',
  emptyAudit: 'Журнал ёзувлари топилмади.',

  toastWebhookRegistered: 'Webhook рўйхатдан ўтказилди',
  toastWebhookUpdated: 'Webhook янгиланди.',
  toastWebhookFailed: 'Webhook рўйхатдан ўтмади',
  toastPaymentUpdated: 'Тўлов ҳолати янгиланди',
  toastPaymentFailed: 'Тўловни текширишда хато',
  toastTgRevoked: 'Telegram тасдиқлаш бекор қилинди.',
  toastTgRevokeFailed: 'Telegramни бекор қилиб бўлмади',
  toastBizUpdated: 'Дўкон ҳолати янгиланди',
  toastBizFailed: 'Дўкон ҳолатини янгилашда хато',
  toastProdUpdated: 'Маҳсулот ҳолати янгиланди',
  toastProdFailed: 'Маҳсулот модерациясида хато',
  toastRoleUpdated: 'Рол янгиланди',
  toastRoleFailed: 'Ролни ўзгартириб бўлмади',
  toastAdUpdated: 'Реклама ҳолати янгиланди',
  toastAdFailed: 'Рекламани текширишда хато',
  toastPlanSaved: 'Тариф янгиланди.',
  toastPlanFailed: 'Тарифни сақлаб бўлмади',
  toastAdFmtSaved: 'Реклама формати янгиланди.',
  toastAdFmtFailed: 'Реклама форматини сақлаб бўлмади',
  toastReportUpdated: 'Шикоят ҳолати янгиланди',
  toastReportFailed: 'Шикоятни янгилашда хато',
  toastCsvExported: 'CSV файли юкланди.',
  toastCsvFailed: 'CSV экспортда хато',
  toastRatesSynced: 'Валюта курслари Frankfurter v2 дан янгиланди.',
  toastRatesSyncFailed: 'Курсларни янгилашда хато',
  toastSettingsSaved: 'Созламалар сақланди.',
  toastSettingsFailed: 'Созламаларни сақлаб бўлмади',
};

const en: AdminStrings = {
  consoleEyebrow: 'Operations Console',
  consoleTitle: 'BAZARX Admin',
  refresh: 'Refresh',
  firstRunEyebrow: 'First-Run Setup',
  firstRunTitle: 'Create Initial Admin Account',
  firstRunDesc:
    'No administrator exists yet (or configure ADMIN_EMAIL and ADMIN_PASSCODE in server environment variables). Create the initial SUPER_ADMIN account to manage verification, moderation, receipts, pricing, and audit logs.',
  adminNamePlaceholder: 'Admin name',
  adminEmailPlaceholder: 'Admin email',
  adminPassPlaceholder: 'Password (min 8 chars)',
  initSuperAdmin: 'Initialize SUPER_ADMIN',
  setupSuccess: 'Initial SUPER_ADMIN account created.',
  setupFailed: 'Setup failed',
  accessDeniedTitle: 'Admin Access Required',
  accessDeniedDesc:
    'Sign in with an administrator account to access verification, receipt moderation, RBAC, and platform configuration.',
  signIn: 'Sign in',
  adminLoadFailed: 'Admin load failed',

  tabOverview: 'Overview',
  tabPayments: 'Payments & Receipts',
  tabTelegram: 'Telegram Bot',
  tabVerifications: 'Businesses',
  tabModeration: 'Products',
  tabUsers: 'Users & Roles',
  tabAds: 'Ads & Pricing',
  tabReports: 'Reports',
  tabLedger: 'Ledger',
  tabSettings: 'Settings & Rates',
  tabAudit: 'Audit Logs',

  kpiUsers: 'Users',
  kpiTgVerified: 'TG Verified',
  kpiVerifiedStores: 'Verified Stores',
  kpiPendingBiz: 'Pending Biz',
  kpiPendingReceipts: 'Pending Receipts',
  kpiAwaitingTransfer: 'Awaiting Transfer',
  kpiPaidRevenue: 'Paid Revenue',
  kpiPendingSkus: 'Pending SKUs',
  kpiPendingAds: 'Pending Ads',
  kpiOpenReports: 'Open Reports',

  healthTitle: 'Integration & Security Health',
  syncRatesBtn: 'Sync Rates',
  healthRates: 'Exchange Rates',
  healthTelegram: 'Telegram Bot',
  healthAlifCard: 'Alif Visa Card',
  healthGemini: 'Gemini Vision OCR',
  healthSessionEnv: 'Session Secret & Admin Env',
  configured: 'CONFIGURED',
  missing: 'MISSING',
  notConfigured: 'NOT CONFIGURED',
  yes: 'YES',
  no: 'NO',
  webhookSecretLabel: 'Webhook secret',
  moderatorsLabel: 'Moderators',
  ocrEnabledLabel: 'OCR enabled',
  advisoryOnly: 'advisory only',
  envSource: 'ENV',
  ephemeralFallback: 'EPHEMERAL FALLBACK',
  dbOnly: 'DB ONLY',

  searchPayPlaceholder: 'Search BX code, store, or TxID…',
  filterAll: 'All',
  colOrder: 'Order',
  colStore: 'Store',
  colExactTjs: 'Exact TJS',
  colRisk: 'Risk',
  colStatus: 'Status',
  colInspect: 'Inspect',
  reviewAction: 'Review',
  emptyPayments: 'No payment orders match this filter.',
  closeReviewAria: 'Close review panel',
  noReceiptImage: 'No receipt image submitted yet.',
  expectedExactTjs: 'Expected exact TJS',
  ocrExtractedAmount: 'OCR extracted amount',
  claimedOcrTxId: 'Claimed / OCR TxID',
  ownerTelegram: 'Owner Telegram',
  receiptSha256: 'Receipt SHA-256',
  fraudFlagsTitle: 'Anti-Fraud Flags',
  advisoryOcrNote: 'Advisory OCR Note',
  confidenceLabel: 'confidence',
  hintsLabel: 'Hints',
  moderatorNoteOptional: 'Moderator review note (optional)',
  approveActivate: 'Approve & Activate',
  reject: 'Reject',
  reviewedByPrefix: 'Reviewed by',
  viaChannel: 'via',
  receiptAlt: 'Receipt',

  tgDiagTitle: 'Telegram Bot Diagnostics',
  tgDiagDesc: 'Live status from getMe, getWebhookInfo, and polling loop.',
  checkBot: 'Check Bot',
  registerWebhook: 'Register Webhook',
  registeringWebhook: 'Registering…',
  tgBotIdentity: 'Bot Identity',
  tgDeliveryMode: 'Delivery Mode',
  tgPendingUpdates: 'Pending Updates',
  tgSecretMods: 'Secret / Mods',
  tgOffline: 'OFFLINE',
  tgSecOk: 'SEC: OK',
  tgSecNo: 'SEC: NO',
  tgModCount: 'mod',
  tgWebhookUrlLabel: 'Active Webhook URL',
  tgSuggestedWebhookLabel: 'Suggested Webhook URL',
  tgBotErrorLabel: 'Webhook / Bot error',
  tgPollErrorLabel: 'Poll error',
  tgModeWebhook: 'WEBHOOK',
  tgModePolling: 'POLLING',
  tgModeIdle: 'IDLE',
  tgModeUnconfigured: 'UNCONFIGURED',
  tgModeHintIdle:
    'The bot is not receiving updates. Click "Register Webhook" or set TELEGRAM_POLLING=false on any duplicate server.',
  colUser: 'User',
  colPhoneCountry: 'Phone / Country',
  colUsername: 'Username',
  colAttempts: 'Attempts',
  colCreated: 'Created',
  colActions: 'Actions',
  revoke: 'Revoke',
  emptyTgSessions: 'No Telegram verification sessions recorded yet.',

  colLegalEntity: 'Legal Entity',
  colRegLocation: 'Reg # / Location',
  colOwnerTg: 'Owner TG',
  colNote: 'Note',
  notePlaceholder: 'Note…',
  verifyBtn: 'Verify',
  suspendBtn: 'Suspend',
  emptyBusinesses: 'No business verification requests yet.',

  searchProdPlaceholder: 'Search SKU, title, or brand…',
  colSku: 'SKU',
  colProduct: 'Product',
  colAiNote: 'AI / Note',
  modNotePlaceholder: 'Moderator note…',
  approveBtn: 'Approve',
  emptyProducts: 'No products match this filter.',

  searchUserPlaceholder: 'Search user email or name…',
  onlySuperAdminNote: 'Only SUPER_ADMIN can modify user roles.',
  colTelegram: 'Telegram',
  colRegion: 'Region',
  colRole: 'Role',
  colJoined: 'Joined',
  unverified: 'UNVERIFIED',
  verified: 'VERIFIED',
  emptyUsers: 'No users found.',

  adQueueTitle: 'Ad Booking Queue',
  colFormat: 'Format',
  colDates: 'Dates',
  colUsd: 'USD',
  activateBtn: 'Activate',
  emptyAds: 'No ad bookings yet.',
  plansEditorTitle: 'Subscription Plans',
  colCode: 'Code',
  colPerMonth: '$/mo',
  colMaxSku: 'Max SKU',
  colTrial: 'Trial (days)',
  colSave: 'Save',
  saveBtn: 'Save',
  adFormatsEditorTitle: 'Ad Formats',
  colFormatId: 'Format ID',
  colPerDay: '$/day',
  colSlots: 'Slots',

  colTarget: 'Target',
  colReasonDetails: 'Reason & Details',
  colResolutionNote: 'Resolution Note',
  resolveBtn: 'Resolve',
  dismissBtn: 'Dismiss',
  emptyReports: 'No reports filed.',

  paidTotalLabel: 'Paid',
  pendingTotalLabel: 'Pending',
  exportCsv: 'Export CSV',
  colDate: 'Date',
  colRef: 'Ref',
  colType: 'Type',
  colDescription: 'Description',
  colTjs: 'TJS',
  emptyLedger: 'No ledger entries match this filter.',

  ratesCardTitle: 'Live Exchange Rates (Frankfurter v2)',
  sourceLabel: 'Source',
  syncNow: 'Sync Now',
  manualUzsPerTjs: 'Manual UZS per 1 TJS',
  manualUsdToTjs: 'Manual USD to TJS',
  saveManualRates: 'Save Manual Fallback Override',
  policiesTitle: 'Moderation & Verification Policies',
  policyAiModTitle: 'Gemini AI Product Listing Moderation',
  policyAiModDesc: 'Screen newly submitted product listings via Gemini before queuing.',
  policyOcrTitle: 'Gemini Vision Receipt OCR (advisory only)',
  policyOcrDesc: 'Extract TJS amount, TxID, and manipulation hints for moderators. Never auto-approves.',
  policyTgReqTitle: 'Require Telegram Verification (+992 / +998)',
  policyTgReqDesc: 'Policy flag tracked for seller verification workflows.',

  searchAuditPlaceholder: 'Search actor, action, or summary…',
  colTimestamp: 'Timestamp',
  colActor: 'Actor',
  colAction: 'Action',
  colSummary: 'Summary',
  emptyAudit: 'No audit log entries found.',

  toastWebhookRegistered: 'Webhook registered',
  toastWebhookUpdated: 'Webhook updated.',
  toastWebhookFailed: 'Webhook registration failed',
  toastPaymentUpdated: 'Payment order updated',
  toastPaymentFailed: 'Payment review failed',
  toastTgRevoked: 'Telegram verification revoked.',
  toastTgRevokeFailed: 'Failed to revoke Telegram',
  toastBizUpdated: 'Business status updated',
  toastBizFailed: 'Verification update failed',
  toastProdUpdated: 'Product status updated',
  toastProdFailed: 'Moderation update failed',
  toastRoleUpdated: 'Role updated',
  toastRoleFailed: 'Role update failed',
  toastAdUpdated: 'Ad booking updated',
  toastAdFailed: 'Ad review failed',
  toastPlanSaved: 'Plan pricing updated.',
  toastPlanFailed: 'Failed to save plan',
  toastAdFmtSaved: 'Ad format updated.',
  toastAdFmtFailed: 'Failed to save ad format',
  toastReportUpdated: 'Report updated',
  toastReportFailed: 'Report update failed',
  toastCsvExported: 'Ledger CSV exported.',
  toastCsvFailed: 'Export failed',
  toastRatesSynced: 'Synced live rates from Frankfurter v2.',
  toastRatesSyncFailed: 'Rate sync failed',
  toastSettingsSaved: 'Settings saved.',
  toastSettingsFailed: 'Failed to save settings',
};

const ADMIN_DICT: Record<Locale, AdminStrings> = {
  ru,
  tg,
  'uz-Latn': uzLatn,
  'uz-Cyrl': uzCyrl,
  en,
};

const STATUS_LABELS: Record<Locale, Record<string, string>> = {
  ru: {
    AWAITING_REVIEW: 'На проверке',
    AWAITING_TRANSFER: 'Ожидает перевода',
    APPROVED: 'Одобрен',
    REJECTED: 'Отклонён',
    VERIFIED: 'Подтверждён',
    UNVERIFIED: 'Не подтверждён',
    PENDING: 'В ожидании',
    PENDING_VERIFICATION: 'На проверке',
    PENDING_MANUAL_REVIEW: 'На ручной проверке',
    PENDING_AI_REVIEW: 'Автопроверка',
    PENDING_BOT: 'Ожидает бота',
    OTP_SENT: 'Код отправлен',
    SUSPENDED: 'Приостановлен',
    ACTIVE: 'Активен',
    PAID: 'Оплачено',
    OPEN: 'Открыта',
    RESOLVED: 'Решена',
    DISMISSED: 'Отклонена',
    EXPIRED: 'Истёк',
    SUBSCRIPTION: 'Подписка',
    AD_BOOKING: 'Реклама',
  },
  tg: {
    AWAITING_REVIEW: 'Дар санҷиш',
    AWAITING_TRANSFER: 'Интизори интиқол',
    APPROVED: 'Тасдиқшуда',
    REJECTED: 'Радшуда',
    VERIFIED: 'Тасдиқшуда',
    UNVERIFIED: 'Тасдиқнашуда',
    PENDING: 'Дар интизорӣ',
    PENDING_VERIFICATION: 'Дар санҷиш',
    PENDING_MANUAL_REVIEW: 'Санҷиши дастӣ',
    PENDING_AI_REVIEW: 'Санҷиши худкор',
    PENDING_BOT: 'Интизори бот',
    OTP_SENT: 'Рамз фиристода шуд',
    SUSPENDED: 'Боздошташуда',
    ACTIVE: 'Фаъол',
    PAID: 'Пардохтшуда',
    OPEN: 'Кушод',
    RESOLVED: 'Ҳалшуда',
    DISMISSED: 'Радшуда',
    EXPIRED: 'Муҳлаташ гузашта',
    SUBSCRIPTION: 'Обуна',
    AD_BOOKING: 'Реклама',
  },
  'uz-Latn': {
    AWAITING_REVIEW: 'Tekshiruvda',
    AWAITING_TRANSFER: "O'tkazma kutilmoqda",
    APPROVED: 'Tasdiqlangan',
    REJECTED: 'Rad etilgan',
    VERIFIED: 'Tasdiqlangan',
    UNVERIFIED: 'Tasdiqlanmagan',
    PENDING: 'Kutilmoqda',
    PENDING_VERIFICATION: 'Tekshiruvda',
    PENDING_MANUAL_REVIEW: "Qo'lda tekshiruv",
    PENDING_AI_REVIEW: 'Avto-tekshiruv',
    PENDING_BOT: 'Bot kutilmoqda',
    OTP_SENT: 'Kod yuborildi',
    SUSPENDED: "To'xtatilgan",
    ACTIVE: 'Faol',
    PAID: "To'langan",
    OPEN: 'Ochiq',
    RESOLVED: 'Hal qilingan',
    DISMISSED: 'Rad etilgan',
    EXPIRED: 'Muddati tugagan',
    SUBSCRIPTION: 'Obuna',
    AD_BOOKING: 'Reklama',
  },
  'uz-Cyrl': {
    AWAITING_REVIEW: 'Текширувда',
    AWAITING_TRANSFER: 'Ўтказма кутилмоқда',
    APPROVED: 'Тасдиқланган',
    REJECTED: 'Рад этилган',
    VERIFIED: 'Тасдиқланган',
    UNVERIFIED: 'Тасдиқланмаган',
    PENDING: 'Кутилмоқда',
    PENDING_VERIFICATION: 'Текширувда',
    PENDING_MANUAL_REVIEW: 'Қўлда текширув',
    PENDING_AI_REVIEW: 'Авто-текширув',
    PENDING_BOT: 'Бот кутилмоқда',
    OTP_SENT: 'Код юборилди',
    SUSPENDED: 'Тўхтатилган',
    ACTIVE: 'Фаол',
    PAID: 'Тўланган',
    OPEN: 'Очиқ',
    RESOLVED: 'Ҳал қилинган',
    DISMISSED: 'Рад этилган',
    EXPIRED: 'Муддати тугаган',
    SUBSCRIPTION: 'Обуна',
    AD_BOOKING: 'Реклама',
  },
  en: {
    AWAITING_REVIEW: 'Awaiting Review',
    AWAITING_TRANSFER: 'Awaiting Transfer',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    VERIFIED: 'Verified',
    UNVERIFIED: 'Unverified',
    PENDING: 'Pending',
    PENDING_VERIFICATION: 'Pending Verification',
    PENDING_MANUAL_REVIEW: 'Manual Review',
    PENDING_AI_REVIEW: 'AI Review',
    PENDING_BOT: 'Awaiting Bot',
    OTP_SENT: 'OTP Sent',
    SUSPENDED: 'Suspended',
    ACTIVE: 'Active',
    PAID: 'Paid',
    OPEN: 'Open',
    RESOLVED: 'Resolved',
    DISMISSED: 'Dismissed',
    EXPIRED: 'Expired',
    SUBSCRIPTION: 'Subscription',
    AD_BOOKING: 'Ad Booking',
  },
};

const ROLE_LABELS: Record<Locale, Record<string, string>> = {
  ru: {
    BUYER: 'Покупатель',
    SELLER: 'Продавец',
    MODERATOR: 'Модератор',
    FINANCE: 'Финансы',
    SUPPORT: 'Поддержка',
    ANALYST: 'Аналитик',
    ADMIN: 'Администратор',
    SUPER_ADMIN: 'Супер-админ',
  },
  tg: {
    BUYER: 'Харидор',
    SELLER: 'Фурӯшанда',
    MODERATOR: 'Модератор',
    FINANCE: 'Молия',
    SUPPORT: 'Дастгирӣ',
    ANALYST: 'Таҳлилгар',
    ADMIN: 'Администратор',
    SUPER_ADMIN: 'Супер-админ',
  },
  'uz-Latn': {
    BUYER: 'Xaridor',
    SELLER: 'Sotuvchi',
    MODERATOR: 'Moderator',
    FINANCE: 'Moliya',
    SUPPORT: "Qo'llab-quvvatlash",
    ANALYST: 'Tahlilchi',
    ADMIN: 'Administrator',
    SUPER_ADMIN: 'Super-admin',
  },
  'uz-Cyrl': {
    BUYER: 'Харидор',
    SELLER: 'Сотувчи',
    MODERATOR: 'Модератор',
    FINANCE: 'Молия',
    SUPPORT: 'Қўллаб-қувватлаш',
    ANALYST: 'Таҳлилчи',
    ADMIN: 'Администратор',
    SUPER_ADMIN: 'Супер-админ',
  },
  en: {
    BUYER: 'Buyer',
    SELLER: 'Seller',
    MODERATOR: 'Moderator',
    FINANCE: 'Finance',
    SUPPORT: 'Support',
    ANALYST: 'Analyst',
    ADMIN: 'Admin',
    SUPER_ADMIN: 'Super Admin',
  },
};

export function getAdminStrings(locale: Locale): AdminStrings {
  return ADMIN_DICT[locale] || ADMIN_DICT.ru;
}

export function adminStatusLabel(locale: Locale, status: string): string {
  return STATUS_LABELS[locale]?.[status] || STATUS_LABELS.ru[status] || status;
}

export function adminRoleLabel(locale: Locale, role: string): string {
  return ROLE_LABELS[locale]?.[role] || ROLE_LABELS.ru[role] || role;
}
