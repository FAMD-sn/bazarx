import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  MessageSquare,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  Upload,
} from '../components/BazarIcons';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import type { Locale } from '../lib/types';

interface GuideStep {
  num: string;
  title: string;
  body: string;
  icon: 'search' | 'heart' | 'star' | 'chat' | 'app' | 'store' | 'upload' | 'shield';
}

interface GuideCopy {
  kicker: string;
  title: string;
  intro: string;
  buyerTab: string;
  sellerTab: string;
  buyerSteps: GuideStep[];
  sellerSteps: GuideStep[];
  tipsTitle: string;
  tips: string[];
  ctaCatalog: string;
  ctaSeller: string;
  privacyLink: string;
  deleteLink: string;
}

const COPY: Record<Locale, GuideCopy> = {
  ru: {
    kicker: 'Инструкция',
    title: 'Как пользоваться BAZARX',
    intro:
      'Короткое и понятное руководство для покупателей и продавцов Узбекистана и Таджикистана. Найдите товар, сравните цены и напишите продавцу напрямую — без комиссий платформы.',
    buyerTab: 'Покупателям',
    sellerTab: 'Продавцам',
    buyerSteps: [
      {
        num: '01',
        title: 'Выберите страну и город',
        body: 'Нажмите на название города сверху, выберите сначала страну (Узбекистан или Таджикистан), а затем нужный город. Каталог и валюта сразу подстроятся под ваш регион.',
        icon: 'search',
      },
      {
        num: '02',
        title: 'Ищите с умными подсказками',
        body: 'Начните вводить название товара — например, «роу» — и сразу увидите подсказки вроде «роутер», подходящие категории, бренды и живые товары. Также доступен каталог по разделам и фильтры.',
        icon: 'search',
      },
      {
        num: '03',
        title: 'Изучайте карточку и отзывы',
        body: 'На странице товара проверьте характеристики, наличие, цену в вашей валюте и отзывы покупателей. Откройте страницу магазина, чтобы увидеть его рейтинг, условия доставки и все товары.',
        icon: 'star',
      },
      {
        num: '04',
        title: 'Сохраняйте в избранное и корзину',
        body: 'Добавляйте понравившиеся позиции в избранное или корзину — это работает даже без регистрации и сохраняется на вашем устройстве.',
        icon: 'heart',
      },
      {
        num: '05',
        title: 'Свяжитесь с продавцом напрямую',
        body: 'Нажмите «Связаться» в карточке товара или на странице магазина и выберите удобный канал: встроенный чат BAZARX, Telegram, WhatsApp или звонок по телефону.',
        icon: 'chat',
      },
      {
        num: '06',
        title: 'Пользуйтесь как приложением',
        body: 'Установите BAZARX на телефон (Android-приложение или PWA для iPhone), чтобы получать уведомления о сообщениях и быстро открывать каталог в одно касание.',
        icon: 'app',
      },
    ],
    sellerSteps: [
      {
        num: '01',
        title: 'Создайте аккаунт продавца',
        body: 'Зарегистрируйтесь и выберите роль продавца, затем подтвердите номер через официального Telegram-бота BAZARX — это защищает площадку от спама и фейковых магазинов.',
        icon: 'shield',
      },
      {
        num: '02',
        title: 'Оформите магазин',
        body: 'Заполните название, описание, адрес, график работы, города доставки и каналы связи (телефон, Telegram, WhatsApp, Instagram). После проверки магазин получит отметку подтверждения.',
        icon: 'store',
      },
      {
        num: '03',
        title: 'Добавляйте товары с качественными фото',
        body: 'Указывайте понятное название, бренд, цену, наличие и чёткие фотографии без водяных знаков. Чем точнее описание, тем чаще ваш товар попадает в подсказки поиска.',
        icon: 'upload',
      },
      {
        num: '04',
        title: 'Отвечайте быстро и собирайте отзывы',
        body: 'Покупатели пишут вам напрямую без посредников. Быстрые ответы в чате, Telegram или по телефону повышают доверие и помогают собирать хорошие отзывы о товарах и магазине.',
        icon: 'chat',
      },
    ],
    tipsTitle: 'Безопасность сделок',
    tips: [
      'Договаривайтесь о способе оплаты и доставки напрямую с продавцом, проверяйте товар при получении.',
      'Используйте встроенный чат BAZARX или проверенные контакты из кнопки «Связаться» на странице магазина.',
      'Обращайте внимание на отметку подтверждённого магазина и реальные отзывы других покупателей.',
      'Если заметили подозрительное объявление, сообщите модераторам — мы оперативно проверим карточку.',
    ],
    ctaCatalog: 'Перейти в каталог',
    ctaSeller: 'Стать продавцом',
    privacyLink: 'Политика конфиденциальности',
    deleteLink: 'Удаление аккаунта',
  },
  tg: {
    kicker: 'Дастурамал',
    title: 'Чӣ тавр аз BAZARX истифода барем',
    intro:
      'Дастурамали кӯтоҳ ва фаҳмо барои харидорон ва фурӯшандагони Тоҷикистон ва Ӯзбекистон. Мол ёбед, нархҳоро муқоиса кунед ва мустақиман бо фурӯшанда тамос гиред.',
    buyerTab: 'Барои харидорон',
    sellerTab: 'Барои фурӯшандагон',
    buyerSteps: [
      {
        num: '01',
        title: 'Кишвар ва шаҳрро интихоб кунед',
        body: 'Дар қисми болоии сайт аввал кишвар ва баъд шаҳрро интихоб намоед. Нархҳо ва асъор фавран мутобиқ мешаванд.',
        icon: 'search',
      },
      {
        num: '02',
        title: 'Бо пешниҳодҳои ҷустуҷӯ пайдо кунед',
        body: 'Ҳангоми навиштани номи мол (масалан, «роу») система фавран пешниҳодҳо («роутер»), категорияҳо ва молҳои мувофиқро нишон медиҳад.',
        icon: 'search',
      },
      {
        num: '03',
        title: 'Тақризҳо ва мағозаро санҷед',
        body: 'Пеш аз харид баҳо, шарҳҳои харидорон ва саҳифаи мағозаро бинед, то шароити расонидан ва эътимоди фурӯшандаро фаҳмед.',
        icon: 'star',
      },
      {
        num: '04',
        title: 'Ба дӯстдошта ва сабад илова кунед',
        body: 'Молҳои писандидаро ҳатто бе сабти ном дар дастгоҳи худ нигоҳ доред.',
        icon: 'heart',
      },
      {
        num: '05',
        title: 'Мустақиман тамос гиред',
        body: 'Тугмаи «Тамос»-ро пахш карда, роҳи қулайро интихоб кунед: чати BAZARX, Telegram, WhatsApp ё занг.',
        icon: 'chat',
      },
    ],
    sellerSteps: [
      {
        num: '01',
        title: 'Ҳисоби фурӯшанда кушоед',
        body: 'Сабти ном карда, рақамро тавассути боти расмии Telegram тасдиқ намоед.',
        icon: 'shield',
      },
      {
        num: '02',
        title: 'Мағозаро пур кунед',
        body: 'Ном, суроға, вақти корӣ, шаҳрҳои расонидан ва каналҳои тамосро илова кунед.',
        icon: 'store',
      },
      {
        num: '03',
        title: 'Молҳоро ҷойгир кунед',
        body: 'Номи фаҳмо, нархи дақиқ ва аксҳои тоза илова намоед, то мол дар ҷустуҷӯ зуд ёфта шавад.',
        icon: 'upload',
      },
      {
        num: '04',
        title: 'Зуд ҷавоб диҳед',
        body: 'Муоширати зуд бо харидорон боварӣ ва тақризҳои хубро зиёд мекунад.',
        icon: 'chat',
      },
    ],
    tipsTitle: 'Амнияти харид',
    tips: [
      'Дар бораи пардохт ва расонидан мустақиман бо фурӯшанда маслиҳат кунед.',
      'Пеш аз пардохт мол ва тақризҳои мағозаро санҷед.',
      'Аз тугмаи ягонаи «Тамос» барои пайвасти бехатар истифода баред.',
    ],
    ctaCatalog: 'Кушодани каталог',
    ctaSeller: 'Фурӯшанда шудан',
    privacyLink: 'Сиёсати махфият',
    deleteLink: 'Нест кардани ҳисоб',
  },
  'uz-Latn': {
    kicker: 'Qo‘llanma',
    title: 'BAZARX dan qanday foydalaniladi',
    intro:
      'O‘zbekiston va Tojikiston xaridorlari hamda sotuvchilari uchun qisqa va tushunarli yo‘riqnoma. Mahsulot toping, sharhlarni ko‘ring va sotuvchi bilan bevosita bog‘laning.',
    buyerTab: 'Xaridorlar uchun',
    sellerTab: 'Sotuvchilar uchun',
    buyerSteps: [
      {
        num: '01',
        title: 'Davlat va shaharni tanlang',
        body: 'Yuqoridan avval davlatni, so‘ngra shahringizni tanlang — katalog va valyuta darhol moslashadi.',
        icon: 'search',
      },
      {
        num: '02',
        title: 'Aqlli qidiruvdan foydalaning',
        body: 'So‘z kiritishni boshlashingiz bilan (masalan, “rou”) tizim “router”, mos toifalar va mahsulotlarni taklif qiladi.',
        icon: 'search',
      },
      {
        num: '03',
        title: 'Do‘kon va sharhlarni ko‘ring',
        body: 'Xarid oldidan mahsulot va do‘kon sahifasidagi reyting, yetkazib berish shartlari hamda haqiqiy sharhlarni o‘qing.',
        icon: 'star',
      },
      {
        num: '04',
        title: 'Sevimlilar va savatga saqlang',
        body: 'Yoqqan mahsulotlarni ro‘yxatdan o‘tmasdan ham qurilmangizda saqlab qo‘yishingiz mumkin.',
        icon: 'heart',
      },
      {
        num: '05',
        title: 'Sotuvchi bilan bog‘laning',
        body: 'Bitta «Bog‘lanish» tugmasini bosib, o‘zingizga qulay usulni tanlang: chat, Telegram, WhatsApp yoki qo‘ng‘iroq.',
        icon: 'chat',
      },
    ],
    sellerSteps: [
      {
        num: '01',
        title: 'Sotuvchi akkauntini oching',
        body: 'Ro‘yxatdan o‘ting va Telegram-bot orqali raqamingizni tasdiqlang.',
        icon: 'shield',
      },
      {
        num: '02',
        title: 'Do‘kon sahifasini to‘ldiring',
        body: 'Do‘kon nomi, manzili, ish vaqti, yetkazib berish shaharlari va aloqa kanallarini kiriting.',
        icon: 'store',
      },
      {
        num: '03',
        title: 'Mahsulot qo‘shing',
        body: 'Aniq sarlavha, brend, narx va sifatli suratlar qidiruvda ko‘proq xaridor olib keladi.',
        icon: 'upload',
      },
      {
        num: '04',
        title: 'Tez javob bering',
        body: 'Tezkor aloqa ishonchni oshiradi va do‘koningizga ijobiy sharhlar keltiradi.',
        icon: 'chat',
      },
    ],
    tipsTitle: 'Xavfsiz xarid maslahatlari',
    tips: [
      'To‘lov va yetkazib berishni sotuvchi bilan bevosita kelishib oling.',
      'Tasdiqlangan do‘kon belgisi va xaridorlar sharhlariga e’tibor bering.',
      'Mahsulotni qabul qilishda holatini tekshirib oling.',
    ],
    ctaCatalog: 'Katalogga o‘tish',
    ctaSeller: 'Sotuvchi bo‘lish',
    privacyLink: 'Maxfiylik siyosati',
    deleteLink: 'Akkauntni o‘chirish',
  },
  'uz-Cyrl': {
    kicker: 'Қўлланма',
    title: 'BAZARX дан қандай фойдаланилади',
    intro:
      'Ўзбекистон ва Тожикистон харидорлари ҳамда сотувчилари учун қисқа ва тушунарли йўриқнома.',
    buyerTab: 'Харидорлар учун',
    sellerTab: 'Сотувчилар учун',
    buyerSteps: [
      {
        num: '01',
        title: 'Давлат ва шаҳарни танланг',
        body: 'Юқоридан аввал давлатни, сўнгра шаҳрингизни танланг — каталог ва валюта дарҳол мослашади.',
        icon: 'search',
      },
      {
        num: '02',
        title: 'Ақлли қидирувдан фойдаланинг',
        body: 'Сўз киритишни бошлашингиз билан (масалан, «роу») тизим «роутер», мос тоифалар ва маҳсулотларни таклиф қилади.',
        icon: 'search',
      },
      {
        num: '03',
        title: 'Дўкон ва шарҳларни кўринг',
        body: 'Харид олдидан маҳсулот ва дўкон саҳифасидаги рейтинг ҳамда ҳақиқий шарҳларни ўқинг.',
        icon: 'star',
      },
      {
        num: '04',
        title: 'Сотувчи билан боғланинг',
        body: 'Битта «Боғланиш» тугмасини босиб, қулай канални танланг: чат, Telegram, WhatsApp ёки қўнғироқ.',
        icon: 'chat',
      },
    ],
    sellerSteps: [
      {
        num: '01',
        title: 'Сотувчи аккаунтини очинг',
        body: 'Рўйхатдан ўтинг ва Telegram-бот орқали рақамингизни тасдиқланг.',
        icon: 'shield',
      },
      {
        num: '02',
        title: 'Дўкон саҳифасини тўлдиринг',
        body: 'Дўкон номи, манзили, иш вақти ва алоқа каналларини киритинг.',
        icon: 'store',
      },
      {
        num: '03',
        title: 'Маҳсулот қўшинг',
        body: 'Аниқ ном, нарх ва сифатли суратлар қидирувда кўпроқ харидор олиб келади.',
        icon: 'upload',
      },
    ],
    tipsTitle: 'Хавфсиз харид маслаҳатлари',
    tips: [
      'Тўлов ва етказиб беришни сотувчи билан бевосита келишиб олинг.',
      'Тасдиқланган дўкон белгиси ва шарҳларга эътибор беринг.',
    ],
    ctaCatalog: 'Каталогга ўтиш',
    ctaSeller: 'Сотувчи бўлиш',
    privacyLink: 'Махфийлик сиёсати',
    deleteLink: 'Аккаунтни ўчириш',
  },
  en: {
    kicker: 'User Guide',
    title: 'How to use BAZARX',
    intro:
      'A quick, straightforward guide for buyers and sellers across Uzbekistan and Tajikistan. Find products, read real reviews, and message sellers directly with zero platform commission.',
    buyerTab: 'For buyers',
    sellerTab: 'For sellers',
    buyerSteps: [
      {
        num: '01',
        title: 'Pick your country and city',
        body: 'Tap the location selector at the top, choose Uzbekistan or Tajikistan first, then select your city. Prices and listings adjust immediately.',
        icon: 'search',
      },
      {
        num: '02',
        title: 'Search with instant suggestions',
        body: 'Start typing a word — for example “rou” — and live suggestions like “router”, matching categories, brands, and products appear right away.',
        icon: 'search',
      },
      {
        num: '03',
        title: 'Check store and product reviews',
        body: 'Review specs, availability, delivery cities, and real buyer feedback on both product and store pages before ordering.',
        icon: 'star',
      },
      {
        num: '04',
        title: 'Save favorites and build a cart',
        body: 'Bookmark items or add them to your cart even without signing in — everything stays saved on your device.',
        icon: 'heart',
      },
      {
        num: '05',
        title: 'Contact the seller directly',
        body: 'Tap the single Contact button on any product or store page to choose between in-app chat, Telegram, WhatsApp, or phone call.',
        icon: 'chat',
      },
      {
        num: '06',
        title: 'Install the app',
        body: 'Use the Android app or install the web app on iPhone for faster access and message notifications.',
        icon: 'app',
      },
    ],
    sellerSteps: [
      {
        num: '01',
        title: 'Create a seller account',
        body: 'Register as a seller and verify your phone number through the official BAZARX Telegram bot to keep the marketplace trustworthy.',
        icon: 'shield',
      },
      {
        num: '02',
        title: 'Set up your store profile',
        body: 'Add your store name, description, working hours, delivery cities, and contact channels. Verified stores receive a trust badge.',
        icon: 'store',
      },
      {
        num: '03',
        title: 'Publish clear product listings',
        body: 'Use clear titles, brands, accurate prices, and clean photos so your items appear in search suggestions.',
        icon: 'upload',
      },
      {
        num: '04',
        title: 'Reply fast and earn great reviews',
        body: 'Buyers reach you directly with no middlemen. Quick replies help turn inquiries into repeat customers and positive store reviews.',
        icon: 'chat',
      },
    ],
    tipsTitle: 'Safe trading tips',
    tips: [
      'Confirm delivery and payment directly with the seller and inspect items on arrival.',
      'Use the Contact button inside BAZARX so you always reach the store’s verified channels.',
      'Look for the verified badge and real reviews from previous buyers.',
    ],
    ctaCatalog: 'Browse catalog',
    ctaSeller: 'Become a seller',
    privacyLink: 'Privacy Policy',
    deleteLink: 'Delete account',
  },
};

