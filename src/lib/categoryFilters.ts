import type { Locale, LocalizedText } from './types';

export const OTHER_VALUE = '__OTHER__';

export interface CategoryFilterOption {
  value: string;
  label: LocalizedText;
  colorHex?: string;
}

export interface CategoryFilterGroup {
  key: string;
  label: LocalizedText;
  options: CategoryFilterOption[];
  multi?: boolean;
  isColor?: boolean;
  allowCustom?: boolean;
}

const opt = (
  value: string,
  ru: string,
  tg: string,
  uzLatn: string,
  uzCyrl: string,
  en: string,
  colorHex?: string
): CategoryFilterOption => ({
  value,
  label: { ru, tg, 'uz-Latn': uzLatn, 'uz-Cyrl': uzCyrl, en },
  ...(colorHex ? { colorHex } : {}),
});

const L = (
  ru: string,
  tg: string,
  uzLatn: string,
  uzCyrl: string,
  en: string
): LocalizedText => ({ ru, tg, 'uz-Latn': uzLatn, 'uz-Cyrl': uzCyrl, en });

export const COLOR_GROUP: CategoryFilterGroup = {
  key: 'color',
  label: L('Цвет', 'Ранг', 'Rang', 'Ранг', 'Color'),
  isColor: true,
  multi: true,
  allowCustom: true,
  options: [
    opt('черный', 'Чёрный', 'Сиёҳ', 'Qora', 'Қора', 'Black', '#171717'),
    opt('белый', 'Белый', 'Сафед', 'Oq', 'Оқ', 'White', '#FFFFFF'),
    opt('серый', 'Серый', 'Хокистарӣ', 'Kulrang', 'Кулранг', 'Grey', '#8E8E93'),
    opt('серебристый', 'Серебристый', 'Нуқрагӣ', 'Kumush', 'Кумуш', 'Silver', '#D1D5DB'),
    opt('графитовый', 'Графит', 'Графит', 'Grafit', 'Графит', 'Graphite', '#3F3F46'),
    opt('титан', 'Титан', 'Титан', 'Titan', 'Титан', 'Titanium', '#9A968E'),
    opt('синий', 'Синий', 'Кабуд', 'Ko‘k', 'Кўк', 'Blue', '#2563EB'),
    opt('темно-синий', 'Тёмно-синий', 'Кабуди тира', 'To‘q ko‘k', 'Тўқ кўк', 'Navy', '#1E3A5F'),
    opt('голубой', 'Голубой', 'Осмонӣ', 'Moviy', 'Мовий', 'Sky Blue', '#38BDF8'),
    opt('красный', 'Красный', 'Сурх', 'Qizil', 'Қизил', 'Red', '#DC2626'),
    opt('бордовый', 'Бордовый', 'Ҷигарӣ', 'Bordo', 'Бордо', 'Burgundy', '#7F1D1D'),
    opt('розовый', 'Розовый', 'Гулобӣ', 'Pushti', 'Пушти', 'Pink', '#EC4899'),
    opt('фиолетовый', 'Фиолетовый', 'Бунафш', 'Binafsha', 'Бинафша', 'Purple', '#7C3AED'),
    opt('зеленый', 'Зелёный', 'Сабз', 'Yashil', 'Яшил', 'Green', '#16A34A'),
    opt('оливковый', 'Оливковый', 'Зайтунӣ', 'Zaytun', 'Зайтун', 'Olive', '#6B7A40'),
    opt('бежевый', 'Бежевый', 'Беж', 'Bej', 'Беж', 'Beige', '#D6C4A5'),
    opt('коричневый', 'Коричневый', 'Қаҳваранг', 'Jigarrang', 'Жигарранг', 'Brown', '#784826'),
    opt('золотой', 'Золотой', 'Тиллоӣ', 'Tilla', 'Тилла', 'Gold', '#D4AF37'),
    opt('оранжевый', 'Оранжевый', 'Норанҷӣ', 'To‘q sariq', 'Тўқ сариқ', 'Orange', '#EA580C'),
    opt('желтый', 'Жёлтый', 'Зард', 'Sariq', 'Сариқ', 'Yellow', '#EAB308'),
    opt('прозрачный', 'Прозрачный', 'Шаффоф', 'Shaffof', 'Шаффоф', 'Transparent', 'transparent'),
    opt('разноцветный', 'Разноцветный', 'Гуногунранг', 'Turli rang', 'Турли ранг', 'Multicolor', '#conic'),
  ],
};

export const COUNTRY_ORIGIN_GROUP: CategoryFilterGroup = {
  key: 'countryOrigin',
  label: L('Страна производства', 'Кишвари истеҳсол', 'Ishlab chiqarilgan davlat', 'Ишлаб чиқарилган давлат', 'Country of origin'),
  allowCustom: true,
  options: [
    opt('Китай', 'Китай', 'Чин', 'Xitoy', 'Хитой', 'China'),
    opt('Южная Корея', 'Южная Корея', 'Кореяи Ҷанубӣ', 'Janubiy Koreya', 'Жанубий Корея', 'South Korea'),
    opt('Вьетнам', 'Вьетнам', 'Ветнам', 'Vetnam', 'Вьетнам', 'Vietnam'),
    opt('Индия', 'Индия', 'Ҳиндустон', 'Hindiston', 'Ҳиндистон', 'India'),
    opt('США', 'США', 'ИМА', 'AQSh', 'АҚШ', 'USA'),
    opt('Германия', 'Германия', 'Олмон', 'Germaniya', 'Германия', 'Germany'),
    opt('Япония', 'Япония', 'Ҷопон', 'Yaponiya', 'Япония', 'Japan'),
    opt('Турция', 'Турция', 'Туркия', 'Turkiya', 'Туркия', 'Turkey'),
    opt('Узбекистан', 'Узбекистан', 'Ӯзбекистон', 'O‘zbekiston', 'Ўзбекистон', 'Uzbekistan'),
    opt('Таджикистан', 'Таджикистан', 'Тоҷикистон', 'Tojikiston', 'Тожикистон', 'Tajikistan'),
    opt('Россия', 'Россия', 'Русия', 'Rossiya', 'Россия', 'Russia'),
    opt('Казахстан', 'Казахстан', 'Қазоқистон', 'Qozog‘iston', 'Қозоғистон', 'Kazakhstan'),
    opt('Италия', 'Италия', 'Италия', 'Italiya', 'Италия', 'Italy'),
    opt('Франция', 'Франция', 'Фаронса', 'Fransiya', 'Франция', 'France'),
    opt('Польша', 'Польша', 'Лаҳистон', 'Polsha', 'Польша', 'Poland'),
    opt('Беларусь', 'Беларусь', 'Беларус', 'Belarus', 'Беларусь', 'Belarus'),
    opt('Малайзия', 'Малайзия', 'Малайзия', 'Malayziya', 'Малайзия', 'Malaysia'),
    opt('Тайвань', 'Тайвань', 'Тайван', 'Tayvan', 'Тайвань', 'Taiwan'),
    opt('Великобритания', 'Великобритания', 'Британия', 'Buyuk Britaniya', 'Буюк Британия', 'UK'),
    opt('ОАЭ', 'ОАЭ', 'АМА', 'BAA', 'БАА', 'UAE'),
  ],
};

