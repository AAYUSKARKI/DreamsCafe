import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, Package, LogOut, ChevronRight, Sun, Moon, X } from 'lucide-react';
import { useUser, useLogout } from '../hooks';
import { useTheme } from '../context/ThemeContext';


interface UserMenuProps {
  variant?: 'home' | 'menu';
}

// Below Tailwind's `sm` breakpoint we show a bottom sheet
const MOBILE_QUERY = '(max-width: 639px)';

function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

const itemClass =
  'flex w-full items-center gap-3 px-3.5 min-h-12 rounded-xl text-sm font-semibold transition-all active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export default function UserMenu({ variant = 'menu' }: UserMenuProps) {
  const user = useUser();
  const { theme, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const logoutMutation = useLogout({
    onSuccess: () => {
      setIsOpen(false);
      navigate('/login');
    },
  });

  // Close when the route changes (including the browser back button)
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close on outside click and Escape
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // The sheet lives in a portal, so check the panel and trigger separately.
      // On mobile the backdrop handles closing.
      if (isMobile) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isMobile]);

  // Lock background scroll while the bottom sheet is open
  useEffect(() => {
    if (!isOpen || !isMobile) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen, isMobile]);

  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className={`flex h-10 shrink-0 items-center justify-center whitespace-nowrap text-sm font-bold transition-all active:scale-95 ${
          variant === 'home'
            ? 'rounded-full bg-[#053229] px-4 text-white dark:bg-[#FFFAF2] dark:text-[#053229]'
            : 'rounded-full bg-[#053229] px-4 text-[#FFFAF2] hover:brightness-105'
        }`}
      >
        {'Sign In'}
      </Link>
    );
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const close = () => setIsOpen(false);

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={isMobile}
      aria-label="Account menu"
      tabIndex={-1}
      className={
        isMobile
          ? 'fixed inset-x-0 bottom-0 z-70 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFFAF2] dark:bg-[#0B4136] text-left shadow-2xl border-t border-[#355E58]/25/80 dark:border-white/10 pb-[max(0.5rem,env(safe-area-inset-bottom))] outline-none animate-in slide-in-from-bottom duration-200'
          : 'absolute right-0 top-full z-70 mt-2.5 w-72 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl bg-[#FFFAF2] dark:bg-[#0B4136] text-left shadow-xl shadow-black/15 border border-[#355E58]/25/80 dark:border-white/10 outline-none animate-in fade-in zoom-in-95 duration-150'
      }
    >
      {isMobile && (
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
      )}

      {/* User identity */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-white/10">
        <div className="size-11 rounded-full bg-linear-to-br from-primary to-amber-500 text-[#FFFAF2] flex items-center justify-center font-extrabold text-sm shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#053229] dark:text-[#FFFAF2] truncate">{user.name}</p>
          <p className="text-xs text-[#355E58] dark:text-[#BCDDDC] truncate">{user.email}</p>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={close}
            className="size-11 shrink-0 flex items-center justify-center rounded-full bg-slate-100 dark:bg-[#FFFAF2]/10 text-[#355E58] dark:text-[#FFEDD1]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main links */}
      <nav className="p-2 flex flex-col gap-0.5">
        {[
          { to: '/profile', Icon: User, label: 'My Profile' },
          { to: '/track', Icon: Package, label: 'My Orders' },
        ].map(({ to, Icon, label }) => (
          <Link
            key={to}
            to={to}
            onClick={close}
            className={`${itemClass} text-slate-800 dark:text-[#FFFAF2] hover:bg-slate-100 dark:hover:bg-[#FFFAF2]/5`}
          >
            <span className="size-8 rounded-lg bg-slate-100 dark:bg-[#FFFAF2]/10 flex items-center justify-center">
              <Icon className="w-4 h-4 text-[#355E58] dark:text-[#FFEDD1]" />
            </span>
            <span className="flex-1">{label}</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        ))}
      </nav>

      {/* Theme and language (mobile) */}
      {isMobile && (
        <div className="px-2 pb-2">
          <div className="flex gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#FFFAF2]/5">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 h-11 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 active:bg-[#FFFAF2] dark:active:bg-[#FFFAF2]/10"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      )}

      {/* Sign out */}
      <div className="p-2 border-t border-slate-100 dark:border-white/10">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className={`${itemClass} text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-50`}
        >
          <span className="size-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <LogOut className="w-4 h-4" />
          </span>
          {logoutMutation.isPending
            ? 'Signing out...'
            : 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative shrink-0">
      {/* Profile icon only, no arrow */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Account menu"
        className={`flex size-11 items-center justify-center rounded-full transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isOpen ? 'ring-2 ring-primary' : 'hover:ring-2 hover:ring-primary/40'
        } ${variant === 'menu' ? 'border-2 border-primary/30' : ''}`}
      >
        <span className="size-9 rounded-full bg-linear-to-br from-primary to-amber-500 text-[#FFFAF2] flex items-center justify-center font-extrabold text-xs tracking-wide shadow-sm">
          {initials}
        </span>
      </button>

      {isOpen &&
        (isMobile
          ? // Portal to <body> so the header's backdrop-blur can't trap the fixed sheet
            createPortal(
              <>
                <div
                  className="fixed inset-0 z-60 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200"
                  onClick={close}
                  aria-hidden="true"
                />
                {panel}
              </>,
              document.body,
            )
          : panel)}
    </div>
  );
}