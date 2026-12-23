import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { CatalogDrawer } from './components/CatalogDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NativeAppBridge } from './components/NativeAppBridge';
import { NotificationOptInBanner } from './components/NotificationOptInBanner';
import { ScrollToTop } from './components/ScrollToTop';
import { AppStateProvider } from './lib/appContext';
import { AdminPortal } from './pages/AdminPortal';
import { AuthPage } from './pages/AuthPage';
import { CatalogPage } from './pages/CatalogPage';
import { CategoryPage } from './pages/CategoryPage';
import { ChatPage } from './pages/ChatPage';
import { DownloadAppPage } from './pages/DownloadAppPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { ProductPage } from './pages/ProductPage';
import { SellerPortal } from './pages/SellerPortal';
import { StorePage } from './pages/StorePage';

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

export default function App() {
  const [catalogOpen, setCatalogOpen] = useState(false);

  const baseUrl = import.meta.env.BASE_URL;
  const routerBasename = baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

  return (
    <AppStateProvider>
      <BrowserRouter basename={routerBasename}>
        <ServiceWorkerNavigator />
        <NativeAppBridge />
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#111111]">
          <Header onOpenCatalog={() => setCatalogOpen(true)} />
          <CatalogDrawer open={catalogOpen} onClose={() => setCatalogOpen(false)} />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/store/:slug" element={<StorePage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/app" element={<DownloadAppPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/seller" element={<SellerPortal />} />
              <Route path="/admin" element={<AdminPortal />} />
              <Route path="/legal" element={<LegalPage />} />
              <Route path="*" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
            </Routes>
          </div>
          <Footer />
          <NotificationOptInBanner />
          <MobileBottomNav onOpenCatalog={() => setCatalogOpen(true)} />
        </div>
      </BrowserRouter>
    </AppStateProvider>
  );
}