const STORAGE_GROUP: CategoryFilterGroup = {
  key: 'storage',
  label: L('Память', 'Хотира', 'Xotira', 'Хотира', 'Storage'),
  options: [
    opt('32 ГБ', '32 ГБ', '32 ГБ', '32 GB', '32 ГБ', '32 GB'),
    opt('64 ГБ', '64 ГБ', '64 ГБ', '64 GB', '64 ГБ', '64 GB'),
    opt('128 ГБ', '128 ГБ', '128 ГБ', '128 GB', '128 ГБ', '128 GB'),
    opt('256 ГБ', '256 ГБ', '256 ГБ', '256 GB', '256 ГБ', '256 GB'),
    opt('512 ГБ', '512 ГБ', '512 ГБ', '512 GB', '512 ГБ', '512 GB'),
    opt('1 ТБ', '1 ТБ', '1 ТБ', '1 TB', '1 ТБ', '1 TB'),
    opt('2 ТБ', '2 ТБ', '2 ТБ', '2 TB', '2 ТБ', '2 TB'),
  ],
};

const RAM_GROUP: CategoryFilterGroup = {
  key: 'ram',
  label: L('ОЗУ (RAM)', 'ОЗУ (RAM)', 'Operativ xotira', 'Оператив хотира', 'RAM'),
  options: [
    opt('2 ГБ', '2 ГБ', '2 ГБ', '2 GB', '2 ГБ', '2 GB'),
    opt('3 ГБ', '3 ГБ', '3 ГБ', '3 GB', '3 ГБ', '3 GB'),
    opt('4 ГБ', '4 ГБ', '4 ГБ', '4 GB', '4 ГБ', '4 GB'),
    opt('6 ГБ', '6 ГБ', '6 ГБ', '6 GB', '6 ГБ', '6 GB'),
    opt('8 ГБ', '8 ГБ', '8 ГБ', '8 GB', '8 ГБ', '8 GB'),
    opt('12 ГБ', '12 ГБ', '12 ГБ', '12 GB', '12 ГБ', '12 GB'),
    opt('16 ГБ', '16 ГБ', '16 ГБ', '16 GB', '16 ГБ', '16 GB'),
    opt('24 ГБ', '24 ГБ', '24 ГБ', '24 GB', '24 ГБ', '24 GB'),
    opt('32 ГБ', '32 ГБ', '32 ГБ', '32 GB', '32 ГБ', '32 GB'),
    opt('64 ГБ', '64 ГБ', '64 ГБ', '64 GB', '64 ГБ', '64 GB'),
  ],
};

const PHONE_CONNECTIVITY_GROUP: CategoryFilterGroup = {
  key: 'connectivity',
  label: L('Связь и SIM', 'Алоқа ва SIM', 'Aloqa va SIM', 'Алоқа ва SIM', 'Connectivity'),
  multi: true,
  options: [
    opt('5G', '5G', '5G', '5G', '5G', '5G'),
    opt('4G LTE', '4G LTE', '4G LTE', '4G LTE', '4G LTE', '4G LTE'),
    opt('eSIM', 'eSIM', 'eSIM', 'eSIM', 'eSIM', 'eSIM'),
    opt('Dual SIM', 'Dual SIM (2 SIM)', '2 SIM', 'Dual SIM', 'Dual SIM', 'Dual SIM'),
    opt('NFC', 'NFC', 'NFC', 'NFC', 'NFC', 'NFC'),
  ],
};

const PHONE_SCREEN_GROUP: CategoryFilterGroup = {
  key: 'screen',
  label: L('Экран', 'Экран', 'Ekran', 'Экран', 'Display'),
  options: [
    opt('до 6.1"', 'до 6.1"', 'то 6.1"', '6.1" gacha', '6.1" гача', 'Up to 6.1"'),
    opt('6.1"–6.5"', '6.1"–6.5"', '6.1"–6.5"', '6.1"–6.5"', '6.1"–6.5"', '6.1"–6.5"'),
    opt('6.5"–6.9"', '6.5"–6.9"', '6.5"–6.9"', '6.5"–6.9"', '6.5"–6.9"', '6.5"–6.9"'),
    opt('10"–11"', '10"–11" (планшет)', '10"–11"', '10"–11"', '10"–11"', '10"–11"'),
    opt('12"+', '12"+', '12"+', '12"+', '12"+', '12"+'),
  ],
};

const PHONE_BATTERY_GROUP: CategoryFilterGroup = {
  key: 'battery',
  label: L('Аккумулятор', 'Батарея', 'Batareya', 'Батарея', 'Battery'),
  options: [
    opt('до 4000 мАч', 'до 4000 мАч', 'то 4000 мАс', '4000 mAh gacha', '4000 mAh гача', 'Up to 4000 mAh'),
    opt('4000–5000 мАч', '4000–5000 мАч', '4000–5000 мАс', '4000–5000 mAh', '4000–5000 mAh', '4000–5000 mAh'),
    opt('5000+ мАч', '5000+ мАч', '5000+ мАс', '5000+ mAh', '5000+ mAh', '5000+ mAh'),
    opt('10000 мАч', '10 000 мАч', '10 000 мАс', '10 000 mAh', '10 000 mAh', '10 000 mAh'),
    opt('20000 мАч', '20 000 мАч', '20 000 мАс', '20 000 mAh', '20 000 mAh', '20 000 mAh'),
    opt('30000 мАч', '30 000 мАч', '30 000 мАс', '30 000 mAh', '30 000 mAh', '30 000 mAh'),
  ],
};

const PHONE_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Быстрая зарядка', 'Быстрая зарядка', 'Пуркунии тез', 'Tez zaryadlash', 'Тез зарядлаш', 'Fast charging'),
    opt('Беспроводная зарядка', 'Беспроводная зарядка', 'Пуркунии бесим', 'Simsiz zaryadlash', 'Симсиз зарядлаш', 'Wireless charging'),
    opt('Влагозащита IP68', 'Влагозащита IP68', 'Муҳофизат аз об IP68', 'Suvdan himoya IP68', 'Сувдан ҳимоя IP68', 'IP68 water-resistant'),
    opt('120 Гц', '120 Гц экран', '120 Гс', '120 Hz', '120 Hz', '120 Hz display'),
    opt('Face ID', 'Face ID', 'Face ID', 'Face ID', 'Face ID', 'Face ID'),
    opt('Сканер отпечатка', 'Сканер отпечатка', 'Сканери ангушт', 'Barmoq izi skaneri', 'Бармоқ изи сканери', 'Fingerprint'),
    opt('Стереозвук', 'Стереозвук', 'Стерео садо', 'Stereo ovoz', 'Стерео овоз', 'Stereo speakers'),
    opt('Официальная гарантия', 'Официальная гарантия', 'Кафолати расмӣ', 'Rasmiy kafolat', 'Расмий кафолат', 'Official warranty'),
  ],
};

const ACCESSORY_COMPAT_GROUP: CategoryFilterGroup = {
  key: 'compatibility',
  label: L('Совместимость', 'Мувофиқат', 'Moslik', 'Мослик', 'Compatibility'),
  multi: true,
  allowCustom: true,
  options: [
    opt('iPhone', 'iPhone', 'iPhone', 'iPhone', 'iPhone', 'iPhone'),
    opt('Samsung', 'Samsung', 'Samsung', 'Samsung', 'Samsung', 'Samsung'),
    opt('Xiaomi', 'Xiaomi / Redmi', 'Xiaomi / Redmi', 'Xiaomi / Redmi', 'Xiaomi / Redmi', 'Xiaomi / Redmi'),
    opt('Универсальный', 'Универсальный', 'Универсалӣ', 'Universal', 'Универсал', 'Universal'),
    opt('MagSafe', 'MagSafe', 'MagSafe', 'MagSafe', 'MagSafe', 'MagSafe'),
    opt('Android', 'Android', 'Android', 'Android', 'Android', 'Android'),
    opt('Ноутбук', 'Для ноутбука', 'Барои ноутбук', 'Noutbuk uchun', 'Ноутбук учун', 'Laptop'),
    opt('Для авто', 'Для авто', 'Барои мошин', 'Avto uchun', 'Авто учун', 'Car'),
  ],
};

