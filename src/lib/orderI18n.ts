import type { Locale } from './types';

export type OrderKey =
  | 'citySearchPlaceholder'
  | 'citySelectPlaceholder'
  | 'cityNoMatches'
  | 'allCitiesLabel'
  | 'deliveryTitle'
  | 'deliveryDesc'
  | 'deliveryAllTj'
  | 'deliveryAllUz'
  | 'deliveryAllBoth'
  | 'deliveryNoteLabel'
  | 'deliveryNotePlaceholder'
  | 'deliveryShownLabel'
  | 'deliveryNotSpecified'
  | 'deliverySelectedCount'
  | 'clearSelection'
  | 'doneBtn'
  | 'orderBoxTitle'
  | 'orderQtyLabel'
  | 'orderCityLabel'
  | 'orderCommentLabel'
  | 'orderCommentPlaceholder'
  | 'orderTotalLabel'
  | 'orderCopyBtn'
  | 'orderCopiedToast'
  | 'orderSocialCopiedToast'
  | 'orderCodeLabel'
  | 'skuCopyHint'
  | 'skuCopiedToast'
  | 'orderMatchedBadge'
  | 'orderPreviewToggle'
  | 'sellerTabOrders'
  | 'sellerOrdersTitle'
  | 'sellerOrdersEmpty'
  | 'orderStatusNew'
  | 'orderStatusContacted'
  | 'orderStatusConfirmed'
  | 'orderStatusCompleted'
  | 'orderStatusCancelled'
  | 'cityAndDeliveryTitle'
  | 'orderLookupHint';

