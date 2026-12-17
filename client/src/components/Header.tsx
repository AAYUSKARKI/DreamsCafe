import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../hooks/useLang';
import { Coffee, ArrowLeft, X, Search, Sun, Moon as MoonIcon, Phone } from 'lucide-react';

interface HeaderProps {
  variant?: 'home' | 'menu' | 'checkout' | 'delivery' | 'track';
}

export default function Header({ variant = 'menu' }: HeaderProps) {
  const isHomePage = variant === 'home';
  const isCheckoutPage = variant === 'checkout';
  const isDeliveryPage = variant === 'delivery';
  const isTrackPage = variant === 'track';
  const { theme, toggleTheme } = useTheme();
  const { t, toggleLang } = useLang();

  // Home page header
  if (isHomePage) {
    const round =
      'flex h-10 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 transition-colors';

    return (
      <header className="sticky top-0 z-50 px-3 pt-3 text-[#16131A] dark:text-slate-100">
        <div className="mx-auto max-w-7xl rounded-[28px] border border-black/5 bg-white/90 shadow-lg shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-[#1E1B23]/90">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D81E3F] to-[#FF7A1A] text-white">
                <Coffee className="w-5 h-5" />
              </span>
              <span className="whitespace-nowrap text-lg font-extrabold">Dreams Cafe</span>
            </Link>

            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleLang} className={`${round} px-3 text-sm font-semibold`}>
                {t('EN', 'ने')}
              </button>
              <button type="button" onClick={toggleTheme} className={`${round} w-10`} aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              </button>
              <a href="tel:+9779707201255" className="hidden md:flex h-10 items-center gap-2 px-3 text-sm font-semibold hover:text-[#D81E3F]">
                <Phone className="w-4 h-4" /> 9707201255
              </a>
              <Link to="/menu" className="hidden md:flex h-10 items-center rounded-full bg-[#D81E3F] px-6 text-sm font-bold text-white hover:brightness-110">
                {t('अर्डर गर्ने', 'Order Now')}
              </Link>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Checkout page header
  if (isCheckoutPage) {
    return (
      <header className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-primary/20 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/menu" className="size-10 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold">Review Order</h1>
          <div className="size-10"></div>
        </div>
      </header>
    );
  }

  // Delivery page header
  if (isDeliveryPage) {
    return (
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/checkout" className="size-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>
      </header>
    );
  }

  // Track order page header
  if (isTrackPage) {
    return (
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/menu" className="size-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700">
            <X className="w-5 h-5" />
          </Link>
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 font-bold text-sm">
            Order #AC-8492
          </div>
        </div>
      </header>
    );
  }

  // Default menu page header
  return (
    <header className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-primary/20 px-4 md:px-10 py-3">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-lg flex items-center justify-center text-background-dark">
              <Coffee className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight hidden sm:block">Dreams Cafe</h2>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/menu" className="text-sm font-semibold border-b-2 border-primary pb-1">Menu</Link>
            <Link to="/track" className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">Orders</Link>
          </nav>
        </div>
        <div className="flex flex-1 justify-end gap-4 items-center">
          <label className="hidden sm:flex flex-col min-w-40 max-w-64 w-full">
            <div className="flex w-full items-stretch rounded-xl bg-primary/10 border border-primary/20 h-10 group focus-within:border-primary transition-all">
              <div className="flex items-center justify-center pl-3 text-slate-500">
                <Search className="w-5 h-5" />
              </div>
              <input className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm placeholder:text-slate-400 px-2" placeholder="Search your favorite brew..." />
            </div>
          </label>
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 text-slate-900 dark:text-slate-100 hover:bg-primary/20 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            <div className="size-10 rounded-full border-2 border-primary p-0.5 overflow-hidden">
              <div className="w-full h-full rounded-full bg-center bg-cover" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDWj5SBarSM9vZTF7Z8YEn-XFt_JK-_G1bgDKQVi4aHJpCd32ZMtr8YMaZe98Wz0ITs49TfTe2LXbfXSSDCUAg8tJkO1-bnxI9hCSMmHqFb7Q_Alf7oPsQ5Azcm4dlU7l322WICKkdS7dWcdSb-GQKePWeGt0sTQfQ9eUQoCm9IcNmdogF1UMTEsiKg-S6YbYin1Q6IY_ihd9so6SB-aqk-X9L34MhxV943AVA44FhgEy_nPYYmA2XEgzMMQW-GTDc0noPAPJqKVZo3")' }}></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}