const CONNECTOR_GROUP: CategoryFilterGroup = {
  key: 'connector',
  label: L('Разъём / подключение', 'Пайвасткунак', 'Ulagich', 'Улагич', 'Connector'),
  multi: true,
  allowCustom: true,
  options: [
    opt('USB Type-C', 'USB Type-C', 'USB Type-C', 'USB Type-C', 'USB Type-C', 'USB Type-C'),
    opt('Lightning', 'Lightning', 'Lightning', 'Lightning', 'Lightning', 'Lightning'),
    opt('Micro-USB', 'Micro-USB', 'Micro-USB', 'Micro-USB', 'Micro-USB', 'Micro-USB'),
    opt('USB-A', 'USB-A', 'USB-A', 'USB-A', 'USB-A', 'USB-A'),
    opt('AUX 3.5 мм', 'AUX 3.5 мм', 'AUX 3.5 мм', 'AUX 3.5 mm', 'AUX 3.5 mm', '3.5mm AUX'),
    opt('Bluetooth', 'Bluetooth', 'Bluetooth', 'Bluetooth', 'Bluetooth', 'Bluetooth'),
    opt('Wi-Fi', 'Wi-Fi', 'Wi-Fi', 'Wi-Fi', 'Wi-Fi', 'Wi-Fi'),
    opt('Беспроводной', 'Беспроводной', 'Бесим', 'Simsiz', 'Симсиз', 'Wireless'),
  ],
};

const POWER_GROUP: CategoryFilterGroup = {
  key: 'power',
  label: L('Мощность', 'Қувва', 'Quvvat', 'Қувват', 'Power'),
  allowCustom: true,
  options: [
    opt('15W', '15 Вт', '15 Вт', '15 W', '15 W', '15W'),
    opt('20W', '20 Вт', '20 Вт', '20 W', '20 W', '20W'),
    opt('30W', '30 Вт', '30 Вт', '30 W', '30 W', '30W'),
    opt('45W', '45 Вт', '45 Вт', '45 W', '45 W', '45W'),
    opt('65W', '65 Вт', '65 Вт', '65 W', '65 W', '65W'),
    opt('100W+', '100 Вт+', '100 Вт+', '100 W+', '100 W+', '100W+'),
    opt('1000W', '1000 Вт', '1000 Вт', '1000 W', '1000 W', '1000W'),
    opt('1500W', '1500 Вт', '1500 Вт', '1500 W', '1500 W', '1500W'),
    opt('2000W+', '2000 Вт+', '2000 Вт+', '2000 W+', '2000 W+', '2000W+'),
  ],
};

const ACCESSORY_MATERIAL_GROUP: CategoryFilterGroup = {
  key: 'material',
  label: L('Материал', 'Мавод', 'Material', 'Материал', 'Material'),
  allowCustom: true,
  options: [
    opt('Силикон', 'Силикон', 'Силикон', 'Silikon', 'Силикон', 'Silicone'),
    opt('Кожа', 'Кожа / экокожа', 'Чарм', 'Teri', 'Тери', 'Leather'),
    opt('Поликарбонат', 'Поликарбонат', 'Поликарбонат', 'Polikarbonat', 'Поликарбонат', 'Polycarbonate'),
    opt('Закаленное стекло', 'Закалённое стекло', 'Шишаи мустаҳкам', 'Chiniqtirilgan oyna', 'Чиниқтирилган ойна', 'Tempered glass'),
    opt('Металл', 'Металл / алюминий', 'Металл', 'Metall', 'Металл', 'Metal'),
    opt('Нейлон', 'Нейлон (оплётка)', 'Нейлон', 'Neylon', 'Нейлон', 'Braided nylon'),
    opt('Пластик', 'Пластик ABS', 'Пластик', 'Plastik', 'Пластик', 'Plastic'),
  ],
};

const ACCESSORY_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Быстрая зарядка PD', 'Быстрая зарядка PD/QC', 'Пуркунии тез PD', 'Tez zaryadlash PD', 'Тез зарядлаш PD', 'PD/QC Fast Charge'),
    opt('Шумоподавление ANC', 'Шумоподавление (ANC)', 'Бе садо (ANC)', 'Shovqinni pasaytirish', 'Шовқинни пасайтириш', 'ANC'),
    opt('Петличный', 'Петличный', 'Петличка', 'Petlichka', 'Петличка', 'Lavalier / Clip-on'),
    opt('Складной', 'Складной', 'Қатшаванда', 'Yig‘iladigan', 'Йиғиладиган', 'Foldable'),
    opt('С подсветкой', 'С подсветкой', 'Бо равшанӣ', 'Yoritish bilan', 'Ёритиш билан', 'With light'),
    opt('Влагозащита', 'Влагозащита', 'Муҳофизат аз об', 'Suvdan himoya', 'Сувдан ҳимоя', 'Water-resistant'),
    opt('4G / Wi-Fi 6', '4G LTE / Wi-Fi 6', '4G / Wi-Fi 6', '4G / Wi-Fi 6', '4G / Wi-Fi 6', '4G / Wi-Fi 6'),
    opt('Портативный', 'Портативный', 'Сайёр', 'Portativ', 'Портатив', 'Portable'),
    opt('Магнитный', 'Магнитный', 'Магнитӣ', 'Magnitli', 'Магнитли', 'Magnetic'),
  ],
};

const LAPTOP_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Игровой', 'Игровой', 'Барои бозӣ', 'O‘yin uchun', 'Ўйин учун', 'Gaming'),
    opt('Ультрабук', 'Ультрабук / тонкий', 'Ултрабук', 'Ultrabuk', 'Ультрабук', 'Ultrabook'),
    opt('Подсветка клавиатуры', 'Подсветка клавиатуры', 'Равшании клавиатура', 'Klaviatura chirog‘i', 'Клавиатура чироғи', 'Backlit keyboard'),
    opt('Сенсорный экран', 'Сенсорный экран', 'Экрани сенсорӣ', 'Sensorli ekran', 'Сенсорли экран', 'Touchscreen'),
    opt('Type-C зарядка', 'Зарядка Type-C', 'Пуркунии Type-C', 'Type-C zaryad', 'Type-C заряд', 'USB-C charging'),
    opt('SSD', 'Быстрый SSD', 'SSD', 'SSD', 'SSD', 'SSD'),
  ],
};

const APPLIANCE_ENERGY_GROUP: CategoryFilterGroup = {
  key: 'energy',
  label: L('Класс энергоэффективности', 'Синфи энергия', 'Energiya sinfi', 'Энергия синфи', 'Energy class'),
  options: [
    opt('A+++', 'A+++', 'A+++', 'A+++', 'A+++', 'A+++'),
    opt('A++', 'A++', 'A++', 'A++', 'A++', 'A++'),
    opt('A+', 'A+', 'A+', 'A+', 'A+', 'A+'),
    opt('A', 'A', 'A', 'A', 'A', 'A'),
    opt('B', 'B', 'B', 'B', 'B', 'B'),
  ],
};

const APPLIANCE_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Инверторный', 'Инверторный', 'Инверторӣ', 'Invertorli', 'Инверторли', 'Inverter'),
    opt('Wi-Fi / Умный дом', 'Wi-Fi / Умный дом', 'Wi-Fi / Хонаи ҳушманд', 'Wi-Fi / Aqlli uy', 'Wi-Fi / Ақлли уй', 'Wi-Fi / Smart'),
    opt('Тихий', 'Тихая работа', 'Оромкор', 'Tinch ishlaydi', 'Тинч ишлайди', 'Quiet operation'),
    opt('Автоотключение', 'Автоотключение', 'Худкор хомӯшшавӣ', 'Avto o‘chirish', 'Авто ўчириш', 'Auto shutoff'),
    opt('Защита от перегрева', 'Защита от перегрева', 'Муҳофизат аз гармшавӣ', 'Qizib ketishdan himoya', 'Қизиб кетишдан ҳимоя', 'Overheat protection'),
  ],
};