function StepIcon({ kind }: { kind: GuideStep['icon'] }) {
  const cls = 'h-5 w-5 text-[#007AFF] dark:text-[#0A84FF]';
  switch (kind) {
    case 'heart':
      return <Heart className={cls} strokeWidth={1.85} />;
    case 'star':
      return <Star className={cls} strokeWidth={1.85} />;
    case 'chat':
      return <MessageSquare className={cls} strokeWidth={1.85} />;
    case 'app':
      return <Smartphone className={cls} strokeWidth={1.85} />;
    case 'store':
      return <Store className={cls} strokeWidth={1.85} />;
    case 'upload':
      return <Upload className={cls} strokeWidth={1.85} />;
    case 'shield':
      return <ShieldCheck className={cls} strokeWidth={1.85} />;
    default:
      return <Search className={cls} strokeWidth={1.85} />;
  }
}

export function GuidePage() {
  const { locale } = useApp();
  const copy = COPY[locale] || COPY.ru;
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const steps = role === 'buyer' ? copy.buyerSteps : copy.sellerSteps;

  return (
    <main className="mk-container py-6 sm:py-10 max-w-4xl space-y-6">
      <section className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
            <BookOpen className="h-4 w-4" strokeWidth={2} />
            <span>{copy.kicker}</span>
          </div>
          <h1 className="font-display text-[26px] sm:text-[34px] font-extrabold text-[#111114] dark:text-white leading-tight text-balance">
            {copy.title}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#6E737D] dark:text-[#AEAEB2] leading-relaxed max-w-2xl">
            {copy.intro}
          </p>
        </div>

        {/* Interactive Buyer / Seller segmented switch */}
        <div
          role="tablist"
          className="inline-flex items-center p-1 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={role === 'buyer'}
            onClick={() => setRole('buyer')}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
              role === 'buyer'
                ? 'bg-white dark:bg-[#1C1C1E] text-[#111114] dark:text-white shadow-sm'
                : 'text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white'
            }`}
          >
            {copy.buyerTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'seller'}
            onClick={() => setRole('seller')}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
              role === 'seller'
                ? 'bg-white dark:bg-[#1C1C1E] text-[#111114] dark:text-white shadow-sm'
                : 'text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white'
            }`}
          >
            {copy.sellerTab}
          </button>
        </div>

        {/* Numbered step list separated cleanly by hairlines */}
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08] pt-2">
          {steps.map((step) => (
            <div key={step.num} className="flex items-start gap-4 py-4 first:pt-2 last:pb-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#007AFF]/[0.09] dark:bg-[#0A84FF]/[0.16]">
                <StepIcon kind={step.icon} />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[12px] font-semibold text-[#8E8E93] tabular-nums">
                    {step.num}.
                  </span>
                  <h2 className="font-display text-[16px] sm:text-[17px] font-bold text-[#111114] dark:text-white leading-snug">
                    {step.title}
                  </h2>
                </div>
                <p className="text-[13.5px] sm:text-[14px] text-[#4B5563] dark:text-[#C7C7CC] leading-relaxed">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Single primary CTA matching active tab */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            to={role === 'buyer' ? '/catalog' : '/for-sellers'}
            className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] px-5 text-[14px] font-semibold text-white transition-colors"
          >
            <span>{role === 'buyer' ? copy.ctaCatalog : copy.ctaSeller}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </section>

      {/* Safety tips */}
      <section className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={1.9} />
          <h2 className="font-display text-[18px] sm:text-[20px] font-extrabold text-[#111114] dark:text-white">
            {copy.tipsTitle}
          </h2>
        </div>
        <ul className="space-y-2.5">
          {copy.tips.map((tip, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[13.5px] sm:text-[14px] text-[#4B5563] dark:text-[#C7C7CC] leading-relaxed"
            >
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={2} />
              <span>{tip}</span>
            </li>
          ))}
        </ul>

        <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-[#007AFF] dark:text-[#0A84FF]">
          <Link to="/privacy" className="hover:underline">
            {copy.privacyLink}
          </Link>
          <Link to="/delete-account" className="hover:underline">
            {copy.deleteLink}
          </Link>
        </div>
      </section>
    </main>
  );
}
