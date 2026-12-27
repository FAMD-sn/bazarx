import { isNativePlatform } from './native';
import type { Locale, NotificationItem } from './types';

export type NativeNotifPermission = 'granted' | 'denied' | 'default' | 'unsupported';

const REMINDER_IDS = [91001, 91002, 91003];
let channelsInitialized = false;

const REMINDER_COPY: Record<
  Locale,
  Array<{ title: string; body: string; url: string }>
> = {
  ru: [
    {
      title: 'Новинки и выгодные предложения',
      body: 'Загляните на BAZARX — продавцы добавили свежие товары в вашем городе.',
      url: '/catalog',
    },
    {
      title: 'Что нового на BAZARX?',
      body: 'Сравнивайте цены в UZS и TJS и пишите магазинам напрямую без комиссии.',
      url: '/',
    },
    {
      title: 'Подборка товаров недели',
      body: 'Заходите посмотреть популярные предложения проверенных магазинов рядом с вами.',
      url: '/catalog',
    },
  ],
  tg: [
    {
      title: 'Навгониҳо ва пешниҳодҳои хуб',
      body: 'Ба BAZARX дароед — фурӯшандагон молҳои навро илова карданд.',
      url: '/catalog',
    },
    {
      title: 'Дар BAZARX чӣ нав аст?',
      body: 'Нархҳоро бо UZS ва TJS муқоиса кунед ва бе комиссия нависед.',
      url: '/',
    },
    {
      title: 'Молҳои беҳтарини ҳафта',
      body: 'Барои дидани пешниҳодҳои мағозаҳои санҷидашуда ба BAZARX дароед.',
      url: '/catalog',
    },
  ],
  'uz-Latn': [
    {
      title: 'Yangi mahsulotlar va takliflar',
      body: 'BAZARX ga kiring — do‘konlar yangi mahsulotlarni joylashtirdi.',
      url: '/catalog',
    },
    {
      title: 'BAZARX da nima yangilik?',
      body: 'UZS va TJS narxlarini solishtiring va komissiyasiz bog‘laning.',
      url: '/',
    },
    {
      title: 'Haftaning sara takliflari',
      body: 'Ishonchli do‘konlardagi yangi va ommabop mahsulotlarni ko‘rib chiqing.',
      url: '/catalog',
    },
  ],
  'uz-Cyrl': [
    {
      title: 'Янги маҳсулотлар ва таклифлар',
      body: 'BAZARX га киринг — дўконлар янги маҳсулотларни жойлаштирди.',
      url: '/catalog',
    },
    {
      title: 'BAZARX да нима янгилик?',
      body: 'UZS ва TJS нархларини солиштиринг ва комиссиясиз боғланинг.',
      url: '/',
    },
    {
      title: 'Ҳафтанинг сара таклифлари',
      body: 'Ишончли дўконлардаги янги ва оммабоп маҳсулотларни кўриб чиқинг.',
      url: '/catalog',
    },
  ],
  en: [
    {
      title: 'New arrivals & local deals',
      body: 'Open BAZARX to explore fresh listings from verified sellers near you.',
      url: '/catalog',
    },
    {
      title: 'Discover more on BAZARX',
      body: 'Compare UZS and TJS prices and message stores directly with 0% fees.',
      url: '/',
    },
    {
      title: 'This week’s popular picks',
      body: 'Check out trending products from verified shops across UZ and TJ.',
      url: '/catalog',
    },
  ],
};

function makeNumericId(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positive = Math.abs(hash) % 80000;
  return 1000 + positive;
}

function mapDisplayState(display: string | undefined): NativeNotifPermission {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  return 'default';
}

export async function ensureNativeNotificationChannels(): Promise<void> {
  if (!isNativePlatform() || channelsInitialized) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await Promise.all([
      LocalNotifications.createChannel({
        id: 'messages',
        name: 'Сообщения чата',
        description: 'Мгновенные уведомления о новых сообщениях от покупателей и продавцов',
        importance: 5,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#007AFF',
      }),
      LocalNotifications.createChannel({
        id: 'marketplace',
        name: 'Товары, акции и реклама',
        description: 'Новинки магазинов, продвигаемые товары и статусы заявок',
        importance: 4,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#007AFF',
      }),
      LocalNotifications.createChannel({
        id: 'reminders',
        name: 'Напоминания',
        description: 'Подборки свежих товаров, когда вы давно не заходили',
        importance: 3,
        visibility: 1,
        vibration: false,
      }),
    ]);
    channelsInitialized = true;
  } catch {
    // Ignore on platforms where channels are not supported
  }
}