const CLOTHING_SIZE_GROUP: CategoryFilterGroup = {
  key: 'size',
  label: L('Размер одежды', 'Андозаи либос', 'Kiyim o‘lchami', 'Кийим ўлчами', 'Clothing size'),
  multi: true,
  allowCustom: true,
  options: [
    'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL',
    '92', '98', '104', '110', '116', '122', '128', '134', '140', '146', '152', '158', '164',
  ].map((s) => opt(s, s, s, s, s, s)),
};

const CLOTHING_MATERIAL_GROUP: CategoryFilterGroup = {
  key: 'material',
  label: L('Материал', 'Мавод', 'Material', 'Материал', 'Material'),
  allowCustom: true,
  options: [
    opt('Хлопок', 'Хлопок', 'Пахта', 'Paxta', 'Пахта', 'Cotton'),
    opt('Лен', 'Лён', 'Катон', 'Zig‘ir', 'Зиғир', 'Linen'),
    opt('Шерсть', 'Шерсть', 'Пашм', 'Jun', 'Жун', 'Wool'),
    opt('Кожа', 'Кожа', 'Чарм', 'Teri', 'Тери', 'Leather'),
    opt('Экокожа', 'Экокожа', 'Экочарм', 'Ekoteri', 'Экотери', 'Faux leather'),
    opt('Джинса', 'Джинса (деним)', 'Ҷинс', 'Jinsi', 'Жинси', 'Denim'),
    opt('Полиэстер', 'Полиэстер', 'Полиэстер', 'Poliester', 'Полиэстер', 'Polyester'),
    opt('Шелк', 'Шёлк', 'Абрешим', 'Ipak', 'Ипак', 'Silk'),
    opt('Вискоза', 'Вискоза', 'Вискоза', 'Viskoza', 'Вискоза', 'Viscose'),
    opt('Кашемир', 'Кашемир', 'Кашемир', 'Kashmir', 'Кашмир', 'Cashmere'),
    opt('Флис', 'Флис', 'Флис', 'Flis', 'Флис', 'Fleece'),
    opt('Трикотаж', 'Трикотаж', 'Трикотаж', 'Trikotaj', 'Трикотаж', 'Knitwear'),
    opt('Замша', 'Замша', 'Замша', 'Zamsha', 'Замша', 'Suede'),
  ],
};

const SEASON_GROUP: CategoryFilterGroup = {
  key: 'season',
  label: L('Сезон', 'Мавсим', 'Mavsum', 'Мавсум', 'Season'),
  options: [
    opt('Лето', 'Лето', 'Тобистон', 'Yoz', 'Ёз', 'Summer'),
    opt('Зима', 'Зима', 'Зимистон', 'Qish', 'Қиш', 'Winter'),
    opt('Весна / Осень', 'Весна / Осень', 'Баҳор / Тирамоҳ', 'Bahor / Kuz', 'Баҳор / Куз', 'Spring / Fall'),
    opt('Всесезонный', 'Всесезонный', 'Ҳама мавсим', 'Barcha mavsum', 'Барча мавсум', 'All-season'),
  ],
};

const GENDER_GROUP: CategoryFilterGroup = {
  key: 'gender',
  label: L('Пол', 'Ҷинс', 'Jins', 'Жинс', 'Gender'),
  options: [
    opt('Мужской', 'Мужской', 'Мардона', 'Erkaklar', 'Эркаклар', 'Men'),
    opt('Женский', 'Женский', 'Занона', 'Ayollar', 'Аёллар', 'Women'),
    opt('Унисекс', 'Унисекс', 'Унисекс', 'Uniseks', 'Унисекс', 'Unisex'),
    opt('Детский', 'Детский', 'Кӯдакона', 'Bolalar', 'Болалар', 'Kids'),
  ],
};

const CLOTHING_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Посадка и особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Fit & features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Оверсайз', 'Оверсайз', 'Оверсайз', 'Oversize', 'Оверсайз', 'Oversize'),
    opt('Классический', 'Классический крой', 'Классикӣ', 'Klassik', 'Классик', 'Regular fit'),
    opt('Утепленный', 'Утеплённый', 'Гармкунанда', 'Isitilgan', 'Иситилган', 'Insulated'),
    opt('Водонепроницаемый', 'Водонепроницаемый', 'Обногузар', 'Suv o‘tkazmaydi', 'Сув ўтказмайди', 'Waterproof'),
    opt('Дышащий', 'Дышащий', 'Нафаскашанда', 'Havo o‘tkazuvchi', 'Ҳаво ўтказувчи', 'Breathable'),
    opt('С карманами', 'С карманами', 'Кисадор', 'Cho‘ntakli', 'Чўнтакли', 'With pockets'),
  ],
};

const SHOE_SIZE_GROUP: CategoryFilterGroup = {
  key: 'shoeSize',
  label: L('Размер обуви', 'Андозаи пойафзол', 'Poyabzal o‘lchami', 'Пояфзал ўлчами', 'Shoe size'),
  multi: true,
  allowCustom: true,
  options: ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47'].map((s) =>
    opt(s, s, s, s, s, s)
  ),
};

const SHOE_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Ортопедическая стелька', 'Ортопедическая стелька', 'Тагпоши ортопедӣ', 'Ortopedik taglik', 'Ортопедик таглик', 'Orthopedic insole'),
    opt('Водонепроницаемая', 'Водонепроницаемая', 'Обногузар', 'Suv o‘tkazmaydi', 'Сув ўтказмайди', 'Waterproof'),
    opt('Легкая подошва', 'Лёгкая подошва', 'Сабук', 'Yengil', 'Енгил', 'Lightweight'),
    opt('Дышащая сетка', 'Дышащая сетка', 'Нафаскашанда', 'Havo o‘tkazuvchi', 'Ҳаво ўтказувчи', 'Breathable mesh'),
    opt('Мех внутри', 'Утеплённая (мех)', 'Бо мӯина', 'Mo‘ynali', 'Мўйнали', 'Fur lined'),
  ],
};

const HOME_MATERIAL_GROUP: CategoryFilterGroup = {
  key: 'material',
  label: L('Материал', 'Мавод', 'Material', 'Материал', 'Material'),
  allowCustom: true,
  options: [
    opt('Дерево', 'Дерево / МДФ', 'Чӯб', 'Yog‘och', 'Ёғоч', 'Wood'),
    opt('Металл', 'Металл', 'Металл', 'Metall', 'Металл', 'Metal'),
    opt('Пластик', 'Пластик', 'Пластик', 'Plastik', 'Пластик', 'Plastic'),
    opt('Стекло', 'Стекло', 'Шиша', 'Shisha', 'Шиша', 'Glass'),
    opt('Керамика', 'Керамика / фарфор', 'Керамика', 'Keramika', 'Керамика', 'Ceramic'),
    opt('Нержавейка', 'Нержавеющая сталь', 'Пӯлод', 'Zanglamas po‘lat', 'Зангламас пўлат', 'Stainless steel'),
    opt('Хлопок', 'Хлопок / текстиль', 'Пахта / матоъ', 'Paxta / tekstil', 'Пахта / текстил', 'Cotton / Textile'),
    opt('Силикон', 'Силикон', 'Силикон', 'Silikon', 'Силикон', 'Silicone'),
  ],
};

