import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, X, Search, Sun, Moon as MoonIcon, Phone } from 'lucide-react';
import UserMenu from './UserMenu';

interface HeaderProps {
  variant?: 'home' | 'menu' | 'checkout' | 'delivery' | 'track';
}

export default function Header({ variant = 'menu' }: HeaderProps) {
  const isHomePage = variant === 'home';
  const isCheckoutPage = variant === 'checkout';
  const isDeliveryPage = variant === 'delivery';
  const isTrackPage = variant === 'track';
  const { theme, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const onMenu = useLocation().pathname === '/menu';
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';
  const [query, setQuery] = useState(urlSearch);

  // Stay in step when the search is cleared elsewhere
  useEffect(() => setQuery(urlSearch), [urlSearch]);

  const goToResults = (value: string) => {
    const params = new URLSearchParams(onMenu ? searchParams : undefined);
    if (value) params.set('search', value);
    else params.delete('search');
    const qs = params.toString();
    navigate(qs ? `/menu?${qs}` : '/menu', { replace: onMenu });
  };

  // On the menu, results update while typing; elsewhere, Enter opens the menu
  const handleChange = (value: string) => {
    setQuery(value);
    if (onMenu) goToResults(value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goToResults(query.trim());
  };

  // Home page header
  if (isHomePage) {
    const round =
      'flex h-10 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-[#FFFAF2]/10 dark:hover:bg-[#FFFAF2]/20 transition-colors';

    return (
      <header className="sticky top-0 z-50 px-3 pt-3 text-[#053229] dark:text-[#FFFAF2]">
        <div className="mx-auto max-w-7xl rounded-[28px] border border-black/5 bg-[#FFFAF2]/90 shadow-lg shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B4136]/90">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/Logo.png"
                alt="Dreams Cafe logo"
                className="h-10 w-auto rounded-md object-contain"
              />
              <span className="whitespace-nowrap text-lg font-extrabold">Dreams Cafe</span>
            </Link>

            <div className="flex items-center gap-2">
              <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 mr-2">
                <Link
                  to="/menu"
                  className="text-sm font-semibold hover:text-[#355E58] transition-colors"
                >
                  {'Menu'}
                </Link>
              </nav>
              <button
                type="button"
                onClick={toggleTheme}
                className={`${round} w-10`}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              </button>
              <a
                href="tel:+9779707201255"
                className="hidden md:flex h-10 items-center gap-2 px-3 text-sm font-semibold hover:text-[#355E58]"
              >
                <Phone className="w-4 h-4" /> 9707201255
              </a>
              <Link
                to="/menu"
                className="hidden md:flex h-10 items-center rounded-full bg-[#355E58] px-6 text-sm font-bold text-white hover:brightness-110"
              >
                {'Order Now'}
              </Link>
              <UserMenu variant="home" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Checkout page header
  if (isCheckoutPage) {
    return (
      <header className="sticky top-0 z-50 bg-[#FFFAF2]/90 text-[#053229] dark:bg-[#031F19]/80 dark:text-[#FFFAF2] backdrop-blur-md border-b border-[#355E58]/20 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            to="/menu"
            aria-label="Back to menu"
            className="size-10 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold">Review Order</h1>
          <div className="size-10" aria-hidden="true" />
        </div>
      </header>
    );
  }

  // Delivery page header
  if (isDeliveryPage) {
    return (
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            to="/checkout"
            aria-label="Back to checkout"
            className="size-10 bg-[#FFFAF2]/90 dark:bg-[#053229]/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-[#FFFAF2] dark:hover:bg-slate-800 transition-colors border border-[#355E58]/25 dark:border-[#72B0AB]/30"
          >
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
          <Link
            to="/menu"
            aria-label="Close order tracker"
            className="size-10 bg-[#FFFAF2]/90 dark:bg-[#053229]/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-[#FFFAF2] dark:hover:bg-slate-800 transition-colors border border-[#355E58]/25 dark:border-[#72B0AB]/30"
          >
            <X className="w-5 h-5" />
          </Link>
          <div className="bg-[#FFFAF2]/90 dark:bg-[#053229]/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-[#355E58]/25 dark:border-[#72B0AB]/30 font-bold text-sm">
            Order #AC-8492
          </div>
        </div>
      </header>
    );
  }

  // Default menu page header
  return (
    <header className="sticky top-0 z-50 bg-[#FFFAF2]/90 text-[#053229] dark:bg-[#031F19]/80 dark:text-[#FFFAF2] backdrop-blur-md border-b border-[#355E58]/20 px-4 md:px-10 py-3">
      <div className="max-w-300 mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Logo.png"
              alt="Dreams Cafe logo"
              className="h-10 w-auto rounded-lg object-contain"
            />
            <span className="text-xl font-bold tracking-tight hidden sm:block">
              Dreams Cafe
            </span>
          </Link>
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
            <Link to="/menu" className="text-sm font-semibold border-b-2 border-[#355E58] pb-1">
              Menu
            </Link>
            <Link
              to="/orders"
              className="text-sm font-medium opacity-70 hover:text-[#355E58] transition-colors"
            >
              Orders
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 justify-end gap-4 items-center">
          <form role="search" onSubmit={handleSubmit} className="flex flex-col min-w-0 max-w-64 w-full">
            <div className="flex w-full items-stretch rounded-xl bg-[#355E58]/10 border border-[#355E58]/20 h-10 group focus-within:border-[#355E58] transition-all">
              <div className="flex items-center justify-center pl-3 text-[#355E58]">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="search"
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                enterKeyHint="search"
                aria-label="Search menu items"
                className="min-w-0 w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm placeholder:text-[#355E58]/60 px-2"
                placeholder="Search the menu..."
              />
            </div>
          </form>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-center rounded-xl h-10 w-10 bg-[#355E58]/10 text-[#053229] dark:text-[#FFFAF2] hover:bg-[#355E58]/20 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            <UserMenu variant="menu" />
          </div>
        </div>
      </div>
    </header>
  );
}