export async function getNativeNotificationPermission(): Promise<NativeNotifPermission> {
  if (!isNativePlatform()) return 'unsupported';
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    return mapDisplayState(perm.display);
  } catch {
    return 'unsupported';
  }
}

export async function requestNativeNotificationPermission(): Promise<NativeNotifPermission> {
  if (!isNativePlatform()) return 'unsupported';
  try {
    await ensureNativeNotificationChannels();
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.requestPermissions();
    return mapDisplayState(perm.display);
  } catch {
    return 'unsupported';
  }
}

export async function showNativeNotification(item: {
  id?: string;
  title: string;
  body: string;
  url?: string;
  type?: NotificationItem['type'];
}): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const perm = await getNativeNotificationPermission();
    if (perm !== 'granted') return;
    await ensureNativeNotificationChannels();
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const channelId = item.type === 'CHAT_MESSAGE' ? 'messages' : 'marketplace';
    const notifId = item.id ? makeNumericId(item.id) : 1000 + Math.floor(Math.random() * 80000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: notifId,
          title: item.title.slice(0, 90),
          body: item.body.slice(0, 220),
          channelId,
          extra: { url: item.url || '/' },
          schedule: { at: new Date(Date.now() + 250) },
        },
      ],
    });
  } catch {
    // Fallback safely without breaking UI
  }
}

export async function scheduleComeBackReminders(locale: Locale): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const perm = await getNativeNotificationPermission();
    if (perm !== 'granted') return;
    await ensureNativeNotificationChannels();
    const { LocalNotifications } = await import('@capacitor/local-notifications');

    // Clear previous reminders so active users are never interrupted
    await LocalNotifications.cancel({
      notifications: REMINDER_IDS.map((id) => ({ id })),
    }).catch(() => {});

    const copy = REMINDER_COPY[locale] || REMINDER_COPY.ru;
    const now = Date.now();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_IDS[0],
          title: copy[0].title,
          body: copy[0].body,
          channelId: 'reminders',
          extra: { url: copy[0].url },
          schedule: { at: new Date(now + 24 * 60 * 60 * 1000) },
        },
        {
          id: REMINDER_IDS[1],
          title: copy[1].title,
          body: copy[1].body,
          channelId: 'reminders',
          extra: { url: copy[1].url },
          schedule: { at: new Date(now + 72 * 60 * 60 * 1000) },
        },
        {
          id: REMINDER_IDS[2],
          title: copy[2].title,
          body: copy[2].body,
          channelId: 'reminders',
          extra: { url: copy[2].url },
          schedule: { at: new Date(now + 7 * 24 * 60 * 60 * 1000) },
        },
      ],
    });
  } catch {
    // Ignore scheduling errors
  }
}

export async function attachNativeNotificationTapListener(
  onNavigate: (url: string) => void
): Promise<() => void> {
  if (!isNativePlatform()) return () => {};
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const handle = await LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const url = event.notification?.extra?.url;
      if (typeof url === 'string' && url.startsWith('/')) {
        onNavigate(url);
      }
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

export async function sendTestNativeNotification(locale: Locale): Promise<boolean> {
  if (!isNativePlatform()) return false;
  const perm = await requestNativeNotificationPermission();
  if (perm !== 'granted') return false;
  await showNativeNotification({
    id: `test-${Date.now()}`,
    title: locale === 'en' ? 'BAZARX notifications are active' : 'Уведомления BAZARX включены',
    body:
      locale === 'en'
        ? 'You will now receive chat alerts, new arrivals, and featured store promotions.'
        : 'Вы будете получать сообщения из чата, новинки магазинов и продвигаемые товары.',
    url: '/catalog',
    type: 'SYSTEM',
  });
  return true;
}