const HOME_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Складной', 'Складной', 'Қатшаванда', 'Yig‘iladigan', 'Йиғиладиган', 'Foldable'),
    opt('Моющийся', 'Моющийся', 'Шусташаванда', 'Yuviladigan', 'Ювиладиган', 'Washable'),
    opt('Ручная работа', 'Ручная работа', 'Кори дастӣ', 'Qo‘l mehnati', 'Қўл меҳнати', 'Handmade'),
    opt('Антипригарное покрытие', 'Антипригарное покрытие', 'Начаспанда', 'Yopishmaydigan', 'Ёпишмайдиган', 'Non-stick'),
    opt('С крышкой', 'С крышкой', 'Бо сарпӯш', 'Qopqoqli', 'Қопқоқли', 'With lid'),
    opt('Для посудомойки', 'Для посудомойки', 'Барои мошини зарфшӯӣ', 'Idish yuvish mashinasi uchun', 'Идиш ювиш машинаси учун', 'Dishwasher safe'),
  ],
};

const BEAUTY_TYPE_GROUP: CategoryFilterGroup = {
  key: 'type',
  label: L('Тип / назначение', 'Навъ', 'Turi', 'Тури', 'Type / Purpose'),
  allowCustom: true,
  options: [
    opt('Увлажнение', 'Увлажнение', 'Намноккунӣ', 'Namlantirish', 'Намлантириш', 'Hydration'),
    opt('Очищение', 'Очищение', 'Тозакунӣ', 'Tozalash', 'Тозалаш', 'Cleansing'),
    opt('Питание', 'Питание и восстановление', 'Ғизодиҳӣ', 'Oziqlantirish', 'Озиқлантириш', 'Nourishing'),
    opt('Антивозрастной', 'Антивозрастной', 'Зидди пиршавӣ', 'Yoshartiruvchi', 'Ёшартирувчи', 'Anti-aging'),
    opt('Солнцезащитный SPF', 'Защита от солнца SPF', 'Муҳофизат SPF', 'Quyoshdan himoya SPF', 'Қуёшдан ҳимоя SPF', 'Sunscreen SPF'),
    opt('Парфюм', 'Парфюм / аромат', 'Атр', 'Atir', 'Атир', 'Fragrance'),
    opt('Декоративная', 'Декоративная косметика', 'Косметика', 'Pardoz vositasi', 'Пардоз воситаси', 'Makeup'),
  ],
};

const BEAUTY_VOLUME_GROUP: CategoryFilterGroup = {
  key: 'volume',
  label: L('Объём / вес', 'Ҳаҷм / вазн', 'Hajmi / vazni', 'Ҳажми / вазни', 'Volume / Weight'),
  allowCustom: true,
  options: [
    opt('15 мл', '15 мл', '15 мл', '15 ml', '15 мл', '15 ml'),
    opt('30 мл', '30 мл', '30 мл', '30 ml', '30 мл', '30 ml'),
    opt('50 мл', '50 мл', '50 мл', '50 ml', '50 мл', '50 ml'),
    opt('75 мл', '75 мл', '75 мл', '75 ml', '75 мл', '75 ml'),
    opt('100 мл', '100 мл', '100 мл', '100 ml', '100 мл', '100 ml'),
    opt('200 мл', '200 мл', '200 мл', '200 ml', '200 мл', '200 ml'),
    opt('250 мл', '250 мл', '250 мл', '250 ml', '250 мл', '250 ml'),
    opt('500 мл', '500 мл', '500 мл', '500 ml', '500 мл', '500 ml'),
  ],
};

const BEAUTY_FEATURES_GROUP: CategoryFilterGroup = {
  key: 'features',
  label: L('Особенности', 'Хусусиятҳо', 'Xususiyatlar', 'Хусусиятлар', 'Features'),
  multi: true,
  allowCustom: true,
  options: [
    opt('Оригинал', 'Оригинал', 'Аслӣ', 'Original', 'Оригинал', 'Original'),
    opt('Гипоаллергенный', 'Гипоаллергенный', 'Гипоаллергенӣ', 'Gipoallergen', 'Гипоаллерген', 'Hypoallergenic'),
    opt('Натуральный состав', 'Натуральный состав', 'Табиӣ', 'Tabiiy', 'Табиий', 'Natural'),
    opt('Без сульфатов', 'Без сульфатов и парабенов', 'Бе сулфат', 'Sulfatsiz', 'Сульфатсиз', 'Sulfate-free'),
    opt('Водостойкий', 'Водостойкий', 'Обногузар', 'Suvga chidamli', 'Сувга чидамли', 'Waterproof'),
  ],
};

const AGE_GROUP: CategoryFilterGroup = {
  key: 'age',
  label: L('Возраст', 'Синну сол', 'Yosh', 'Ёш', 'Age group'),
  options: [
    opt('0–3 года', '0–3 года', '0–3 сола', '0–3 yosh', '0–3 ёш', '0–3 years'),
    opt('3+', '3+', '3+', '3+', '3+', '3+'),
    opt('6+', '6+', '6+', '6+', '6+', '6+'),
    opt('12+', '12+', '12+', '12+', '12+', '12+'),
    opt('Для взрослых', 'Для взрослых', 'Барои калонсолон', 'Kattalar uchun', 'Катталар учун', 'Adults'),
  ],
};

const CAR_FUEL_GROUP: CategoryFilterGroup = {
  key: 'fuel',
  label: L('Топливо', 'Сӯзишворӣ', 'Yoqilg‘i', 'Ёқилғи', 'Fuel'),
  options: [
    opt('Бензин', 'Бензин', 'Бензин', 'Benzin', 'Бензин', 'Petrol'),
    opt('Метан / Газ', 'Газ / Метан', 'Газ / Метан', 'Gaz / Metan', 'Газ / Метан', 'CNG / Gas'),
    opt('Гибрид', 'Гибрид', 'Гибрид', 'Gibrid', 'Гибрид', 'Hybrid'),
    opt('Электро', 'Электро', 'Барқӣ', 'Elektro', 'Электро', 'Electric'),
    opt('Дизель', 'Дизель', 'Дизел', 'Dizel', 'Дизель', 'Diesel'),
  ],
};

const CAR_TRANSMISSION_GROUP: CategoryFilterGroup = {
  key: 'transmission',
  label: L('Коробка передач', 'Қуттии интиқол', 'Uzatmalar qutisi', 'Узатмалар қутиси', 'Transmission'),
  options: [
    opt('Автомат', 'Автомат (АКПП)', 'Автомат', 'Avtomat', 'Автомат', 'Automatic'),
    opt('Механика', 'Механика (МКПП)', 'Механика', 'Mexanika', 'Механика', 'Manual'),
    opt('Вариатор', 'Вариатор (CVT)', 'Вариатор', 'Variator', 'Вариатор', 'CVT'),
  ],
};

const APT_ROOMS_GROUP: CategoryFilterGroup = {
  key: 'rooms',
  label: L('Комнат', 'Ҳуҷраҳо', 'Xonalar', 'Хоналар', 'Rooms'),
  options: [
    opt('1 комната', '1', '1', '1', '1', '1'),
    opt('2 комнаты', '2', '2', '2', '2', '2'),
    opt('3 комнаты', '3', '3', '3', '3', '3'),
    opt('4+ комнат', '4+', '4+', '4+', '4+', '4+'),
  ],
};

/**
 * Returns strictly category-appropriate filter/spec groups.
 * Phones never receive clothing sizes; accessories receive compatibility, connector, power & material.
 */
