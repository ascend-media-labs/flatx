import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bookmark, Building2, Heart, Home, Menu, PlusCircle, X } from 'lucide-react';
import { EASE_OUT_EXPO } from './MotionPrimitives';

const NAV_LINKS = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Flats & Flatmates', to: '/listings', icon: Building2 },
  { label: 'Saved', to: '/listings?saved=true', icon: Heart },
  { label: 'Pro Plans', to: '/pricing', icon: Bookmark },
  { label: 'Post Property', to: '/pricing', icon: PlusCircle, badge: 'FREE' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroVideoActive, setHeroVideoActive] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/') {
      setHeroVideoActive(false);
      return;
    }
    const handleHeroVideo = (e: Event) => {
      const detail = (e as CustomEvent<{ active: boolean }>).detail;
      setHeroVideoActive(Boolean(detail?.active));
    };
    window.addEventListener('flatx-hero-video', handleHeroVideo);
    return () => window.removeEventListener('flatx-hero-video', handleHeroVideo);
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash, location.search]);

  return (
    <header className="sticky top-0 z-40 w-full pt-2.5 pb-2 px-3 sm:px-5 lg:px-8 bg-transparent">
      <div
        className={`relative overflow-hidden w-full mx-auto h-14 sm:h-[60px] px-4 sm:px-6 rounded-full flex items-center justify-between gap-4 border transition-all duration-500 backdrop-blur-xl ${
          heroVideoActive || !scrolled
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
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                className={({ isActive }) => {
                  const highlight = isActive && !item.badge;
                  return `relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all whitespace-nowrap shrink-0 ${
                    highlight
                      ? 'bg-[#FAF7F2] text-[#154E33] font-semibold shadow-[0_2px_8px_rgba(5,19,32,0.06)]'
                      : 'text-[#1E293B] hover:text-[#051320] hover:bg-white/80'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const highlight = isActive && !item.badge;
                  return (
                    <>
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          highlight ? 'text-[#154E33]' : 'text-[#334155]'
                        }`}
                        strokeWidth={1.85}
                      />
                      <span>{item.label}</span>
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

        {/* Right: Vertical Divider + Pill Login & Sign Up Buttons */}
        <div className="relative z-10 flex items-center gap-2.5 shrink-0">
          <span
            aria-hidden="true"
            className="hidden lg:block h-6 w-px bg-[#051320]/15 mr-1.5"
          />

          <Link
            to="/login"
            className="hidden md:inline-flex items-center justify-center px-5 py-2 text-[13px] font-semibold text-[#051320] bg-white/95 border border-white rounded-full shadow-[0_2px_10px_rgba(5,19,32,0.07)] hover:bg-white hover:shadow-[0_4px_12px_rgba(5,19,32,0.1)] transition-all whitespace-nowrap shrink-0"
          >
            Login
          </Link>

          <Link
            to="/login?mode=signup"
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-5 py-2 text-[13px] font-semibold text-white rounded-full bg-[#154E33] hover:bg-[#11402A] shadow-[0_4px_14px_rgba(21,78,51,0.3)] transition-all whitespace-nowrap shrink-0"
          >
            <span>Sign Up</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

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
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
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
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
