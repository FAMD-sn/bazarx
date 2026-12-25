import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

function escapeAttr(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildStaticPage({ title, description, bodyHtml }) {
  let html = template;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`);

  // Replace meta description if present
  if (/<meta\s+name="description"/i.test(html)) {
    html = html.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeAttr(description)}" />`,
    );
  }
  if (/<meta\s+property="og:title"/i.test(html)) {
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeAttr(title)}" />`,
    );
  }
  if (/<meta\s+property="og:description"/i.test(html)) {
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeAttr(description)}" />`,
    );
  }

  // Inject real semantic HTML inside #root so non-JS crawlers (e.g. Google Play validator)
  // read complete policy & deletion instructions while browsers mount the interactive React app.
  const injected = `<div id="root">${bodyHtml}</div>`;
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', injected);
  } else {
    html = html.replace(/<div\s+id="root"\s*>[\s\S]*?<\/div>/i, injected);
  }

  return html;
}

const wrapperStyle =
  'max-width:760px;margin:0 auto;padding:40px 20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.6;color:#111111;background:#FFFFFF;';
const h1Style = 'font-size:28px;font-weight:800;margin:0 0 12px;';
const h2Style = 'font-size:18px;font-weight:700;margin:24px 0 8px;';
const mutedStyle = 'color:#555B66;font-size:14px;';
const cardStyle =
  'border:1px solid #E5E7EB;border-radius:12px;padding:16px 20px;margin:16px 0;background:#F8F9FB;';