export function getDynamicFiltersForCategory(
  categorySlug: string,
  subcategorySlug?: string,
  subsubcategorySlug?: string
): CategoryFilterGroup[] {
  const cat = (categorySlug || '').toLowerCase();
  const sub = (subcategorySlug || '').toLowerCase();
  const ssub = (subsubcategorySlug || '').toLowerCase();

  // Electronics
  if (cat === 'electronics') {
    if (
      sub === 'tech-accessories' ||
      [
        'chargers-powerbanks',
        'phone-cases-glass',
        'headphones-earbuds',
        'phone-holders',
        'smartphone-microphones',
        'cables-adapters',
        'tripods-selfie-sticks',
        'routers-wifi',
        'memory-cards-flash',
        'portable-speakers',
        'car-accessories-tech',
      ].includes(ssub)
    ) {
      const base: CategoryFilterGroup[] = [ACCESSORY_COMPAT_GROUP, CONNECTOR_GROUP];
      if (ssub === 'chargers-powerbanks' || ssub === 'car-accessories-tech') {
        base.push(POWER_GROUP, PHONE_BATTERY_GROUP);
      } else if (ssub === 'memory-cards-flash') {
        base.push(STORAGE_GROUP);
      } else if (ssub === 'phone-cases-glass' || ssub === 'phone-holders' || ssub === 'cables-adapters') {
        base.push(ACCESSORY_MATERIAL_GROUP);
      } else {
        base.push(ACCESSORY_MATERIAL_GROUP);
      }
      base.push(ACCESSORY_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP);
      return base;
    }

    if (sub === 'laptops' || ['notebooks', 'gaming-pcs', 'monitors', 'pc-components', 'mice-keyboards', 'printers-scanners', 'laptop-bags'].includes(ssub)) {
      if (ssub === 'laptop-bags' || ssub === 'mice-keyboards') {
        return [CONNECTOR_GROUP, ACCESSORY_MATERIAL_GROUP, ACCESSORY_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
      }
      return [STORAGE_GROUP, RAM_GROUP, PHONE_SCREEN_GROUP, LAPTOP_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }

    if (sub === 'appliances' || ['tvs-video', 'kitchen-appliances', 'coffee-kettles', 'vacuums-cleaning', 'climate-control', 'washing-machines', 'irons-garment-care'].includes(ssub)) {
      return [POWER_GROUP, APPLIANCE_ENERGY_GROUP, APPLIANCE_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }

    if (ssub === 'button-phones') {
      return [PHONE_CONNECTIVITY_GROUP, PHONE_BATTERY_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }

    if (ssub === 'smartwatches') {
      return [ACCESSORY_COMPAT_GROUP, ACCESSORY_MATERIAL_GROUP, PHONE_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }

    // Smartphones & tablets default
    return [
      STORAGE_GROUP,
      RAM_GROUP,
      PHONE_CONNECTIVITY_GROUP,
      PHONE_SCREEN_GROUP,
      PHONE_BATTERY_GROUP,
      PHONE_FEATURES_GROUP,
      COLOR_GROUP,
      COUNTRY_ORIGIN_GROUP,
    ];
  }

  // Wardrobe
  if (cat === 'wardrobe') {
    if (sub === 'footwear' || ['sneakers', 'boots', 'classic-shoes', 'sandals-slippers'].includes(ssub)) {
      return [SHOE_SIZE_GROUP, CLOTHING_MATERIAL_GROUP, SEASON_GROUP, GENDER_GROUP, SHOE_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }
    if (sub === 'accessories-jewelry' || ['bags-backpacks', 'watches', 'eyewear', 'jewelry-bijouterie'].includes(ssub)) {
      return [CLOTHING_MATERIAL_GROUP, GENDER_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }
    return [CLOTHING_SIZE_GROUP, CLOTHING_MATERIAL_GROUP, SEASON_GROUP, GENDER_GROUP, CLOTHING_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
  }

  // Home & Furniture
  if (cat === 'home') {
    return [HOME_MATERIAL_GROUP, HOME_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
  }

  // Beauty, Health & Sport
  if (cat === 'beauty-health-sport') {
    if (sub === 'sports' || ['fitness-equipment', 'sportswear', 'bicycles-scooters'].includes(ssub)) {
      return [CLOTHING_SIZE_GROUP, GENDER_GROUP, HOME_MATERIAL_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }
    if (ssub === 'beauty-devices') {
      return [POWER_GROUP, ACCESSORY_FEATURES_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }
    return [BEAUTY_TYPE_GROUP, BEAUTY_VOLUME_GROUP, GENDER_GROUP, BEAUTY_FEATURES_GROUP, COUNTRY_ORIGIN_GROUP];
  }

  // Family & Leisure
  if (cat === 'family-leisure') {
    return [AGE_GROUP, HOME_MATERIAL_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
  }

  // Classifieds
  if (cat === 'classifieds') {
    if (sub === 'transport' || ssub === 'cars') {
      return [CAR_FUEL_GROUP, CAR_TRANSMISSION_GROUP, COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
    }
    if (sub === 'apartments' || ssub === 'apartments-rent' || ssub === 'apartments-sale') {
      return [APT_ROOMS_GROUP];
    }
    return [COUNTRY_ORIGIN_GROUP];
  }

  // Generic catalog (no category chosen yet) — safe universal filters only
  return [COLOR_GROUP, COUNTRY_ORIGIN_GROUP];
}

export function getPopularBrandsForCategory(
  categorySlug: string,
  subcategorySlug?: string,
  subsubcategorySlug?: string
): string[] {
  const cat = (categorySlug || '').toLowerCase();
  const sub = (subcategorySlug || '').toLowerCase();
  const ssub = (subsubcategorySlug || '').toLowerCase();

  if (cat === 'electronics') {
    if (sub === 'tech-accessories' || ssub === 'chargers-powerbanks' || ssub === 'cables-adapters' || ssub === 'phone-cases-glass' || ssub === 'phone-holders') {
      return [
        'Apple', 'Samsung', 'Xiaomi', 'Anker', 'Baseus', 'Ugreen', 'Hoco', 'Borofone',
        'Belkin', 'Spigen', 'Pitaka', 'ESR', 'Nillkin', 'Remax', 'Joyroom', 'Mcdodo',
        'Acefast', 'Essager', 'Toocki', 'JBL', 'Sony', 'Marshall', 'Bose', 'Sennheiser',
        'Beats', 'Soundcore', 'Edifier', 'Boya', 'Saramonic', 'Rode', 'DJI', 'Ulanzi',
        'TP-Link', 'Keenetic', 'Mercusys', 'Tenda', 'MikroTik', 'Huawei', 'ZTE',
        'Kingston', 'SanDisk', 'Transcend', 'WD', 'Samsung Evo', 'D-Link', 'Netis',
      ];
    }
    if (sub === 'laptops' || ssub === 'notebooks' || ssub === 'gaming-pcs' || ssub === 'monitors') {
      return [
        'Apple', 'Lenovo', 'HP', 'Asus', 'Acer', 'Dell', 'MSI', 'Huawei', 'Xiaomi',
        'Samsung', 'LG', 'Gigabyte', 'Razer', 'Microsoft', 'Honor', 'Thunderobot',
        'Logitech', 'HyperX', 'SteelSeries', 'Bloody', 'Canon', 'Epson', 'Brother',
        'Intel', 'AMD', 'NVIDIA', 'Kingston', 'Corsair', 'BenQ', 'AOC', 'Philips',
      ];
    }
    if (sub === 'appliances') {
      return [
        'Artel', 'Shivaki', 'Hofmann', 'Immer', 'Premier', 'Roison', 'Avalon',
        'Samsung', 'LG', 'Bosch', 'Beko', 'Midea', 'Haier', 'Hisense', 'TCL',
        'Philips', 'Tefal', 'Braun', 'Dyson', 'Xiaomi', 'Dreame', 'Roborock',
        'Electrolux', 'Indesit', 'Ariston', 'Gorenje', 'Panasonic', 'Sharp',
        'Sony', 'Karcher', 'DeLonghi', 'Vitek', 'Scarlett', 'Polaris', 'Vesta',
      ];
    }
    return [
      'Apple', 'Samsung', 'Xiaomi', 'Redmi', 'POCO', 'Honor', 'Huawei', 'Realme',
      'Oppo', 'Vivo', 'OnePlus', 'Google', 'Nothing', 'Tecno', 'Infinix', 'Nokia',
      'ZTE', 'Motorola', 'Meizu', 'Sony', 'Anker', 'Baseus', 'Ugreen', 'Hoco',
      'JBL', 'Marshall', 'Boya', 'TP-Link', 'Keenetic', 'Lenovo', 'HP', 'Asus',
      'Acer', 'Dell', 'MSI', 'LG', 'Artel', 'Shivaki', 'Bosch', 'Philips', 'Dyson',
    ];
  }

  if (cat === 'wardrobe') {
    if (sub === 'footwear') {
      return [
        'Nike', 'Adidas', 'Puma', 'Reebok', 'New Balance', 'Asics', 'Skechers',
        'ECCO', 'Geox', 'Salomon', 'Timberland', 'Dr. Martens', 'Vans', 'Converse',
        'Under Armour', 'Jordan', 'Fila', 'Lacoste', 'Tommy Hilfiger', 'Clarks',
        'Zara', 'H&M', 'Bershka', 'LC Waikiki', 'DeFacto', 'Koton', 'Loro Piana',
      ];
    }
    return [
      'Nike', 'Adidas', 'Zara', 'H&M', 'Puma', 'Reebok', 'New Balance', 'Under Armour',
      'Bershka', 'Pull&Bear', 'Stradivarius', 'Massimo Dutti', 'Mango', 'Uniqlo',
      'LC Waikiki', 'Koton', 'DeFacto', 'Colin’s', 'Mavi', 'Tommy Hilfiger', 'Calvin Klein',
      'Lacoste', 'Levi’s', 'Ralph Lauren', 'Hugo Boss', 'Armani', 'Gucci', 'Louis Vuitton',
      'The North Face', 'Columbia', 'Stone Island', 'Carhartt', 'Terra Pro', 'Selfmade',
      'Just', 'Oodji', 'Gloria Jeans', 'Ostin', 'Befree',
    ];
  }

  if (cat === 'home') {
    return [
      'IKEA', 'Artel', 'Shivaki', 'Hofmann', 'Philips', 'Bosch', 'Tefal', 'Braun',
      'Xiaomi', 'Dyson', 'Rondell', 'Kukmara', 'Luminarc', 'Bohemia', 'Karcher',
      'Hoff', 'Askona', 'Ormatek', 'English Home', 'Madame Coco', 'Karaca', 'Arzum',
    ];
  }

  if (cat === 'beauty-health-sport') {
    if (sub === 'sports') {
      return [
        'Nike', 'Adidas', 'Puma', 'Reebok', 'Under Armour', 'Asics', 'New Balance',
        'Decathlon', 'Domyos', 'Salomon', 'The North Face', 'Columbia', 'Speedo',
        'Wilson', 'Head', 'Molten', 'Optimum Nutrition', 'Myprotein', 'Xiaomi', 'Garmin',
      ];
    }
    return [
      'La Roche-Posay', 'CeraVe', 'The Ordinary', 'Bioderma', 'Eucerin', 'Neutrogena',
      'COSRX', 'Beauty of Joseon', 'Innisfree', 'Laneige', 'Missha', 'Dr. Jart+',
      'L’Oréal', 'Garnier', 'Nivea', 'Maybelline', 'NYX', 'MAC', 'Estée Lauder',
      'Dior', 'Chanel', 'Tom Ford', 'YSL', 'Giorgio Armani', 'Versace', 'Calvin Klein',
      'Hugo Boss', 'Gucci', 'Dolce & Gabbana', 'Creed', 'Byredo', 'Kilian', 'Dyson',
      'Philips', 'Braun', 'Solgar', 'Now Foods', 'California Gold', 'Syoss', 'Head & Shoulders',
    ];
  }

  if (cat === 'family-leisure') {
    return [
      'LEGO', 'Mattel', 'Hasbro', 'Barbie', 'Hot Wheels', 'Fisher-Price', 'Chicco',
      'Cybex', 'Pampers', 'Huggies', 'Merries', 'Royal Canin', 'Purina', 'Whiskas',
      'ErichKrause', 'Parker', 'Casio', 'Moleskine',
    ];
  }

  if (cat === 'classifieds') {
    if (sub === 'transport' || ssub === 'cars') {
      return [
        'Chevrolet', 'Kia', 'Hyundai', 'Toyota', 'BYD', 'Chery', 'Jetour', 'Haval',
        'Geely', 'Zeekr', 'Li Auto', 'Changan', 'Ravon', 'Daewoo', 'Lada',
        'Mercedes-Benz', 'BMW', 'Audi', 'Volkswagen', 'Skoda', 'Lexus', 'Nissan',
        'Honda', 'Mazda', 'Ford', 'Range Rover', 'Porsche', 'Tesla',
      ];
    }
    return [];
  }

  return [
    'Apple', 'Samsung', 'Xiaomi', 'Nike', 'Adidas', 'Artel', 'Bosch', 'Anker',
    'Baseus', 'Ugreen', 'JBL', 'Lenovo', 'HP', 'Zara', 'LC Waikiki', 'Dior',
  ];
}

const BRAND_MODELS: Record<string, string[]> = {
  apple: [
    'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16',
    'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15',
    'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14', 'iPhone 13 Pro', 'iPhone 13', 'iPhone 12', 'iPhone 11',
    'AirPods Pro 2', 'AirPods 4', 'AirPods 3', 'AirPods Max',
    'MacBook Air M3', 'MacBook Air M2', 'MacBook Pro 14 M3', 'MacBook Pro 16 M3',
    'iPad Air M2', 'iPad Pro M4', 'iPad 10', 'Apple Watch Series 10', 'Apple Watch Ultra 2',
  ],
  samsung: [
    'Galaxy S25 Ultra', 'Galaxy S25+', 'Galaxy S25',
    'Galaxy S24 Ultra', 'Galaxy S24+', 'Galaxy S24', 'Galaxy S23 Ultra', 'Galaxy S23',
    'Galaxy A55 5G', 'Galaxy A54', 'Galaxy A35 5G', 'Galaxy A25', 'Galaxy A16', 'Galaxy A15', 'Galaxy A05s',
    'Galaxy Z Fold 6', 'Galaxy Z Flip 6', 'Galaxy Tab S9', 'Galaxy Buds 3 Pro', 'Galaxy Watch 7',
  ],
  xiaomi: [
    'Xiaomi 15 Ultra', 'Xiaomi 15', 'Xiaomi 14 Ultra', 'Xiaomi 14', 'Xiaomi 14T Pro', 'Xiaomi 13T',
    'Redmi Note 14 Pro+', 'Redmi Note 14 Pro', 'Redmi Note 14', 'Redmi Note 13 Pro', 'Redmi Note 13',
    'Redmi 14C', 'Redmi 13C', 'Redmi A3', 'POCO X7 Pro', 'POCO X6 Pro', 'POCO F6', 'POCO M6 Pro',
    'Xiaomi Pad 6', 'Mi Band 9', 'Redmi Buds 6', 'Mi Router AX3000',
  ],
  redmi: [
    'Redmi Note 14 Pro+', 'Redmi Note 14 Pro', 'Redmi Note 14',
    'Redmi Note 13 Pro+', 'Redmi Note 13 Pro', 'Redmi Note 13', 'Redmi Note 12',
    'Redmi 14C', 'Redmi 13C', 'Redmi 13', 'Redmi 12', 'Redmi A3', 'Redmi Buds 5',
  ],
  poco: ['POCO X7 Pro', 'POCO X6 Pro', 'POCO X6', 'POCO F6 Pro', 'POCO F6', 'POCO M6 Pro', 'POCO C65'],
  honor: ['Honor Magic 7 Pro', 'Honor Magic 6 Pro', 'Honor 200 Pro', 'Honor 200', 'Honor X9c', 'Honor X9b', 'Honor X8b', 'Honor X7c'],
  huawei: ['Pura 70 Ultra', 'Pura 70', 'Nova 12s', 'MatePad 11.5', 'Watch GT 5', 'Watch Fit 3', 'FreeBuds Pro 3', 'B311 4G Router'],
  realme: ['Realme 13 Pro+', 'Realme 12 Pro', 'Realme C67', 'Realme C61', 'Realme GT 6T'],
  oppo: ['Reno 12 Pro', 'Reno 12', 'A78', 'A58', 'A38'],
  vivo: ['V40 Pro', 'V30', 'Y100', 'Y36', 'Y28'],
  tecno: ['Camon 30 Pro', 'Camon 30', 'Spark 30 Pro', 'Spark 20', 'Pova 6 Pro'],
  infinix: ['Note 40 Pro', 'Note 40', 'Hot 50 Pro', 'Hot 40', 'Zero 40'],
  google: ['Pixel 9 Pro XL', 'Pixel 9 Pro', 'Pixel 9', 'Pixel 8a', 'Pixel 8 Pro', 'Pixel 8'],
  chevrolet: ['Cobalt', 'Gentra', 'Onix', 'Tracker', 'Malibu 2', 'Monza', 'Damas', 'Labo', 'Spark', 'Lacetti', 'Nexia 3', 'Captiva', 'Equinox'],
  kia: ['K5', 'Sportage', 'Seltos', 'Sonet', 'Sorento', 'Carnival', 'Cerato', 'K8'],
  hyundai: ['Elantra', 'Sonata', 'Tucson', 'Santa Fe', 'Palisade', 'Accent', 'Creta'],
  toyota: ['Camry', 'Corolla', 'RAV4', 'Land Cruiser 300', 'Prado', 'Highlander'],
  byd: ['Song Plus Champion', 'Chazor', 'Han', 'Seal', 'Yuan Plus', 'Seagull', 'Qin Plus'],
  chery: ['Tiggo 7 Pro', 'Tiggo 8 Pro', 'Arrizo 6 Pro', 'Tiggo 4 Pro'],
  jbl: ['Flip 6', 'Charge 5', 'Extreme 4', 'PartyBox 120', 'Tune 770NC', 'Tune Beam', 'Go 4'],
  dyson: ['Airwrap Complete', 'Supersonic HD15', 'V15 Detect', 'V12 Detect Slim', 'Airstrait'],
  anker: ['Nano II 65W', 'GaNPrime 100W', 'PowerCore 20000', 'MagGo 10000', 'Soundcore Liberty 4 NC'],
  baseus: ['GaN5 Pro 65W', 'Blade 100W', 'Adaman 20000mAh', 'Bowie M2s', 'Crystal Clear Case'],
  ugreen: ['Nexode 65W', 'Nexode 100W', 'PB205 25000mAh', 'HiTune Max5', 'USB-C Hub 6-in-1'],
  boya: ['BY-M1', 'BY-V2', 'BY-V1', 'BY-WM3T2', 'BOYALINK'],
  'tp-link': ['Archer AX53', 'Archer AX23', 'Archer C64', 'Archer MR600 4G', 'Deco X50', 'M7350'],
};

export function getPopularModelsForBrand(brand: string): string[] {
  const key = (brand || '').trim().toLowerCase();
  if (!key) return [];
  return BRAND_MODELS[key] || [];
}

/**
 * Serializes active attribute filters in bounded key-aware format: "key:v1,v2|key2:v3".
 */
export function serializeAttrFilters(selected: Record<string, string[]>): string {
  return Object.entries(selected)
    .filter(([k, vals]) => Boolean(k) && Array.isArray(vals) && vals.length > 0)
    .slice(0, 8)
    .map(([k, vals]) => `${k}:${vals.slice(0, 12).join(',')}`)
    .join('|');
}

export function parseAttrFilters(raw: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!raw || !raw.trim()) return out;
  const chunks = raw.split('|').slice(0, 8);
  for (const chunk of chunks) {
    const idx = chunk.indexOf(':');
    if (idx <= 0) continue;
    const k = chunk.slice(0, idx).trim();
    if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const vals = chunk
      .slice(idx + 1)
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 12);
    if (vals.length > 0) out[k] = vals;
  }
  return out;
}

/**
 * Converts structured seller attribute selections into clean product specs array
 * (localized label as key so ProductPage displays them nicely with zero extra DB columns).
 */
export function buildSpecsFromGuidedAttrs(
  groups: CategoryFilterGroup[],
  values: Record<string, string[]>,
  locale: Locale,
  extraSpecs: Array<{ key: string; value: string }> = []
): Array<{ key: string; value: string }> {
  const specs: Array<{ key: string; value: string }> = [];
  for (const group of groups) {
    const rawVals = (values[group.key] || []).map((v) => v.trim()).filter(Boolean);
    if (rawVals.length === 0) continue;
    const keyLabel = (group.label[locale] || group.label.ru || group.key).slice(0, 60);
    const valText = rawVals.join(', ').slice(0, 120);
    if (keyLabel && valText) {
      specs.push({ key: keyLabel, value: valText });
    }
  }
  for (const row of extraSpecs) {
    const k = row.key.trim().slice(0, 60);
    const v = row.value.trim().slice(0, 120);
    if (k && v && specs.length < 20) {
      specs.push({ key: k, value: v });
    }
  }
  return specs.slice(0, 20);
}

/**
 * Best-effort restores guided attributes from an existing product's specs when editing.
 */
export function extractGuidedAttrsFromSpecs(
  groups: CategoryFilterGroup[],
  specs: Array<{ key: string; value: string }> = []
): { attrs: Record<string, string[]>; extra: Array<{ key: string; value: string }> } {
  const attrs: Record<string, string[]> = {};
  const extra: Array<{ key: string; value: string }> = [];

  for (const spec of specs) {
    const kNorm = spec.key.trim().toLowerCase();
    const matched = groups.find((g) => {
      const labels = [g.key, g.label.ru, g.label.en, g.label.tg, g.label['uz-Latn'], g.label['uz-Cyrl']];
      return labels.some((lbl) => lbl && lbl.trim().toLowerCase() === kNorm);
    });
    if (matched) {
      const parts = spec.value
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length > 0) attrs[matched.key] = parts;
    } else if (spec.key.trim() && spec.value.trim()) {
      extra.push({ key: spec.key, value: spec.value });
    }
  }
  return { attrs, extra };
}

export function getConditionLabel(cond: string, locale: Locale): string {
  if (cond === 'NEW') {
    return locale === 'ru'
      ? 'Новый'
      : locale === 'tg'
        ? 'Нав'
        : locale === 'uz-Latn'
          ? 'Yangi'
          : locale === 'uz-Cyrl'
            ? 'Янги'
            : 'New';
  }
  if (cond === 'OPEN_BOX') {
    return locale === 'ru'
      ? 'Открытая коробка'
      : locale === 'tg'
        ? 'Қуттии кушода'
        : locale === 'uz-Latn'
          ? 'Ochilgan quti'
          : locale === 'uz-Cyrl'
            ? 'Очилган қути'
            : 'Open box';
  }
  return locale === 'ru'
    ? 'Б/у / восст.'
    : locale === 'tg'
      ? 'Истифодашуда'
      : locale === 'uz-Latn'
        ? 'Ishlatilgan'
        : locale === 'uz-Cyrl'
          ? 'Ишлатилган'
          : 'Refurbished';
}
