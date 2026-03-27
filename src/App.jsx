import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CartPopupProvider } from './context/CartPopupContext';
import { AuthProvider } from './context/AuthContext';

import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import About from './pages/About';
import Account from './pages/Account';
import AddToCartPopup from './components/AddToCartPopup';
import LensSelectionModal from './components/LensSelectionModal';
import AuthModal from './components/AuthModal';
import AnnouncementBar from './components/AnnouncementBar';
import WhatsAppButton from './components/WhatsAppButton';

import AdminRoute from './admin/AdminRoute';
import AdminLayout from './admin/AdminLayout';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const { theme } = useTheme();

  return (
    <>
      <CustomCursor />
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar />
      <div
        key={location.pathname}
        className="animate-fade-in"
        style={{
          paddingTop: (theme === 'light' && location.pathname === '/' ? '116px' : '80px')
        }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/eyeglasses" element={<CategoryPage category="eyeglasses" />} />
          <Route path="/sunglasses" element={<CategoryPage category="sunglasses" />} />
          <Route path="/accessories" element={<CategoryPage category="accessories" />} />
          <Route path="/shop" element={<Navigate to="/eyeglasses" replace />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/about" element={<About />} />
          <Route path="/account" element={<Account />} />
          {/* Catch-all: redirect to home */}
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <Footer />
      <AddToCartPopup />
      <LensSelectionModal />
      <AuthModal />
      <WhatsAppButton />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <CartPopupProvider>
                  <Routes>
                    <Route path="/admin/*" element={<AdminRoute><AdminLayout /></AdminRoute>} />
                    <Route path="*" element={<AppShell />} />
                  </Routes>
                </CartPopupProvider>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </Router>
  );
}
