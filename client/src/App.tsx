import { Component, Suspense, lazy, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import NotFound from './pages/NotFound';

// Lazy load pages, keeping the loaders so the main ones can be fetched early
const load = {
  home: () => import('./pages/Home'),
  menu: () => import('./pages/Menu'),
  checkout: () => import('./pages/Checkout'),
  track: () => import('./pages/TrackOrder'),
  orders: () => import('./pages/Orders'),
};

const Home = lazy(load.home);
const Menu = lazy(load.menu);
const Checkout = lazy(load.checkout);
const TrackOrder = lazy(load.track);
const Orders = lazy(load.orders);
const ItemsDetailsPage = lazy(() => import('./pages/ItemsDetailsPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Profile = lazy(() => import('./pages/Profile'));

const screen =
  'flex min-h-screen flex-col items-center justify-center gap-4 bg-[#e9dfcc] px-4 text-center text-[#33261a] dark:bg-background-dark dark:text-slate-100';

function Loading() {
  return (
    <div role="status" aria-label="Loading" className={screen}>
      <div className="size-12 animate-spin rounded-full border-b-2 border-[#8a6a3b]" />
    </div>
  );
}

// A page can fail to load on a weak connection or just after a new release
class PageError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className={screen}>
        <p className="font-serif text-2xl font-bold">This page didn’t load</p>
        <p>Check your connection and try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-[#8a6a3b] px-6 py-3 font-bold text-white"
        >
          Reload
        </button>
      </div>
    );
  }
}

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();

  // New pages open at the top; Back and Forward are left to the browser
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opacity only: moving the wrapper would break the fixed bars inside pages
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <PageError>
        <Suspense fallback={<Loading />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/item/:id" element={<ItemsDetailsPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/track" element={<Orders />} />
            <Route path="/track/:id" element={<TrackOrder />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageError>
    </motion.div>
  );
}

export default function App() {
  // Fetch the ordering pages shortly after the first screen, so they open at once
  useEffect(() => {
    const timer = window.setTimeout(() => {
      Object.values(load).forEach((fetchPage) => fetchPage().catch(() => {}));
    }, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ThemeProvider>
      <CartProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AnimatedRoutes />
          </BrowserRouter>
        </MotionConfig>
      </CartProvider>
    </ThemeProvider>
  );
}