const ORDER_DICT: Record<Locale, Record<OrderKey, string>> = {
  ru: {
    citySearchPlaceholder: 'Поиск города или района...',
    citySelectPlaceholder: 'Выберите город',
    cityNoMatches: 'Город не найден',
    allCitiesLabel: 'Все города',
    deliveryTitle: 'Куда доставляете заказы',
    deliveryDesc: 'Отметьте города доставки, чтобы покупатели видели, привезёте ли вы товар к ним.',
    deliveryAllTj: 'Весь Таджикистан',
    deliveryAllUz: 'Весь Узбекистан',
    deliveryAllBoth: 'Обе страны (TJ + UZ)',
    deliveryNoteLabel: 'Условия доставки',
    deliveryNotePlaceholder: 'Например: по городу 1–3 часа, в регионы 1–2 дня',
    deliveryShownLabel: 'Доставка',
    deliveryNotSpecified: 'Уточняйте у продавца',
    deliverySelectedCount: 'Выбрано городов',
    clearSelection: 'Сбросить',
    doneBtn: 'Готово',
    orderBoxTitle: 'Быстрый заказ',
    orderQtyLabel: 'Количество',
    orderCityLabel: 'Город доставки',
    orderCommentLabel: 'Комментарий (цвет, размер, время)',
    orderCommentPlaceholder: 'Например: чёрный, размер M, доставка завтра',
    orderTotalLabel: 'Итого',
    orderCopyBtn: 'Скопировать текст заказа',
    orderCopiedToast: 'Заказ и артикул скопированы',
    orderSocialCopiedToast: 'Текст заказа скопирован — просто вставьте в чат!',
    orderCodeLabel: 'Код заказа',
    skuCopyHint: 'Скопировать артикул',
    skuCopiedToast: 'Артикул скопирован',
    orderMatchedBadge: 'Найден заказ по коду',
    orderPreviewToggle: 'Показать текст сообщения',
    sellerTabOrders: 'Заказы',
    sellerOrdersTitle: 'Заявки и коды заказов покупателей',
    sellerOrdersEmpty: 'Пока нет заявок. Когда покупатели нажмут «Заказать / Написать», здесь появятся их коды заказов.',
    orderStatusNew: 'Новая',
    orderStatusContacted: 'Связались',
    orderStatusConfirmed: 'Подтверждена',
    orderStatusCompleted: 'Выполнена',
    orderStatusCancelled: 'Отменена',
    cityAndDeliveryTitle: 'Город магазина и доставка',
    orderLookupHint: 'Можно искать по названию, артикулу товара или коду заказа (BX-XXXXXX)',
  },
  tg: {
    citySearchPlaceholder: 'Ҷустуҷӯи шаҳр ё ноҳия...',
    citySelectPlaceholder: 'Шаҳрро интихоб кунед',
    cityNoMatches: 'Шаҳр ёфт нашуд',
    allCitiesLabel: 'Ҳамаи шаҳрҳо',
    deliveryTitle: 'Ба кадом шаҳрҳо мерасонед',
    deliveryDesc: 'Шаҳрҳои интиқолро интихоб кунед, то харидорон донанд, ки мол ба онҳо мерасад.',
    deliveryAllTj: 'Тамоми Тоҷикистон',
    deliveryAllUz: 'Тамоми Ӯзбекистон',
    deliveryAllBoth: 'Ҳарду кишвар (TJ + UZ)',
    deliveryNoteLabel: 'Шартҳои интиқол',
    deliveryNotePlaceholder: 'Масалан: дар шаҳр 1–3 соат, ба ноҳияҳо 1–2 рӯз',
    deliveryShownLabel: 'Интиқол',
    deliveryNotSpecified: 'Бо фурӯшанда мувофиқа кунед',
    deliverySelectedCount: 'Шаҳрҳои интихобшуда',
    clearSelection: 'Тоза кардан',
    doneBtn: 'Тайёр',
    orderBoxTitle: 'Фармоиши зуд',
    orderQtyLabel: 'Миқдор',
    orderCityLabel: 'Шаҳри интиқол',
    orderCommentLabel: 'Эзоҳ (ранг, андоза, вақт)',
    orderCommentPlaceholder: 'Масалан: сиёҳ, андозаи M, фардо',
    orderTotalLabel: 'Ҷамъ',
    orderCopyBtn: 'Нусхаи матни фармоиш',
    orderCopiedToast: 'Фармоиш ва артикул нусха шуд',
    orderSocialCopiedToast: 'Матни фармоиш нусха шуд — дар чат гузоред!',
    orderCodeLabel: 'Коди фармоиш',
    skuCopyHint: 'Нусхаи артикул',
    skuCopiedToast: 'Артикул нусха шуд',
    orderMatchedBadge: 'Фармоиш бо код ёфт шуд',
    orderPreviewToggle: 'Дидани матни паём',
    sellerTabOrders: 'Фармоишҳо',
    sellerOrdersTitle: 'Дархостҳо ва кодҳои фармоиш',
    sellerOrdersEmpty: 'Ҳоло дархост нест. Вақте харидорон тугмаи тамосро мепаранд, ин ҷо нишон дода мешаванд.',
    orderStatusNew: 'Нав',
    orderStatusContacted: 'Тамос гирифта шуд',
    orderStatusConfirmed: 'Тасдиқшуда',
    orderStatusCompleted: 'Иҷрошуда',
    orderStatusCancelled: 'Бекоршуда',
    cityAndDeliveryTitle: 'Шаҳри мағоза ва интиқол',
    orderLookupHint: 'Аз рӯи ном, артикули мол ё коди фармоиш (BX-XXXXXX) ҷустуҷӯ кунед',
  },
  'uz-Latn': {
    citySearchPlaceholder: 'Shahar yoki tuman qidirish...',
    citySelectPlaceholder: 'Shaharni tanlang',
    cityNoMatches: 'Shahar topilmadi',
    allCitiesLabel: 'Barcha shaharlar',
    deliveryTitle: 'Yetkazib berish shaharlari',
    deliveryDesc: 'Xaridorlar sizning yetkazib berish hududingizni ko‘rishi uchun shaharlarni belgilang.',
    deliveryAllTj: 'Butun Tojikiston',
    deliveryAllUz: 'Butun O‘zbekiston',
    deliveryAllBoth: 'Har ikki davlat (TJ + UZ)',
    deliveryNoteLabel: 'Yetkazib berish shartlari',
    deliveryNotePlaceholder: 'Masalan: shahar ichida 1–3 soat, viloyatlarga 1–2 kun',
    deliveryShownLabel: 'Yetkazib berish',
    deliveryNotSpecified: 'Sotuvchidan aniqlashtiring',
    deliverySelectedCount: 'Tanlangan shaharlar',
    clearSelection: 'Tozalash',
    doneBtn: 'Tayyor',
    orderBoxTitle: 'Tezkor buyurtma',
    orderQtyLabel: 'Miqdor',
    orderCityLabel: 'Yetkazib berish shahri',
    orderCommentLabel: 'Izoh (rang, o‘lcham, vaqt)',
    orderCommentPlaceholder: 'Masalan: qora, M o‘lcham, ertaga',
    orderTotalLabel: 'Jami',
    orderCopyBtn: 'Buyurtma matnini nusxalash',
    orderCopiedToast: 'Buyurtma va artikul nusxalandi',
    orderSocialCopiedToast: 'Buyurtma matni nusxalandi — chatga joylashtiring!',
    orderCodeLabel: 'Buyurtma kodi',
    skuCopyHint: 'Artikulni nusxalash',
    skuCopiedToast: 'Artikul nusxalandi',
    orderMatchedBadge: 'Kod bo‘yicha buyurtma topildi',
    orderPreviewToggle: 'Xabar matnini ko‘rish',
    sellerTabOrders: 'Buyurtmalar',
    sellerOrdersTitle: 'Xaridorlar buyurtmalari va kodlari',
    sellerOrdersEmpty: 'Hozircha buyurtmalar yo‘q.',
    orderStatusNew: 'Yangi',
    orderStatusContacted: 'Bog‘lanildi',
    orderStatusConfirmed: 'Tasdiqlangan',
    orderStatusCompleted: 'Bajarilgan',
    orderStatusCancelled: 'Bekor qilingan',
    cityAndDeliveryTitle: 'Do‘kon shahri va yetkazib berish',
    orderLookupHint: 'Nom, artikul yoki buyurtma kodi (BX-XXXXXX) bo‘yicha qidiring',
  },
  'uz-Cyrl': {
    citySearchPlaceholder: 'Шаҳар ёки туман қидириш...',
    citySelectPlaceholder: 'Шаҳарни танланг',
    cityNoMatches: 'Шаҳар топилмади',
    allCitiesLabel: 'Барча шаҳарлар',
    deliveryTitle: 'Етказиб бериш шаҳарлари',
    deliveryDesc: 'Харидорлар сизнинг етказиб бериш ҳудудингизни кўриши учун шаҳарларни белгиланг.',
    deliveryAllTj: 'Бутун Тожикистон',
    deliveryAllUz: 'Бутун Ўзбекистон',
    deliveryAllBoth: 'Ҳар икки давлат (TJ + UZ)',
    deliveryNoteLabel: 'Етказиб бериш шартлари',
    deliveryNotePlaceholder: 'Масалан: шаҳар ичида 1–3 соат, вилоятларга 1–2 кун',
    deliveryShownLabel: 'Етказиб бериш',
    deliveryNotSpecified: 'Сотувчидан аниқлаштиринг',
    deliverySelectedCount: 'Танланган шаҳарлар',
    clearSelection: 'Тозалаш',
    doneBtn: 'Тайёр',
    orderBoxTitle: 'Тезкор буюртма',
    orderQtyLabel: 'Миқдор',
    orderCityLabel: 'Етказиб бериш шаҳри',
    orderCommentLabel: 'Изоҳ (ранг, ўлчам, вақт)',
    orderCommentPlaceholder: 'Масалан: қора, M ўлчам, эртага',
    orderTotalLabel: 'Жами',
    orderCopyBtn: 'Буюртма матнини нусхалаш',
    orderCopiedToast: 'Буюртма ва артикул нусхаланди',
    orderSocialCopiedToast: 'Буюртма матни нусхаланди — чатга жойлаштиринг!',
    orderCodeLabel: 'Буюртма коди',
    skuCopyHint: 'Артикулни нусхалаш',
    skuCopiedToast: 'Артикул нусхаланди',
    orderMatchedBadge: 'Код бўйича буюртма топилди',
    orderPreviewToggle: 'Хабар матнини кўриш',
    sellerTabOrders: 'Буюртмалар',
    sellerOrdersTitle: 'Харидорлар буюртмалари ва кодлари',
    sellerOrdersEmpty: 'Ҳозирча буюртмалар йўқ.',
    orderStatusNew: 'Янги',
    orderStatusContacted: 'Боғланилди',
    orderStatusConfirmed: 'Тасдиқланган',
    orderStatusCompleted: 'Бажарилган',
    orderStatusCancelled: 'Бекор қилинган',
    cityAndDeliveryTitle: 'Дўкон шаҳри ва етказиб бериш',
    orderLookupHint: 'Ном, артикул ёки буюртма коди (BX-XXXXXX) бўйича қидиринг',
  },
  en: {
    citySearchPlaceholder: 'Search city or district...',
    citySelectPlaceholder: 'Select city',
    cityNoMatches: 'City not found',
    allCitiesLabel: 'All cities',
    deliveryTitle: 'Delivery cities',
    deliveryDesc: 'Select which cities you deliver to so buyers know right away.',
    deliveryAllTj: 'All of Tajikistan',
    deliveryAllUz: 'All of Uzbekistan',
    deliveryAllBoth: 'Both countries (TJ + UZ)',
    deliveryNoteLabel: 'Delivery terms',
    deliveryNotePlaceholder: 'e.g. 1–3 hours in city, 1–2 days to regions',
    deliveryShownLabel: 'Delivery',
    deliveryNotSpecified: 'Confirm with seller',
    deliverySelectedCount: 'Selected cities',
    clearSelection: 'Clear',
    doneBtn: 'Done',
    orderBoxTitle: 'Quick order',
    orderQtyLabel: 'Quantity',
    orderCityLabel: 'Delivery city',
    orderCommentLabel: 'Note (color, size, time)',
    orderCommentPlaceholder: 'e.g. black, size M, deliver tomorrow',
    orderTotalLabel: 'Total',
    orderCopyBtn: 'Copy order text',
    orderCopiedToast: 'Order & SKU copied',
    orderSocialCopiedToast: 'Order text copied — just paste it into the chat!',
    orderCodeLabel: 'Order code',
    skuCopyHint: 'Copy SKU',
    skuCopiedToast: 'SKU copied',
    orderMatchedBadge: 'Order matched by code',
    orderPreviewToggle: 'Show message preview',
    sellerTabOrders: 'Orders',
    sellerOrdersTitle: 'Buyer inquiries & order codes',
    sellerOrdersEmpty: 'No inquiries yet. When buyers tap a contact channel, order codes appear here.',
    orderStatusNew: 'New',
    orderStatusContacted: 'Contacted',
    orderStatusConfirmed: 'Confirmed',
    orderStatusCompleted: 'Completed',
    orderStatusCancelled: 'Cancelled',
    cityAndDeliveryTitle: 'Store city & delivery zones',
    orderLookupHint: 'Search by name, product SKU, or order code (BX-XXXXXX)',
  },
};

export function ordT(locale: Locale, key: OrderKey): string {
  return ORDER_DICT[locale]?.[key] ?? ORDER_DICT.ru[key] ?? key;
}

export function ordStatusLabel(locale: Locale, status: string): string {
  switch (status) {
    case 'CONTACTED':
      return ordT(locale, 'orderStatusContacted');
    case 'CONFIRMED':
      return ordT(locale, 'orderStatusConfirmed');
    case 'COMPLETED':
      return ordT(locale, 'orderStatusCompleted');
    case 'CANCELLED':
      return ordT(locale, 'orderStatusCancelled');
    default:
      return ordT(locale, 'orderStatusNew');
  }
}
