import type { Category } from './types.ts';

function c3(
  id: string,
  slug: string,
  parentId: string,
  sortOrder: number,
  ru: string,
  tg: string,
  uzLatn: string,
  uzCyrl: string,
  en: string,
  iconKey = 'tag'
): Category {
  return {
    id,
    slug,
    parentId,
    sortOrder,
    iconKey,
    name: { ru, tg, 'uz-Latn': uzLatn, 'uz-Cyrl': uzCyrl, en },
  };
}

export function buildLevel3Categories(): Category[] {
  return [
    // Smartphones & Gadgets
    c3('ssub_ios', 'smartphones-apple', 'sub_smartphones', 1, 'Смартфоны Apple', 'Смартфонҳои Apple', 'Apple smartfonlari', 'Apple смартфонлари', 'Apple Smartphones'),
    c3('ssub_android', 'smartphones-android', 'sub_smartphones', 2, 'Смартфоны Android', 'Смартфонҳои Android', 'Android smartfonlari', 'Android смартфонлари', 'Android Smartphones'),
    c3('ssub_button_phones', 'button-phones', 'sub_smartphones', 3, 'Кнопочные телефоны', 'Телефонҳои тугмадор', 'Tugmali telefonlar', 'Тугмали телефонлар', 'Feature Phones'),
    c3('ssub_tablets', 'tablets', 'sub_smartphones', 4, 'Планшеты', 'Планшетҳо', 'Planshetlar', 'Планшетлар', 'Tablets'),
    c3('ssub_smartwatch', 'smartwatches', 'sub_smartphones', 5, 'Смарт-часы и браслеты', 'Соатҳои ҳушманд', 'Smart-soatlar', 'Смарт-соатлар', 'Smartwatches'),
    c3('ssub_ereaders', 'e-readers', 'sub_smartphones', 6, 'Электронные книги', 'Китобҳои электронӣ', 'Elektron kitoblar', 'Электрон китоблар', 'E-Readers'),

    // Laptops & PCs
    c3('ssub_notebooks', 'notebooks', 'sub_laptops', 1, 'Ноутбуки', 'Ноутбукҳо', 'Noutbuklar', 'Ноутбуклар', 'Laptops'),
    c3('ssub_gaming_pc', 'gaming-pcs', 'sub_laptops', 2, 'Игровые ПК и системники', 'Компютерҳои бозӣ', 'Oʻyin kompyuterlari', 'Ўйин компьютерлари', 'Gaming PCs'),
    c3('ssub_monitors', 'monitors', 'sub_laptops', 3, 'Мониторы', 'Мониторҳо', 'Monitorlar', 'Мониторлар', 'Monitors'),
    c3('ssub_pc_parts', 'pc-components', 'sub_laptops', 4, 'Комплектующие', 'Қисмҳои компютер', 'Kompyuter qismlari', 'Компьютер қисмлари', 'PC Components'),
    c3('ssub_mice_kb', 'mice-keyboards', 'sub_laptops', 5, 'Мыши и клавиатуры', 'Мушак ва клавиатура', 'Sichqoncha va klaviatura', 'Сичқонча ва клавиатура', 'Mice & Keyboards'),
    c3('ssub_printers', 'printers-scanners', 'sub_laptops', 6, 'Принтеры и сканеры', 'Принтер ва сканерҳо', 'Printer va skanerlar', 'Принтер ва сканерлар', 'Printers & Scanners'),
    c3('ssub_laptop_bags', 'laptop-bags', 'sub_laptops', 7, 'Сумки и подставки для ноутбуков', 'Сумкаҳои ноутбук', 'Noutbuk sumkalari', 'Ноутбук сумкалари', 'Laptop Bags & Stands'),

    // Tech & Phone Accessories
    c3('ssub_chargers', 'chargers-powerbanks', 'sub_tech_accessories', 1, 'Зарядные устройства и повербанки', 'Пуркунанда ва повербанкҳо', 'Zaryadlovchilar va poverbank', 'Зарядловчилар ва повербанк', 'Chargers & Power Banks'),
    c3('ssub_cases', 'phone-cases-glass', 'sub_tech_accessories', 2, 'Чехлы и защитные стёкла', 'Ғилоф ва шишаҳои муҳофизавӣ', 'Gʻiloflar va oynalar', 'Ғилофлар ва ойналар', 'Cases & Screen Protectors'),
    c3('ssub_earbuds', 'headphones-earbuds', 'sub_tech_accessories', 3, 'Наушники и гарнитуры', 'Гӯшмонакҳо', 'Quloqchinlar', 'Қулоқчинлар', 'Headphones & Earbuds'),
    c3('ssub_phone_holders', 'phone-holders', 'sub_tech_accessories', 4, 'Держатели и подставки', 'Дорандагони телефон', 'Telefon tutqichlari', 'Телефон тутқичлари', 'Phone Holders & Stands'),
    c3('ssub_phone_mics', 'smartphone-microphones', 'sub_tech_accessories', 5, 'Микрофоны для смартфонов', 'Микрофонҳо барои телефон', 'Smartfon mikrofonlari', 'Смартфон микрофонлари', 'Smartphone Microphones'),
    c3('ssub_cables', 'cables-adapters', 'sub_tech_accessories', 6, 'Кабели и переходники', 'Кабел ва переходникҳо', 'Kabel va oʻtkazgichlar', 'Кабель ва ўтказгичлар', 'Cables & Adapters'),
    c3('ssub_tripods', 'tripods-selfie-sticks', 'sub_tech_accessories', 7, 'Штативы и селфи-палки', 'Штатив ва селфи-чӯбҳо', 'Shtativ va selfi tayoqlar', 'Штатив ва селфи таёқлар', 'Tripods & Selfie Sticks'),
    c3('ssub_routers', 'routers-wifi', 'sub_tech_accessories', 8, 'Роутеры и Wi-Fi', 'Роутер ва Wi-Fi', 'Router va Wi-Fi', 'Роутер ва Wi-Fi', 'Routers & Wi-Fi'),
    c3('ssub_memory', 'memory-cards-flash', 'sub_tech_accessories', 9, 'Карты памяти и флешки', 'Корти хотира ва флешка', 'Xotira kartalari va fleshka', 'Хотира карталари ва флешка', 'Memory Cards & Flash Drives'),
    c3('ssub_speakers', 'portable-speakers', 'sub_tech_accessories', 10, 'Портативные колонки и аудио', 'Баландгӯякҳо', 'Kolonkalar va audio', 'Колонкалар ва аудио', 'Portable Speakers & Audio'),
    c3('ssub_car_tech', 'car-accessories-tech', 'sub_tech_accessories', 11, 'Автоэлектроника и зарядки', 'Электроникаи мошин', 'Avto elektronika', 'Авто электроника', 'Car Tech & Chargers'),

    // Appliances
    c3('ssub_tvs', 'tvs-video', 'sub_appliances', 1, 'Телевизоры и приставки', 'Телевизорҳо', 'Televizorlar va pristavkalar', 'Телевизорлар ва приставкалар', 'TVs & Streaming'),
    c3('ssub_kitchen_app', 'kitchen-appliances', 'sub_appliances', 2, 'Техника для кухни', 'Барои ошхона', 'Oshxona texnikasi', 'Ошхона техникаси', 'Kitchen Appliances'),
    c3('ssub_coffee_kettles', 'coffee-kettles', 'sub_appliances', 3, 'Чайники и кофеварки', 'Чойник ва қаҳвасозҳо', 'Choynak va qahva qaynatgich', 'Чойник ва қаҳва қайнатгич', 'Kettles & Coffee Makers'),
    c3('ssub_cleaning_app', 'vacuums-cleaning', 'sub_appliances', 4, 'Пылесосы и уборка', 'Чангкашакҳо', 'Changyutgichlar', 'Чангютгичлар', 'Vacuums & Cleaning'),
    c3('ssub_climate_app', 'climate-control', 'sub_appliances', 5, 'Кондиционеры и обогрев', 'Кондитсионерҳо', 'Konditsionerlar', 'Кондиционерлар', 'Climate Control'),
    c3('ssub_laundry_app', 'washing-machines', 'sub_appliances', 6, 'Стиральные машины', 'Мошинҳои ҷомашӯӣ', 'Kir yuvish mashinalari', 'Кир ювиш машиналари', 'Washing Machines'),
    c3('ssub_irons', 'irons-garment-care', 'sub_appliances', 7, 'Утюги и отпариватели', 'Дарзмолҳо', 'Dazmol va bugʻlagichlar', 'Дазмол ва буғлагичлар', 'Irons & Steamers'),

    // Clothing
    c3('ssub_men_clothes', 'mens-clothing', 'sub_clothing', 1, 'Мужская одежда', 'Либоси мардона', 'Erkaklar kiyimi', 'Эркаклар кийими', "Men's Clothing"),
    c3('ssub_women_clothes', 'womens-clothing', 'sub_clothing', 2, 'Женская одежда', 'Либоси занона', 'Ayollar kiyimi', 'Аёллар кийими', "Women's Clothing"),
    c3('ssub_kids_clothes', 'kids-clothing', 'sub_clothing', 3, 'Детская одежда', 'Либоси кӯдакона', 'Bolalar kiyimi', 'Болалар кийими', "Kids' Clothing"),
    c3('ssub_outerwear', 'outerwear', 'sub_clothing', 4, 'Верхняя одежда', 'Либоси берунӣ', 'Ustki kiyimlar', 'Устки кийимлар', 'Outerwear'),
    c3('ssub_sport_clothes', 'sportswear-clothing', 'sub_clothing', 5, 'Спортивная одежда', 'Либоси варзишӣ', 'Sport kiyimlari', 'Спорт кийимлари', 'Sportswear'),
    c3('ssub_headwear', 'headwear-accessories', 'sub_clothing', 6, 'Головные уборы и шарфы', 'Кулоҳ ва гарданбандҳо', 'Bosh kiyim va sharflar', 'Бош кийим ва шарфлар', 'Headwear & Scarves'),

    // Footwear
    c3('ssub_sneakers', 'sneakers', 'sub_footwear', 1, 'Кроссовки и кеды', 'Кроссовкаҳо', 'Krossovkalar', 'Кроссовкалар', 'Sneakers'),
    c3('ssub_boots', 'boots', 'sub_footwear', 2, 'Ботинки и сапоги', 'Мӯза ва ботинка', 'Etik va botinkalar', 'Этик ва ботинкалар', 'Boots'),
    c3('ssub_classic_shoes', 'classic-shoes', 'sub_footwear', 3, 'Туфли и лоферы', 'Туфлиҳо', 'Tufli va loferlar', 'Туфли ва лоферлар', 'Dress Shoes'),
    c3('ssub_sandals', 'sandals-slippers', 'sub_footwear', 4, 'Сандалии и сланцы', 'Сандалҳо', 'Sandal va shippaklar', 'Сандал ва шиппаклар', 'Sandals & Slides'),

    // Accessories & Jewelry
    c3('ssub_bags', 'bags-backpacks', 'sub_accessories_jewelry', 1, 'Сумки и рюкзаки', 'Сумка ва ҷузвдон', 'Sumka va ryukzaklar', 'Сумка ва рюкзаклар', 'Bags & Backpacks'),
    c3('ssub_watches', 'watches', 'sub_accessories_jewelry', 2, 'Часы', 'Соатҳо', 'Soatlar', 'Соатлар', 'Watches'),
    c3('ssub_glasses', 'eyewear', 'sub_accessories_jewelry', 3, 'Очки', 'Айнакҳо', 'Koʻzoynaklar', 'Кўзойнаклар', 'Eyewear'),
    c3('ssub_jewelry', 'jewelry-bijouterie', 'sub_accessories_jewelry', 4, 'Украшения', 'Ороишот', 'Taqinchoqlar', 'Тақинчоқлар', 'Jewelry'),

    // Home Goods
    c3('ssub_textile', 'home-textile', 'sub_home_goods', 1, 'Текстиль и постельное', 'Матоъ ва ҷойпӯш', 'Tekstil va choyshablar', 'Текстил ва чойшаблар', 'Home Textile'),
    c3('ssub_dishes', 'tableware', 'sub_home_goods', 2, 'Посуда и сервировка', 'Зарфҳо', 'Idish-tovoqlar', 'Идиш-товоқлар', 'Tableware'),
    c3('ssub_lighting', 'lighting', 'sub_home_goods', 3, 'Освещение', 'Равшандиҳӣ', 'Yoritish', 'Ёритиш', 'Lighting'),
    c3('ssub_decor', 'decor', 'sub_home_goods', 4, 'Декор и интерьер', 'Ороиши хона', 'Dekor va interyer', 'Декор ва интерьер', 'Decor'),
    c3('ssub_organizers', 'organizers-storage', 'sub_home_goods', 5, 'Органайзеры и хранение', 'Қуттиҳои нигоҳдорӣ', 'Saqlash qutilari', 'Сақлаш қутилари', 'Organizers & Storage'),

    // Furniture
    c3('ssub_sofas', 'sofas-armchairs', 'sub_furniture', 1, 'Диваны и кресла', 'Диван ва курсиҳо', 'Divan va kreslolar', 'Диван ва креслолар', 'Sofas & Armchairs'),
    c3('ssub_tables', 'tables-chairs', 'sub_furniture', 2, 'Столы и стулья', 'Миз ва курсиҳо', 'Stol va stullar', 'Стол ва стуллар', 'Tables & Chairs'),
    c3('ssub_beds', 'beds-mattresses', 'sub_furniture', 3, 'Кровати и матрасы', 'Кат ва матрасҳо', 'Krovat va matraslar', 'Кроват ва матраслар', 'Beds & Mattresses'),
    c3('ssub_wardrobes', 'cabinets-storage', 'sub_furniture', 4, 'Шкафы и хранение', 'Ҷевонҳо', 'Shkaflar', 'Шкафлар', 'Cabinets & Storage'),

    // Household Chemicals
    c3('ssub_laundry_det', 'laundry-detergents', 'sub_household_chemicals', 1, 'Для стирки', 'Барои шустушӯ', 'Kir yuvish vositalari', 'Кир ювиш воситалари', 'Laundry Detergents'),
    c3('ssub_surface_clean', 'cleaning-supplies', 'sub_household_chemicals', 2, 'Для уборки', 'Барои тозакунӣ', 'Tozalash vositalari', 'Тозалаш воситалари', 'Cleaning Supplies'),

    // Garden
    c3('ssub_garden_tools', 'garden-tools', 'sub_garden', 1, 'Садовый инструмент', 'Асбобҳои боғ', 'Bogʻ asboblari', 'Боғ асбоблари', 'Garden Tools'),
    c3('ssub_seeds_plants', 'seeds-plants', 'sub_garden', 2, 'Семена и растения', 'Тухмӣ ва растанӣ', 'Urugʻ va oʻsimliklar', 'Уруғ ва ўсимликлар', 'Seeds & Plants'),

    // Beauty
    c3('ssub_skincare', 'skincare', 'sub_beauty', 1, 'Уход за кожей', 'Нигоҳубини пӯст', 'Teri parvarishi', 'Тери парвариши', 'Skincare'),
    c3('ssub_makeup', 'makeup', 'sub_beauty', 2, 'Макияж', 'Ороиши рӯй', 'Pardoz vositalari', 'Пардоз воситалари', 'Makeup'),
    c3('ssub_perfume', 'perfumes', 'sub_beauty', 3, 'Парфюмерия', 'Атриёт', 'Atirlar', 'Атирлар', 'Perfumes'),
    c3('ssub_haircare', 'haircare', 'sub_beauty', 4, 'Уход за волосами', 'Нигоҳубини мӯй', 'Soch parvarishi', 'Соч парвариши', 'Haircare'),
    c3('ssub_beauty_dev', 'beauty-devices', 'sub_beauty', 5, 'Фены и бьюти-гаджеты', 'Фен ва дастгоҳҳои зебоӣ', 'Fen va goʻzallik texnikasi', 'Фен ва гўзаллик техникаси', 'Hair Dryers & Beauty Tech'),

    // Health
    c3('ssub_vitamins', 'vitamins-supplements', 'sub_health', 1, 'Витамины и БАДы', 'Витаминҳо', 'Vitaminlar', 'Витаминлар', 'Vitamins & Supplements'),
    c3('ssub_med_devices', 'health-devices', 'sub_health', 2, 'Приборы для здоровья', 'Дастгоҳҳои саломатӣ', 'Salomatlik asboblari', 'Саломатлик асбоблари', 'Health Devices'),

    // Sports
    c3('ssub_fitness', 'fitness-equipment', 'sub_sports', 1, 'Фитнес и тренажёры', 'Фитнес ва тренажерҳо', 'Fitnes va trenajyorlar', 'Фитнес ва тренажёрлар', 'Fitness Equipment'),
    c3('ssub_sportswear', 'sportswear', 'sub_sports', 2, 'Спортивная экипировка', 'Лавозимоти варзишӣ', 'Sport jihozlari', 'Спорт жиҳозлари', 'Sports Gear'),
    c3('ssub_bicycles', 'bicycles-scooters', 'sub_sports', 3, 'Велосипеды и самокаты', 'Велосипед ва самокат', 'Velosiped va samokat', 'Велосипед ва самокат', 'Bikes & Scooters'),

    // Family & Leisure
    c3('ssub_board_games', 'board-games', 'sub_toys', 1, 'Настольные игры', 'Бозиҳои рӯимизӣ', 'Stol oʻyinlari', 'Стол ўйинлари', 'Board Games'),
    c3('ssub_kids_toys', 'kids-toys', 'sub_toys', 2, 'Развивающие игрушки', 'Бозичаҳои рушддиҳанда', 'Rivojlantiruvchi oʻyinchoqlar', 'Ривожлантирувчи ўйинчоқлар', 'Educational Toys'),
    c3('ssub_fiction', 'fiction-books', 'sub_books', 1, 'Художественная литература', 'Адабиёти бадеӣ', 'Badiiy adabiyot', 'Бадиий адабиёт', 'Fiction'),
    c3('ssub_business_books', 'business-books', 'sub_books', 2, 'Бизнес и саморазвитие', 'Бизнес ва рушд', 'Biznes va oʻzini rivojlantirish', 'Бизнес ва ўзини ривожлантириш', 'Business & Self-Help'),
    c3('ssub_office_supplies', 'office-supplies', 'sub_stationery', 1, 'Офисные принадлежности', 'Лавозимоти офис', 'Ofis jihozlari', 'Офис жиҳозлари', 'Office Supplies'),
    c3('ssub_school_supplies', 'school-supplies', 'sub_stationery', 2, 'Школьные товары', 'Молҳои мактабӣ', 'Maktab tovarlari', 'Мактаб товарлари', 'School Supplies'),
    c3('ssub_pet_food', 'pet-food', 'sub_pets', 1, 'Корма', 'Хӯроки ҳайвонот', 'Hayvonlar ozuqasi', 'Ҳайвонлар озуқаси', 'Pet Food'),
    c3('ssub_pet_acc', 'pet-accessories', 'sub_pets', 2, 'Аксессуары для питомцев', 'Лавозимоти ҳайвонот', 'Uy hayvonlari jihozlari', 'Уй ҳайвонлари жиҳозлари', 'Pet Accessories'),
    c3('ssub_tea_coffee', 'tea-coffee', 'sub_food', 1, 'Чай и кофе', 'Чой ва қаҳва', 'Choy va qahva', 'Чой ва қаҳва', 'Tea & Coffee'),
    c3('ssub_sweets', 'sweets-snacks', 'sub_food', 2, 'Сладости и снеки', 'Шириниҳо', 'Shirinliklar va sneklar', 'Ширинликлар ва снеклар', 'Sweets & Snacks'),

    // Classifieds
    c3('ssub_cars', 'cars', 'sub_transport', 1, 'Легковые авто', 'Мошинҳои сабукрав', 'Yengil avtomobillar', 'Енгил автомобиллар', 'Cars'),
    c3('ssub_auto_parts', 'auto-parts', 'sub_transport', 2, 'Автозапчасти', 'Қисмҳои эҳтиётӣ', 'Avto ehtiyot qismlar', 'Авто эҳтиёт қисмлар', 'Auto Parts'),
    c3('ssub_apt_rent', 'apartments-rent', 'sub_apartments', 1, 'Аренда квартир', 'Иҷораи хона', 'Kvartira ijarasi', 'Квартира ижараси', 'Apartment Rentals'),
    c3('ssub_apt_sale', 'apartments-sale', 'sub_apartments', 2, 'Продажа недвижимости', 'Фурӯши амвол', 'Koʻchmas mulk savdosi', 'Кўчмас мулк савдоси', 'Real Estate Sale'),
    c3('ssub_repair_svc', 'repair-services', 'sub_services', 1, 'Ремонт и установка', 'Таъмир ва насб', 'Taʼmirlash va oʻrnatish', 'Таъмирлаш ва ўрнатиш', 'Repair & Setup'),
    c3('ssub_edu_svc', 'education-services', 'sub_services', 2, 'Обучение и курсы', 'Курсҳо ва омӯзиш', 'Taʼlim va kurslar', 'Таълим ва курслар', 'Courses & Tutoring'),
  ];
}
