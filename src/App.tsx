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
          <div className="h-full w-1/2 rounded-full bg-[#111111] dark:bg-white animate-[bz-slide_900ms_ease-in-out_infinite]" />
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

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7]">
      {!isStandaloneSellerLanding && (
        <>
          <Header onOpenCatalog={() => setCatalogOpen(true)} />
          <CatalogDrawer open={catalogOpen} onClose={() => setCatalogOpen(false)} />
        </>
      )}
      <div className={`flex-1 ${!isStandaloneSellerLanding ? 'pb-[90px] md:pb-0' : ''}`}>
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
            <Route path="/legal" element={<LegalPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/delete-account" element={<DeleteAccountPage />} />
            <Route path="*" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
          </Routes>
        </Suspense>
      </div>
      {!isStandaloneSellerLanding && (
        <>
          <Footer />
          <NotificationOptInBanner />
          <MobileBottomNav onOpenCatalog={() => setCatalogOpen(true)} />
        </>
      )}
    </div>
  );
}

export default function App() {
  const baseUrl = import.meta.env.BASE_URL;
  const routerBasename = baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

  useEffect(() => {
    const loader = (window as unknown as { bazarxLoader?: { done?: () => void } }).bazarxLoader;
    loader?.done?.();
  }, []);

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
