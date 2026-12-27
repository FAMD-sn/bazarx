import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppUpdateGate } from './components/AppUpdateGate';
import { BrandMark } from './components/BrandMark';
import { CatalogDrawer } from './components/CatalogDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NativeBridge } from './components/NativeBridge';
import { NotificationOptInBanner } from './components/NotificationOptInBanner';
import { PullToRefresh } from './components/PullToRefresh';
import { PwaLifecycleBridge } from './components/PwaLifecycleBridge';
import { ScrollToTop } from './components/ScrollToTop';
import { AppStateProvider } from './lib/appContext';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary & heavy pages so the initial mobile bundle stays lean and fast
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ProductPage = lazy(() =>
  import('./pages/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const StorePage = lazy(() =>
  import('./pages/StorePage').then((m) => ({ default: m.StorePage }))
);

// Lazy-load secondary & heavy portals so the initial mobile bundle stays fast and light
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AdminPortal = lazy(() =>
  import('./pages/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const ChatPage = lazy(() =>
  import('./pages/ChatPage').then((m) => ({ default: m.ChatPage }))
);
const DownloadAppPage = lazy(() =>
  import('./pages/DownloadAppPage').then((m) => ({ default: m.DownloadAppPage }))
);
const FavoritesPage = lazy(() =>
  import('./pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage }))
);
const DeleteAccountPage = lazy(() =>
  import('./pages/DeleteAccountPage').then((m) => ({ default: m.DeleteAccountPage }))
);
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const SellerLandingPage = lazy(() =>
  import('./pages/SellerLandingPage').then((m) => ({ default: m.SellerLandingPage }))
);
const SellerPortal = lazy(() =>
  import('./pages/SellerPortal').then((m) => ({ default: m.SellerPortal }))
);

function RouteLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3 opacity-80">
        <BrandMark className="h-9 w-9 animate-pulse" />
        <div className="h-1 w-16 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.12]">
          <div className="h-full w-1/2 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] animate-[bz-slide_900ms_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}

function ServiceWorkerNavigator() {
  const navigate = useNavigate();
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: string } | undefined;
      if (data?.type === 'bazarx:navigate' && typeof data.url === 'string') {
        navigate(data.url.startsWith('/') ? data.url : `/${data.url}`);
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [navigate]);
  return null;
}

function AppShell() {
  const [catalogOpen, setCatalogOpen] = useState(false);
  const { pathname } = useLocation();
  const isStandaloneSellerLanding = pathname === '/for-sellers';

  // Keep title, description, canonical & OpenGraph URL synchronized on SPA route transitions
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hostname || window.location.hostname === 'localhost') return;
    const url = `${window.location.origin}${window.location.pathname}`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', url);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', url);

    const routeSeo: Record<string, { title: string; desc: string }> = {
      '/': {
        title: 'BAZARX — Маркетплейс Узбекистана и Таджикистана | BozorX',
        desc: 'BAZARX (БазарХ / BozorX) — маркетплейс и онлайн-базар проверенных магазинов Узбекистана (UZS) и Таджикистана (TJS). 0% комиссии, прямой чат с продавцами.',
      },
      '/catalog': {
        title: 'Каталог товаров — BAZARX (БазарХ / BozorX) UZ и TJ',
        desc: 'Поиск товаров по проверенным магазинам Ташкента, Самарканда, Душанбе и Худжанда. Цены в UZS и TJS, прямое общение с продавцами.',
      },
      '/for-sellers': {
        title: 'Открыть магазин на BAZARX — 0% комиссии | Для продавцов',
        desc: 'Размещайте товары в маркетплейсе BAZARX (BozorX) для покупателей Узбекистана и Таджикистана с 0% комиссии с продаж.',
      },
      '/guide': {
        title: 'Инструкция по использованию — BAZARX (BozorX)',
        desc: 'Как покупать и продавать безопасно на маркетплейсе BAZARX: поиск товаров, связь с продавцом, отзывы и открытие магазина.',
      },
      '/app': {
        title: 'Скачать приложение BAZARX (БазарХ / BozorX) — Android и iOS',
        desc: 'Установите официальное приложение BAZARX для быстрых покупок и уведомлений в Узбекистане и Таджикистане.',
      },
      '/privacy': {
        title: 'Политика конфиденциальности — BAZARX',
        desc: 'Какие данные использует маркетплейс BAZARX, как они защищены и как полностью удалить аккаунт.',
      },
      '/legal': {
        title: 'Условия использования — BAZARX',
        desc: 'Правила маркетплейса BAZARX, роль площадки (0% комиссии) и порядок модерации объявлений.',
      },
      '/delete-account': {
        title: 'Удаление аккаунта — BAZARX',
        desc: 'Пошаговая инструкция по полному удалению аккаунта и данных пользователя BAZARX.',
      },
    };
    const metaInfo = routeSeo[pathname];
    if (metaInfo) {
      document.title = metaInfo.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', metaInfo.desc);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', metaInfo.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', metaInfo.desc);
    }
  }, [pathname]);

  // When launching directly on a secondary route (e.g. /p/:sku from a deep link),
  // wait for initial frame + visible images instead of dismissing immediately on mount.
  // On '/', HomePage dismisses the loader once API products & hero/card images are ready.
  useEffect(() => {
    const isHomeRoute = pathname === '/' || pathname === '';
    if (isHomeRoute) return;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const loader = (window as unknown as { bazarxLoader?: { done?: () => void } }).bazarxLoader;
      loader?.done?.();
    };
    const timer = window.setTimeout(finish, 1800);
    const raf = window.requestAnimationFrame(() => {
      const imgs = Array.from(document.querySelectorAll('main img')).slice(0, 8) as HTMLImageElement[];
      if (imgs.length === 0) {
        window.setTimeout(finish, 250);
        return;
      }
      let remaining = 0;
      const onSettle = () => {
        remaining -= 1;
        if (remaining <= 0) finish();
      };
      for (const img of imgs) {
        if (!img.complete) {
          remaining += 1;
          img.addEventListener('load', onSettle, { once: true });
          img.addEventListener('error', onSettle, { once: true });
        }
      }
      if (remaining === 0) finish();
    });
    return () => {
      done = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F2F2F7] dark:bg-[#000000] text-[#111114] dark:text-[#F5F5F7]">
      {!isStandaloneSellerLanding && (
        <>
          <Header onOpenCatalog={() => setCatalogOpen(true)} />
          <CatalogDrawer open={catalogOpen} onClose={() => setCatalogOpen(false)} />
        </>
      )}
      <div className={`flex-1 ${!isStandaloneSellerLanding ? 'pb-[98px] md:pb-0' : ''}`}>
        <div key={pathname} className="bz-page-enter">
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/p/:slug" element={<ProductPage />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/store/:slug" element={<StorePage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/app" element={<DownloadAppPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/for-sellers" element={<SellerLandingPage />} />
              <Route path="/seller" element={<SellerPortal />} />
              <Route path="/admin" element={<AdminPortal />} />
              <Route path="/guide" element={<GuidePage />} />
              <Route path="/legal" element={<LegalPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/delete-account" element={<DeleteAccountPage />} />
              <Route path="*" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
            </Routes>
          </Suspense>
        </div>
      </div>
      {!isStandaloneSellerLanding && (
        <>
          <Footer />
          <NotificationOptInBanner />
          <MobileBottomNav catalogOpen={catalogOpen} onOpenCatalog={() => setCatalogOpen(true)} />
        </>
      )}
    </div>
  );
}

export default function App() {
  const baseUrl = import.meta.env.BASE_URL;
  const routerBasename = baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

  return (
    <AppStateProvider>
      <BrowserRouter basename={routerBasename}>
        <NativeBridge />
        <AppUpdateGate />
        <PullToRefresh />
        <ServiceWorkerNavigator />
        <PwaLifecycleBridge />
        <ScrollToTop />
        <AppShell />
      </BrowserRouter>
    </AppStateProvider>
  );
}
