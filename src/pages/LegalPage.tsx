import { ShieldCheck } from '../components/BazarIcons';
import { useApp } from '../lib/appContext';
import type { Locale } from '../lib/types';

interface LegalCopy {
  badge: string;
  title: string;
  subtitle: string;
  sections: Array<{ title: string; body: string }>;
}

const LEGAL_COPY: Record<Locale, LegalCopy> = {
  ru: {
    badge: 'УСЛОВИЯ И ПРАВИЛА',
    title: 'Условия использования BAZARX',
    subtitle: 'Простым языком о том, как работает площадка, за что мы отвечаем и как защищаем удобство пользователей.',
    sections: [
      {
        title: '1. Роль площадки и 0% комиссии',
        body: 'BAZARX — это информационный каталог и площадка для прямого общения покупателей и продавцов из Узбекистана и Таджикистана. Мы берём 0% комиссии с продаж, не принимаем оплату за товары и не выступаем стороной сделки.',
      },
      {
        title: '2. Отказ от ответственности за публикации и сделки',
        body: 'Всю информацию о товарах, ценах, наличии, качестве, гарантиях и доставке размещают сами продавцы. BAZARX не несёт юридической или финансовой ответственности за содержание публикаций, соответствие товаров описанию, сроки доставки, возвраты и любые договорённости или переводы, совершённые напрямую между покупателем и продавцом.',
      },
      {
        title: '3. Как мы поддерживаем качество и удобство',
        body: 'Несмотря на то что сделки проходят напрямую, мы стараемся делать площадку максимально безопасной и удобной: проверяем заявки магазинов, используем автоматическую и ручную модерацию объявлений, принимаем жалобы на нарушения и оперативно ограничиваем недобросовестных продавцов.',
      },
      {
        title: '4. Два типа продавцов: компании и физлица',
        body: 'Открыть магазин на BAZARX можно двумя способами: (а) как компания — ИП, ООО, МЧЖ, ҶДММ и другие юрлица (название организации и ИНН/рег. номер), либо (б) как физическое лицо — по ФИО и ПИНФЛ или данным паспорта. Продавец обязуется указывать достоверные данные.',
      },
      {
        title: '5. Реклама и маркировка',
        body: 'Платные продвижения (VIP-товары, витрина, верх поиска, баннеры и подборки) проходят проверку перед запуском и помечаются отметкой «Реклама» / «Спонсировано».',
      },
      {
        title: '6. Оплата и возврат услуг платформы',
        body: 'Тарифы и рекламные размещения — это цифровые услуги самой площадки BAZARX. Вопросы возврата рассматриваются только по неоказанным услугам платформы и не распространяются на товары, купленные у независимых продавцов.',
      },
    ],
  },
  tg: {
    badge: 'ШАРТҲО ВА ҚОИДАҲО',
    title: 'Шартҳои истифодаи BAZARX',
    subtitle: 'Бо забони содда дар бораи кори платформа, масъулият ва нигоҳдории сифат.',
    sections: [
      {
        title: '1. Нақши платформа ва 0% комиссия',
        body: 'BAZARX каталоги иттилоотӣ барои пайвасти мустақими харидорон ва фурӯшандагони Тоҷикистон ва Ӯзбекистон мебошад. Комиссия аз фурӯш 0% аст.',
      },
      {
        title: '2. Масъулият барои молҳо ва муомилаҳо',
        body: 'Ҳамаи маълумот дар бораи мол, нарх, мавҷудият ва расониданро худи фурӯшандагон мегузоранд. BAZARX барои сифат, нарх, интиқол ё пардохтҳои байни харидор ва фурӯшанда масъулият надорад.',
      },
      {
        title: '3. Сифат, модератсия ва қулайӣ',
        body: 'Мо барои тозагӣ ва қулайии сайт мекӯшем: мағозаҳоро месанҷем, эълонҳоро модератсия мекунем ва ба шикоятҳо зуд вокуниш нишон медиҳем.',
      },
      {
        title: '4. Ду намуди фурӯшандагон',
        body: 'Мағозаро ҳамчун ширкат (СИ, ҶДММ ва ғ.) ё ҳамчун шахси воқеӣ (бо ПИНФЛ ё шиноснома) кушодан мумкин аст.',
      },
      {
        title: '5. Реклама ва хизматрасониҳо',
        body: 'Ҷойгиркуниҳои пулакии рекламавӣ пеш аз оғоз санҷида шуда, бо нишони «Реклама» нишон дода мешаванд. Қоидаҳои баргардонидан танҳо ба хизматрасониҳои рақамии BAZARX дахл доранд.',
      },
    ],
  },
  'uz-Latn': {
    badge: 'SHARTLAR VA QOIDALAR',
    title: 'BAZARX foydalanish shartlari',
    subtitle: 'Platforma qanday ishlashi, javobgarlik chegaralari va sifatni qo‘llab-quvvatlash haqida sodda tilda.',
    sections: [
      {
        title: '1. Platforma roli va 0% komissiya',
        body: 'BAZARX — O‘zbekiston va Tojikiston xaridorlari hamda sotuvchilarini to‘g‘ridan-to‘g‘ri bog‘laydigan katalog. Savdolardan 0% komissiya olinadi.',
      },
      {
        title: '2. E’lonlar va kelishuvlar bo‘yicha javobgarlikdan voz kechish',
        body: 'Tovarlar, narxlar, kafolat va yetkazib berish haqidagi ma’lumotlarni sotuvchilar joylashtiradi. BAZARX foydalanuvchi e’lonlari, tovar sifati va bevosita kelishuvlar uchun javobgar emas.',
      },
      {
        title: '3. Sifat va qulaylikni saqlash',
        body: 'Biz platformani qulay va xavfsiz saqlashga harakat qilamiz: do‘konlarni tekshiramiz, e’lonlarni moderatsiya qilamiz va qoidabuzarlarga chora ko‘ramiz.',
      },
      {
        title: '4. Ikki xil sotuvchi turi',
        body: 'Do‘konni kompaniya (YaTT, MChJ, OOO va boshqalar) yoki jismoniy shaxs (JShShIR / PINFL yoki pasport ma’lumotlari) sifatida ro‘yxatdan o‘tkazish mumkin.',
      },
      {
        title: '5. Reklama va platforma xizmatlari',
        body: 'Pullik reklama joylashtirishlari moderatsiyadan o‘tadi va «Reklama» belgisi bilan ko‘rsatiladi. To‘lovni qaytarish qoidalari faqat BAZARX platformasining raqamli xizmatlariga tegishli.',
      },
    ],
  },
  'uz-Cyrl': {
    badge: 'ШАРТЛАР ВА ҚОИДАЛАР',
    title: 'BAZARX фойдаланиш шартлари',
    subtitle: 'Платформа қандай ишлаши, жавобгарлик чегаралари ва сифатни қўллаб-қувватлаш ҳақида содда тилда.',
    sections: [
      {
        title: '1. Платформа роли ва 0% комиссия',
        body: 'BAZARX — Ўзбекистон ва Тожикистон харидорлари ҳамда сотувчиларини тўғридан-тўғри боғлайдиган каталог. Савдолардан 0% комиссия олинади.',
      },
      {
        title: '2. Эълонлар ва келишувлар бўйича жавобгарликдан воз кечиш',
        body: 'Товарлар, нархлар, кафолат ва етказиб бериш ҳақидаги маълумотларни сотувчилар жойлаштиради. BAZARX фойдаланувчи эълонлари, товар сифати ва бевосита келишувлар учун жавобгар эмас.',
      },
      {
        title: '3. Сифат ва қулайликни сақлаш',
        body: 'Биз платформани қулай ва хавфсиз сақлашга ҳаракат қиламиз: дўконларни текширамиз, эълонларни модерация қиламиз ва қоидабузарларга чора кўрамиз.',
      },
      {
        title: '4. Икки хил сотувчи тури',
        body: 'Дўконни компания (ЯТТ, МЧЖ, ООО ва бошқалар) ёки жисмоний шахс (ЖШШИР / ПИНФЛ ёки паспорт маълумотлари) сифатида рўйхатдан ўтказиш мумкин.',
      },
      {
        title: '5. Реклама ва платформа хизматлари',
        body: 'Пуллик реклама жойлаштиришлари модерациядан ўтади ва «Реклама» белгиси билан кўрсатилади. Тўловни қайтариш қоидалари фақат BAZARX платформасининг рақамли хизматларига тегишли.',
      },
    ],
  },
  en: {
    badge: 'TERMS & DISCLAIMER',
    title: 'BAZARX Terms of Use',
    subtitle: 'A clear summary of how the platform works, our liability disclaimer, and how we strive to keep quality high.',
    sections: [
      {
        title: '1. Platform Role & 0% Sales Commission',
        body: 'BAZARX is an informational catalog connecting buyers and independent sellers directly in Uzbekistan and Tajikistan. We charge 0% commission on sales and do not act as a payment intermediary or escrow.',
      },
      {
        title: '2. Disclaimer for User Content & Deals',
        body: 'All listings, prices, availability, warranties, and delivery terms are published directly by sellers. BAZARX is not liable for the accuracy, legality, or quality of published items or any direct agreements or payments between buyers and sellers.',
      },
      {
        title: '3. Quality, Moderation & Convenience',
        body: 'While deals happen directly between users, we make ongoing reasonable efforts to keep the marketplace convenient and safe through seller verification, automated and manual moderation, and prompt review of reports.',
      },
      {
        title: '4. Two Seller Types: Company & Individual',
        body: 'Stores may register either as a legal entity (IE, LLC, MCHJ, JDMM, etc. with tax/registration ID) or as an individual (full name with PINFL or passport number). Sellers must provide accurate information.',
      },
      {
        title: '5. Advertising & Platform Services',
        body: 'Paid promotional placements are reviewed before launch and labeled "Ad" / "Sponsored". Refunds apply solely to unfulfilled BAZARX digital services, never to third-party goods.',
      },
    ],
  },
};

export function LegalPage() {
  const { locale } = useApp();
  const copy = LEGAL_COPY[locale] || LEGAL_COPY.ru;

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-5">
      <div className="mk-card border border-black/[0.06] rounded-[16px] p-6 sm:p-8 space-y-2.5">
        <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F0F1F4] px-2.5 py-1 text-[11px] font-semibold text-[#111111]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0F8A43]" strokeWidth={1.75} />
          {copy.badge}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
          {copy.title}
        </h1>
        <p className="text-sm text-[#6E737D] leading-relaxed">{copy.subtitle}</p>
      </div>

      <div className="space-y-3">
        {copy.sections.map((s) => (
          <section
            key={s.title}
            className="mk-card border border-black/[0.06] rounded-[14px] p-5 sm:p-6 space-y-1.5"
          >
            <h2 className="text-[15px] sm:text-[16px] font-semibold text-[#111111]">
              {s.title}
            </h2>
            <p className="text-[14px] text-[#6E737D] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