const deleteAccountHtml = buildStaticPage({
  title: 'Удаление аккаунта и данных — BAZARX (Account Deletion)',
  description:
    'Инструкция по полному и частичному удалению аккаунта и пользовательских данных в маркетплейсе BAZARX (com.dorosfamd.marketplace).',
  bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code></p>
  <h1 style="${h1Style}">Удаление аккаунта и данных BAZARX</h1>
  <p>Вы можете полностью и навсегда удалить свой аккаунт BAZARX и все связанные данные с сервера (включая облачную базу и хранилище фотографий), а также очистить локальный кэш на устройстве.</p>

  <section style="${cardStyle}">
    <h2 style="font-size:17px;font-weight:700;margin:0 0 8px;">Как запросить удаление аккаунта (пошагово)</h2>
    <ol style="padding-left:20px;margin:0;">
      <li>Войдите в свой аккаунт в приложении <strong>BAZARX</strong> или на этой странице.</li>
      <li>Откройте раздел <strong>«Мой аккаунт»</strong> → нажмите <strong>«Удалить аккаунт навсегда»</strong>.</li>
      <li>Введите текущий пароль и слово <strong>DELETE</strong> для подтверждения. Удаление выполняется <strong>мгновенно</strong>.</li>
      <li>Если доступа к аккаунту нет, отправьте запрос с вашей почты на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> — мы удалим аккаунт и данные вручную в течение <strong>48 часов</strong>.</li>
    </ol>
  </section>

  <h2 style="${h2Style}">Частичное удаление данных без удаления аккаунта</h2>
  <p>Вы можете очистить локальный кэш, корзину, избранное и историю просмотров на устройстве, удалить отдельные товары/фотографии в кабинете продавца или написать на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> с запросом удалить конкретные данные без удаления учётной записи (срок обработки — до 48 часов).</p>

  <h2 style="${h2Style}">Какие данные удаляются и сроки хранения</h2>
  <ul style="padding-left:20px;">
    <li><strong>Удаляются безвозвратно (мгновенно / до 48 ч по email):</strong> профиль пользователя, имя, email, хэш пароля, активные сессии, статус верификации Telegram, подписки на push-уведомления, магазин, товары и фотографии товаров в облачном хранилище, чаты, сообщения, отзывы, уведомления, избранное, корзина и локальный кэш.</li>
    <li><strong>Что не хранится после удаления:</strong> персональные данные, фотографии и переписки удалённого аккаунта не сохраняются в рекламных или архивных базах. Технические журналы запросов сервера (если применимо) автоматически очищаются провайдером хостинга по стандартному циклу ротации.</li>
  </ul>

  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />

  <h2 style="${h2Style}">BAZARX Account &amp; Data Deletion (English)</h2>
  <p>To permanently delete your <strong>BAZARX</strong> account (<code>com.dorosfamd.marketplace</code>) and associated data:</p>
  <ol style="padding-left:20px;">
    <li>Sign in to the BAZARX app or web app and go to <strong>Account</strong>.</li>
    <li>Tap <strong>Delete account permanently</strong>, enter your password, and type <strong>DELETE</strong> to confirm (processed immediately).</li>
    <li>If you cannot sign in, email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> from your registered address — manual deletion is completed within <strong>48 hours</strong>.</li>
  </ol>
  <p><strong>Deleted data:</strong> user profile, email, password hash, sessions, Telegram verification, push subscriptions, store, listings and cloud-stored product photos, chats, messages, reviews, notifications, cart, favorites, and device cache. Deleted user records are not retained for long-term storage.</p>
  <p><strong>Partial data deletion without deleting your account:</strong> clear local cache/cart/history on your device, delete individual listings/photos in your seller dashboard, or email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a>.</p>
  <p style="${mutedStyle}">Contact: <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> · <a href="/bazarx/privacy">Privacy Policy / Политика конфиденциальности</a></p>
</main>`,
});

const privacyHtml = buildStaticPage({
  title: 'Политика конфиденциальности — BAZARX (Privacy Policy)',
  description:
    'Политика конфиденциальности маркетплейса BAZARX (com.dorosfamd.marketplace): сбор, защита, хранение и удаление пользовательских данных.',
  bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code> · Обновлено: декабрь 2026</p>
  <h1 style="${h1Style}">Политика конфиденциальности BAZARX</h1>
  <p>Мы уважаем вашу приватность и объясняем простым языком, какие данные использует маркетплейс <strong>BAZARX</strong> (веб-сайт и Android-приложение), зачем они нужны и как удалить их навсегда.</p>

  <h2 style="${h2Style}">1. Какие данные собираются</h2>
  <p>При регистрации: имя, email, выбранная страна/город и хэшированный пароль. Для продавцов: данные магазина, контакты и фотографии товаров. Для работы чата и уведомлений: статус верификации Telegram и идентификаторы push-уведомлений. Для гостей без аккаунта: избранное, корзина и история просмотров сохраняются локально на устройстве.</p>

  <h2 style="${h2Style}">2. Зачем используются данные</h2>
  <p>Данные применяются исключительно для работы маркетплейса: показа товаров и контактов продавцов, защиты от спама и мошенничества, отправки уведомлений о статусе магазина, оплаты и сообщений.</p>

  <h2 style="${h2Style}">3. Передача третьим лицам</h2>
  <p>Мы не продаём персональные данные рекламодателям. Используется защищённая облачная инфраструктура (Firebase / Render) и Telegram Bot API (только при добровольном подтверждении Telegram).</p>

  <h2 style="${h2Style}">4. Безопасность</h2>
  <p>Все данные передаются по зашифрованному соединению HTTPS/WSS. Пароли хэшируются с солью, сессии защищены HttpOnly cookie и проверкой источника запросов.</p>

  <h2 style="${h2Style}">5. Удаление аккаунта и данных</h2>
  <p>Вы можете навсегда удалить аккаунт и данные в разделе «Мой аккаунт» или по ссылке <a href="/bazarx/delete-account">/bazarx/delete-account</a>, либо написать на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> (до 48 часов).</p>

  <h2 style="${h2Style}">6. Дети</h2>
  <p>BAZARX не предназначен для лиц младше 13 лет. Мы не собираем осознанно персональные данные детей.</p>

  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />

  <h2 style="${h2Style}">Privacy Policy Summary (English)</h2>
  <p><strong>BAZARX</strong> (<code>com.dorosfamd.marketplace</code>) collects account info (name, email, hashed password, country/city), optional Telegram verification status for chat, push tokens, and seller store/listing data solely to operate the marketplace, prevent abuse, and deliver notifications. All data is transmitted over HTTPS/TLS. We do not sell personal data. To delete your account and data permanently, visit <a href="/bazarx/delete-account">Delete Account</a> or email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a>.</p>
</main>`,
});

