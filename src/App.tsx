import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CatalogDrawer } from './components/CatalogDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ScrollToTop } from './components/ScrollToTop';
import { AppStateProvider } from './lib/appContext';
import { AdminPortal } from './pages/AdminPortal';
import { AuthPage } from './pages/AuthPage';
import { CatalogPage } from './pages/CatalogPage';
import { CategoryPage } from './pages/CategoryPage';
import { ChatPage } from './pages/ChatPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { ProductPage } from './pages/ProductPage';
import { SellerPortal } from './pages/SellerPortal';
import { StorePage } from './pages/StorePage';

export default function App() {
  const [catalogOpen, setCatalogOpen] = useState(false);

  const baseUrl = import.meta.env.BASE_URL;
  const routerBasename = baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

  return (
    <AppStateProvider>
      <BrowserRouter basename={routerBasename}>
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
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/seller" element={<SellerPortal />} />
              <Route path="/admin" element={<AdminPortal />} />
              <Route path="/legal" element={<LegalPage />} />
              <Route path="*" element={<HomePage onOpenCatalog={() => setCatalogOpen(true)} />} />
            </Routes>
          </div>
          <Footer />
          <MobileBottomNav onOpenCatalog={() => setCatalogOpen(true)} />
        </div>
      </BrowserRouter>
    </AppStateProvider>
  );
}
