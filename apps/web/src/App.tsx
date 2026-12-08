import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutOverlay } from './components/CheckoutOverlay';
import { IntroAnimation } from './components/IntroAnimation';
import { Toasts } from './components/Toasts';
import { HomePage } from './pages/HomePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPage } from './pages/AdminPage';
import { useAuth, useUi } from './lib/store';
import { isTokenExpired } from './lib/api';
import { useThemeEffect } from './lib/theme';
import { useI18n } from './lib/i18n';

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const token = useAuth((s) => s.token);
  const expireSession = useAuth((s) => s.expireSession);
  const expired = token ? isTokenExpired(token) : false;

  // A token restored from storage can already be past its `exp`, so the session
  // is dropped before the dashboard renders with a token the API will refuse.
  useEffect(() => {
    if (expired) expireSession();
  }, [expired, expireSession]);

  if (!token || expired) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

/** Resets the scroll position when the route (not the hash) changes. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function Shell() {
  const { t } = useI18n();
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [initialHome] = useState(() => window.location.pathname === '/');
  const toggleCart = useUi((s) => s.toggleCart);

  useThemeEffect();

  return (
    <>
      <a className="skip-link" href="#main">
        {t('skipContent')}
      </a>
      {initialHome && <IntroAnimation />}
      <Header cartButtonRef={cartButtonRef} />
      <main id="main">
        <Routes>
          <Route path="/" element={<HomePage cartButtonRef={cartButtonRef} />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminPage />
              </RequireAdmin>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />

      <CartDrawer
        onCheckout={() => {
          toggleCart(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutOverlay open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <Toasts />
    </>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTop />
          <Shell />
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