const legalHtml = buildStaticPage({
  title: 'Условия использования — BAZARX (Terms of Use)',
  description:
    'Условия использования маркетплейса BAZARX (com.dorosfamd.marketplace): правила площадки, ответственность продавцов, реклама и контакты.',
  bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code> · Обновлено: декабрь 2026</p>
  <h1 style="${h1Style}">Условия использования BAZARX</h1>
  <p>Простым языком о том, как работает площадка <strong>BAZARX</strong>, за что мы отвечаем и как защищаем удобство пользователей.</p>

  <h2 style="${h2Style}">1. Роль площадки и 0% комиссии</h2>
  <p>BAZARX — информационный каталог и площадка для прямого общения покупателей и продавцов из Узбекистана и Таджикистана. Мы берём 0% комиссии с продаж, не принимаем оплату за товары и не выступаем стороной сделки.</p>

  <h2 style="${h2Style}">2. Ответственность за публикации и сделки</h2>
  <p>Информацию о товарах, ценах, наличии, гарантиях и доставке размещают сами продавцы. BAZARX не несёт юридической или финансовой ответственности за соответствие товаров описанию, сроки доставки, возвраты и переводы между покупателем и продавцом.</p>

  <h2 style="${h2Style}">3. Качество и модерация</h2>
  <p>Мы проверяем заявки магазинов, проводим модерацию объявлений, принимаем жалобы на нарушения и оперативно ограничиваем недобросовестных продавцов.</p>

  <h2 style="${h2Style}">4. Типы продавцов</h2>
  <p>Открыть магазин на BAZARX можно как компания (ИП, ООО, МЧЖ, ҶДММ и др.) или как физическое лицо с указанием достоверных данных.</p>

  <h2 style="${h2Style}">5. Реклама и платные услуги платформы</h2>
  <p>Платные продвижения проходят проверку и помечаются отметкой «Реклама» / «Спонсировано». Вопросы возврата рассматриваются только по неоказанным цифровым услугам самой площадки BAZARX.</p>

  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />

  <h2 style="${h2Style}">Terms of Use Summary (English)</h2>
  <p><strong>BAZARX</strong> (<code>com.dorosfamd.marketplace</code>) is an informational marketplace connecting buyers and sellers directly in Uzbekistan and Tajikistan with 0% sales commission. Product details, pricing, delivery, and transactions happen directly between buyers and independent sellers. Paid promotions and subscriptions are digital platform services and are labeled as sponsored. Contact: <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> · <a href="/bazarx/privacy">Privacy Policy</a> · <a href="/bazarx/delete-account">Delete Account</a></p>
</main>`,
});

const pages = [
  { route: 'delete-account', html: deleteAccountHtml },
  { route: 'privacy', html: privacyHtml },
  { route: 'legal', html: legalHtml },
];

for (const page of pages) {
  // Flat file for direct HTTP 200 on GitHub Pages without trailing slash (/bazarx/delete-account)
  const flatPath = path.join(distDir, `${page.route}.html`);
  fs.writeFileSync(flatPath, page.html, 'utf8');

  // Directory index for HTTP 200 with trailing slash (/bazarx/delete-account/)
  const dirPath = path.join(distDir, page.route);
  fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, 'index.html'), page.html, 'utf8');

  console.log(`Generated static HTTP 200 pages for /${page.route} (.html & /index.html)`);
}
