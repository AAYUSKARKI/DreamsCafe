import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useDebouncedCallback } from '../hooks/usePerformance';
import { useMyOrders, useIsAuthenticated, useUser, useLogout } from '../hooks';
import { Coffee, ArrowLeft, X, Search, Sun, Moon as MoonIcon, Menu, Loader2, Clock, Package, User, LogOut, Settings } from 'lucide-react';

interface HeaderProps {
  variant?: 'home' | 'menu' | 'checkout' | 'delivery' | 'track';
}

export default function Header({ variant = 'menu' }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = variant === 'home';
  const isCheckoutPage = variant === 'checkout';
  const isDeliveryPage = variant === 'delivery';
  const isTrackPage = variant === 'track';
  const { theme, toggleTheme } = useTheme();
  

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  // User menu dropdown state - must be declared before useEffect that uses it
  const [showUserMenu, setShowUserMenu] = useState(false);
  


  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

 
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);
  
  // Search state for menu page
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Focus search input when mobile search opens
  useEffect(() => {
    if (mobileSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);
  

  const [showRecentOrders, setShowRecentOrders] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  // Also check if user exists as fallback for authentication state
  const isLoggedIn = isAuthenticated || (user !== null);
  const { data: orders, isLoading: isLoadingOrders } = useMyOrders();
  const logoutMutation = useLogout({
    onSuccess: () => {
      navigate('/login');
    },
  });
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Get recent orders (last 5) - only fetch when logged in
  const recentOrders = isLoggedIn && orders && Array.isArray(orders) ? orders.slice(0, 5) : [];
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  // Debounced search handler - waits 300ms after user stops typing
  const handleSearch = useDebouncedCallback((query: string) => {
    if (query.trim()) {
      // Navigate to menu with search query
      navigate(`/menu?search=${encodeURIComponent(query.trim())}`);
    }
  }, 300);
  
  // Handle input change
  const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    handleSearch(value);
  };

  // Home page header
  if (isHomePage) {
    return (
      <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-slate-200 dark:border-slate-800 px-6 md:px-20 py-4 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-3 text-slate-900 dark:text-slate-100">
          <div className="size-8 flex items-center justify-center bg-primary rounded-lg text-background-dark">
            <Coffee className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-black leading-tight tracking-tight">Dreams Cafe</h2>
        </Link>
        <div className="hidden md:flex flex-1 justify-end gap-10 items-center">
          <nav className="flex items-center gap-8">
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#story">Our Story</a>
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#blends">Blends</a>
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#visit">Visit</a>
          </nav>
          <button 
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 text-slate-900 dark:text-slate-100 hover:bg-primary/20 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
          <Link to="/menu" className="flex min-w-[120px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-primary text-background-dark text-sm font-bold tracking-wide hover:opacity-90 transition-opacity">
            Order Now
          </Link>
        </div>
        <div className="md:hidden flex items-center">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center rounded-xl h-10 w-10 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {/* Mobile Menu - Slides page downward */}
        <div 
          className={`md:hidden absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 overflow-hidden ${
            mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <nav className="p-4 flex flex-col gap-2">
            <a 
              className="text-base font-semibold hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" 
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
            >
              Our Story
            </a>
            <a 
              className="text-base font-semibold hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" 
              href="#blends"
              onClick={() => setMobileMenuOpen(false)}
            >
              Blends
            </a>
            <a 
              className="text-base font-semibold hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" 
              href="#visit"
              onClick={() => setMobileMenuOpen(false)}
            >
              Visit
            </a>
            <div className="border-t border-slate-200 dark:border-slate-800 my-2" />
            <button 
              onClick={() => {
                toggleTheme();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              <span className="text-base font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <Link 
              to="/menu" 
              className="flex min-w-[120px] cursor-pointer items-center justify-center rounded-full h-10 px-6 bg-primary text-background-dark text-sm font-bold tracking-wide hover:opacity-90 transition-opacity py-3 px-4 mt-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Order Now
            </Link>
          </nav>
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
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-2 md:gap-4">
        {/* Mobile Navigation Toggle - Left side on mobile */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex items-center justify-center rounded-xl h-10 w-10 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        
        <div className="flex items-center gap-2 md:gap-8 flex-1 min-w-0">
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <div className="size-10 bg-primary rounded-lg flex items-center justify-center text-background-dark">
              <Coffee className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight hidden sm:block">Dreams Cafe</h2>
          </Link>
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              to="/menu" 
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/menu' 
                  ? 'border-b-2 border-primary pb-1' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-primary'
              }`}
            >
              Menu
            </Link>
            <div className="relative">
              <button 
                className={`text-sm font-medium transition-colors flex items-center gap-1 ${
                  location.pathname === '/orders' || location.pathname.startsWith('/track')
                    ? 'text-primary'
                    : 'text-slate-600 dark:text-slate-400 hover:text-primary'
                }`}
                onClick={() => setShowRecentOrders(!showRecentOrders)}
                onMouseEnter={() => setShowRecentOrders(true)}
              >
                Orders
              </button>
              {/* Recent Orders Dropdown */}
              {showRecentOrders && (
                <div 
                  className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-primary/10 overflow-hidden z-50"
                  onMouseEnter={() => setShowRecentOrders(true)}
                  onMouseLeave={() => setShowRecentOrders(false)}
                >
                  {isLoadingOrders ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    </div>
                  ) : recentOrders.length > 0 ? (
                    <>
                      <div className="px-4 py-2 bg-primary/5 border-b border-primary/10">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Recent Orders</span>
                      </div>
                      {recentOrders.map((order) => (
                        <Link
                          key={order.id}
                          to={`/track/${order.id}`}
                          className="flex items-center justify-between px-4 py-3 hover:bg-primary/5 transition-colors border-b border-slate-100 dark:border-slate-700 last:border-b-0"
                          onClick={() => setShowRecentOrders(false)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Package className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold">Order #{order.shortId}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-primary">
                            Rs {parseFloat(order.grandTotal).toFixed(2)}
                          </span>
                        </Link>
                      ))}
                      <div className="px-4 py-2 bg-slate-50 dark:bg-slate-700">
                        <Link 
                          to="/orders" 
                          className="text-xs font-semibold text-primary hover:underline"
                          onClick={() => setShowRecentOrders(false)}
                        >
                          View all orders →
                        </Link>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm text-slate-500 dark:text-slate-400">No orders yet</p>
                      <Link 
                        to="/menu" 
                        className="text-xs font-semibold text-primary hover:underline mt-2 inline-block"
                        onClick={() => setShowRecentOrders(false)}
                      >
                        Browse menu
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </nav>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1 md:gap-4">
          {/* Mobile Search Toggle */}
          <button 
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="sm:hidden flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 text-slate-900 dark:text-slate-100 hover:bg-primary/20 transition-colors"
            aria-label="Toggle search"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
          
          {/* Desktop Search Bar */}
          <label className="hidden sm:flex flex-col min-w-40 max-w-64 w-full">
            <div className="flex w-full items-stretch rounded-xl bg-primary/10 border border-primary/20 h-10 group focus-within:border-primary transition-all">
              <div className="flex items-center justify-center pl-3 text-slate-500">
                <Search className="w-5 h-5" />
              </div>
              <input 
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm placeholder:text-slate-400 px-2" 
                placeholder="Search..."
                value={searchQuery}
                onChange={onSearchChange}
              />
            </div>
          </label>
          
          {/* Mobile Search Input */}
          {mobileSearchOpen && (
            <div className="fixed top-[57px] left-0 right-0 p-4 bg-background-light dark:bg-background-dark border-b border-primary/20 z-40 sm:hidden shadow-lg">
              <div className="flex items-stretch rounded-xl bg-primary/10 border border-primary/20 h-12 group focus-within:border-primary transition-all">
                <div className="flex items-center justify-center pl-3 text-slate-500">
                  <Search className="w-5 h-5" />
                </div>
                <input 
                  ref={searchInputRef}
                  className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm placeholder:text-slate-400 px-2" 
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={onSearchChange}
                />
                {searchQuery && (
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setMobileSearchOpen(false);
                    }}
                    className="flex items-center justify-center pr-3 text-slate-500 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="hidden sm:flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 text-slate-900 dark:text-slate-100 hover:bg-primary/20 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            
            {/* User Menu Dropdown - Always visible, content changes based on login status */}
            <div 
              className="relative"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <button 
                type="button"
                className="user-menu-button flex items-center gap-2 p-1"
                aria-label="User menu"
              >
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden hover:bg-primary/20 transition-colors cursor-pointer">
                  <User className="w-5 h-5 text-primary" />
                </div>
              </button>
              
              {/* User Dropdown Menu */}
              {showUserMenu && (
                <div className="user-menu-dropdown absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden z-[100]">
                  {isLoggedIn ? (
                    <>
                      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-primary/5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{user?.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                      </div>
                      <div className="py-2">
                        <Link 
                          to="/profile" 
                          className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <User className="w-4 h-4" />
                          My Profile
                        </Link>
                        <Link 
                          to="/forgot-password" 
                          className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <Settings className="w-4 h-4" />
                          Reset Password
                        </Link>
                      </div>
                      <div className="border-t border-slate-200 dark:border-slate-700 py-2">
                        <button 
                          onClick={() => {
                            setShowUserMenu(false);
                            handleLogout();
                          }}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-2">
                      <Link 
                        to="/login" 
                        state={{ from: location.pathname }}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <User className="w-4 h-4" />
                        Sign In
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Navigation Menu - Slides page downward */}
      <div 
        className={`md:hidden absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 overflow-hidden ${
          mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="p-4 flex flex-col gap-2">
          <Link 
            to="/menu" 
            className={`text-base font-semibold transition-colors py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${
              location.pathname === '/menu' 
                ? 'text-primary bg-primary/5' 
                : 'text-slate-600 dark:text-slate-400'
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Menu
          </Link>
          <button 
            className={`text-base font-medium transition-colors flex items-center gap-1 py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${
              location.pathname === '/orders' || location.pathname.startsWith('/track')
                ? 'text-primary bg-primary/5'
                : 'text-slate-600 dark:text-slate-400'
            }`}
            onClick={() => {
              setMobileMenuOpen(false);
              // Could navigate to orders or show orders in mobile
            }}
          >
            Orders
          </button>
          <div className="border-t border-slate-200 dark:border-slate-800 my-2" />
          <button 
            onClick={() => {
              toggleTheme();
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 py-3 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            <span className="text-base font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
