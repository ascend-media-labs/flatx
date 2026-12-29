import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Bookmark,
  Building2,
  Gift,
  Heart,
  Home,
  LogOut,
  LucideIcon,
  Menu,
  MessageSquare,
  PlusCircle,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import { useSavedListings } from '../hooks/useSavedListings';
import { useUserAuth } from '../hooks/useUserAuth';

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: string;
}

const BASE_NAV_LINKS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Flats & Flatmates', to: '/listings', icon: Building2 },
  { label: 'Saved', to: '/listings?saved=true', icon: Heart },
  { label: 'Pro Plans', to: '/pricing', icon: Bookmark },
  { label: 'Post Property', to: '/post-property', icon: PlusCircle, badge: 'FREE' },
];

const AUTH_NAV_LINKS: NavItem[] = [
  { label: 'Messages', to: '/messages', icon: MessageSquare },
  { label: 'Refer', to: '/refer', icon: Gift },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroVideoActive, setHeroVideoActive] = useState(false);
  const [authNotice, setAuthNotice] = useState<{
    open: boolean;
    kind: 'saved' | 'post' | 'messages' | 'refer' | 'smart-matches';
  }>({
    open: false,
    kind: 'saved',
  });
  const authNoticeTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { savedIds } = useSavedListings();
  const { user, logoutUser } = useUserAuth();
  const navLinks = user ? [...BASE_NAV_LINKS, ...AUTH_NAV_LINKS] : BASE_NAV_LINKS;

  const triggerAuthNoticeAndLogin = (
    kind: 'saved' | 'post' | 'messages' | 'refer' | 'smart-matches'
  ) => {
    setAuthNotice({ open: true, kind });
    if (authNoticeTimerRef.current) {
      window.clearTimeout(authNoticeTimerRef.current);
    }
    authNoticeTimerRef.current = window.setTimeout(() => {
      setAuthNotice((prev) => ({ ...prev, open: false }));
      authNoticeTimerRef.current = null;
    }, 5000);
    const targetMap: Record<typeof kind, string> = {
      saved: '/listings?saved=true',
      post: '/post-property',
      messages: '/messages',
      refer: '/refer',
      'smart-matches': '/listings?smart=true',
    };
    const target = targetMap[kind] || '/';
    sessionStorage.setItem('flatx_post_login_redirect', target);
    navigate(`/login?redirect=${encodeURIComponent(target)}`, {
      state: { from: target },
    });
  };

  useEffect(() => {
    const handleAuthNotice = (e: Event) => {
      const detail = (
        e as CustomEvent<{ kind?: 'saved' | 'post' | 'messages' | 'refer' | 'smart-matches' }>
      ).detail;
      triggerAuthNoticeAndLogin(detail?.kind || 'saved');
    };
    window.addEventListener('flatx-auth-notice', handleAuthNotice);
    return () => {
      window.removeEventListener('flatx-auth-notice', handleAuthNotice);
      if (authNoticeTimerRef.current) {
        window.clearTimeout(authNoticeTimerRef.current);
      }
    };
  }, []);
  const isSavedRoute =
    location.pathname === '/listings' &&
    new URLSearchParams(location.search).get('saved') === 'true';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setHeroVideoActive(false);
    const handleHeroVideo = (e: Event) => {
      const detail = (e as CustomEvent<{ active: boolean }>).detail;
      setHeroVideoActive(Boolean(detail?.active));
    };
    window.addEventListener('flatx-hero-video', handleHeroVideo);
    return () => window.removeEventListener('flatx-hero-video', handleHeroVideo);
  }, [location.pathname, location.search]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash, location.search]);

  return (
    <header className="sticky top-0 z-40 w-full pt-2.5 pb-2 px-3 sm:px-5 lg:px-8 bg-transparent">
      <div
        className={`relative overflow-hidden w-full mx-auto h-14 sm:h-[60px] px-4 sm:px-6 lg:px-7 rounded-full flex items-center justify-between gap-2.5 xl:gap-3.5 border transition-all duration-500 backdrop-blur-xl ${heroVideoActive || !scrolled
          ? 'bg-white/25 border-white/45 shadow-[0_8px_28px_rgba(5,19,32,0.1)]'
          : 'bg-white/70 border-white/85 shadow-[0_10px_32px_rgba(5,19,32,0.1)]'
          }`}
      >
        {/* Subtle translucent glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full bg-gradient-to-r from-white/30 via-white/10 to-white/20"
        />

        {/* Left: FlatX Logo + Vertical Divider */}
        <div className="relative z-10 flex items-center gap-4 shrink-0">
          <Link
            to="/"
            className="whitespace-nowrap shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154E33] rounded-lg"
            aria-label="FlatX Home"
          >
            <img
              src="/assets/images/flatx_logo.png"
              alt="FlatX — Find, Compare, Live Better"
              className="h-8 sm:h-9 w-auto object-contain mix-blend-multiply"
            />
          </Link>

          <span
            aria-hidden="true"
            className="hidden lg:block h-6 w-px bg-[#051320]/15"
          />
        </div>

        {/* Center: Frosted Pill Navigation Track */}
        <nav
          aria-label="Primary"
          className="relative z-10 hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/75 backdrop-blur-md border border-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_10px_rgba(5,19,32,0.05)]"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={(e) => {
                  if (!user && item.to === '/listings?saved=true') {
                    e.preventDefault();
                    triggerAuthNoticeAndLogin('saved');
                  } else if (!user && item.to === '/post-property') {
                    e.preventDefault();
                    triggerAuthNoticeAndLogin('post');
                  }
                }}
                className={({ isActive }) => {
                  const isItemActive =
                    item.to === '/listings?saved=true'
                      ? isSavedRoute
                      : item.to === '/listings'
                        ? isActive && !isSavedRoute
                        : isActive;
                  const highlight = isItemActive && !item.badge;
                  return `relative inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-[12px] xl:text-[13px] font-medium transition-all whitespace-nowrap shrink-0 ${highlight
                    ? 'bg-[#FAF7F2] text-[#154E33] font-semibold shadow-[0_2px_8px_rgba(5,19,32,0.06)]'
                    : 'text-[#1E293B] hover:text-[#051320] hover:bg-white/80'
                    }`;
                }}
              >
                {({ isActive }) => {
                  const isItemActive =
                    item.to === '/listings?saved=true'
                      ? isSavedRoute
                      : item.to === '/listings'
                        ? isActive && !isSavedRoute
                        : isActive;
                  const highlight = isItemActive && !item.badge;
                  return (
                    <>
                      <Icon
                        className={`w-4 h-4 transition-colors ${highlight ? 'text-[#154E33]' : 'text-[#334155]'
                          }`}
                        strokeWidth={1.85}
                      />
                      <span>{item.label}</span>
                      {item.to === '/listings?saved=true' && user && savedIds.length > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] leading-none font-bold text-[#046A28] bg-[#ECFDF1] rounded-full tabular-nums">
                          {savedIds.length}
                        </span>
                      )}
                      {item.badge && (
                        <span className="ml-0.5 px-2 py-0.5 text-[9px] leading-none font-bold uppercase tracking-wider text-white bg-[#154E33] rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Vertical Divider + User Profile / Login & Sign Up Buttons */}
        <div className="relative z-10 flex items-center gap-2 shrink-0 mr-1 sm:mr-2">
          <span
            aria-hidden="true"
            className="hidden lg:block h-6 w-px bg-[#051320]/15 mr-1"
          />

          {user ? (
            <div className="hidden md:flex items-center gap-1.5">
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-semibold text-white rounded-full bg-[#154E33] hover:bg-[#11402A] shadow-[0_4px_14px_rgba(21,78,51,0.3)] whitespace-nowrap shrink-0 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logoutUser}
                title="Logout"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/95 border border-white text-[#051320] hover:bg-red-50 hover:text-[#DC2626] shadow-xs transition-colors cursor-pointer shrink-0"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => sessionStorage.removeItem('flatx_post_login_redirect')}
                className="hidden md:inline-flex items-center justify-center px-5 py-2 text-[13px] font-semibold text-[#051320] bg-white/95 border border-white rounded-full shadow-[0_2px_10px_rgba(5,19,32,0.07)] hover:bg-white hover:shadow-[0_4px_12px_rgba(5,19,32,0.1)] transition-all whitespace-nowrap shrink-0"
              >
                Login
              </Link>

              <Link
                to="/login?mode=signup"
                onClick={() => sessionStorage.removeItem('flatx_post_login_redirect')}
                className="hidden md:inline-flex items-center justify-center gap-1.5 px-5 py-2 text-[13px] font-semibold text-white rounded-full bg-[#154E33] hover:bg-[#11402A] shadow-[0_4px_14px_rgba(21,78,51,0.3)] transition-all whitespace-nowrap shrink-0"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-[#051320] bg-white/90 border border-[#E6DDD3] hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154E33]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="lg:hidden overflow-hidden mt-2 w-full mx-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E6DDD3] shadow-[0_12px_32px_rgba(5,19,32,0.1)]"
          >
            <nav
              aria-label="Mobile Navigation"
              className="px-4 py-4 flex flex-col gap-1"
            >
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={(e) => {
                      if (!user && item.to === '/listings?saved=true') {
                        e.preventDefault();
                        setMobileOpen(false);
                        triggerAuthNoticeAndLogin('saved');
                        return;
                      }
                      if (!user && item.to === '/post-property') {
                        e.preventDefault();
                        setMobileOpen(false);
                        triggerAuthNoticeAndLogin('post');
                        return;
                      }
                      setMobileOpen(false);
                    }}
                    className="py-2.5 px-3 rounded-xl flex items-center justify-between text-sm font-medium text-[#051320] hover:bg-[#FAF6F0] hover:text-[#154E33] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#154E33]" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase text-white bg-[#154E33] rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              {user ? (
                <div className="mt-3 flex items-center justify-between gap-2.5">
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#154E33] rounded-full"
                  >
                    <User className="w-4 h-4" />
                    <span>{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-[#DC2626] bg-white border border-[#FECACA] rounded-full"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center py-2.5 px-4 text-sm font-semibold text-[#051320] bg-white border border-[#E6DDD3] rounded-full"
                  >
                    Login
                  </Link>
                  <Link
                    to="/login?mode=signup"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-[#154E33] rounded-full"
                  >
                    <span>Sign Up</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glassy 5-second login instruction toast when clicking Saved or Post Property while logged out */}
      <AnimatePresence>
        {authNotice.open && !user && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            role="status"
            aria-live="polite"
            className="mt-2.5 mx-auto w-fit max-w-[92vw] rounded-full bg-white/20 backdrop-blur-2xl backdrop-saturate-150 border border-white/55 shadow-[0_16px_40px_rgba(5,19,32,0.16),inset_0_1px_1px_rgba(255,255,255,0.75)] px-4 py-2 flex items-center gap-3 text-[#051320]"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#154E33]/12 text-[#154E33] shrink-0">
              {authNotice.kind === 'post' ? (
                <PlusCircle className="w-3.5 h-3.5" />
              ) : authNotice.kind === 'smart-matches' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <Heart className="w-3.5 h-3.5" />
              )}
            </span>
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#051320]">
              {authNotice.kind === 'post'
                ? 'Please login to post your property'
                : authNotice.kind === 'smart-matches'
                ? 'Please login to use Smart Matches'
                : authNotice.kind === 'messages'
                ? 'Please login to view your messages'
                : authNotice.kind === 'refer'
                ? 'Please login to refer & earn rewards'
                : 'Please login to view your saved flats & apartments'}
            </span>
            <Link
              to="/login"
              onClick={() => setAuthNotice((prev) => ({ ...prev, open: false }))}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#154E33] text-white text-[12px] font-semibold hover:bg-[#11402A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Login</span>
              <ArrowDown className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setAuthNotice((prev) => ({ ...prev, open: false }))}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#051320]/60 hover:text-[#051320] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
