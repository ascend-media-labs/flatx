import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ChevronRight, Mail, MapPin, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUserAuth } from '../hooks/useUserAuth';

export function Footer() {
  const [isHovered, setIsHovered] = useState(false);
  const { user } = useUserAuth();

  const quickLinks = [
    { label: 'Flats & Flatmates', to: '/listings' },
    { label: 'Saved', to: '/listings?saved=true', authKind: 'saved' as const },
    { label: 'Flatmates', to: '/rooms-for-rent-bangalore' },
    { label: 'Blog', to: '/about' },
    { label: 'Post Property', to: '/post-property', authKind: 'post' as const },
    ...(user
      ? [
          { label: 'Messages', to: '/messages', authKind: 'messages' as const },
          { label: 'Refer', to: '/refer', authKind: 'refer' as const },
        ]
      : []),
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF6F2] via-white to-[#F7EEE5]/60 text-[#475467] border-t border-[#E6DDD3]"
    >
      {/* Subtle Blurred Botanical Leaf Accent (Bottom-Left only) */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -8, 0], rotate: [-4, 2, -4] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-10 -bottom-10 w-44 sm:w-56 opacity-20 blur-[2px] select-none"
      >
        <svg viewBox="0 0 200 200" fill="none" className="w-full h-full">
          <path
            d="M25 180 C45 110, 95 55, 175 25 C150 95, 105 155, 25 180 Z"
            fill="#154E33"
          />
          <path
            d="M35 170 C75 125, 115 80, 165 35"
            stroke="#FAF6F2"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      <div className="relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_30%] xl:grid-cols-[1fr_31%] border-b border-[#E6DDD3] items-stretch">
          {/* Left Side: Brand, Socials, Address, Quick Links, Information, Resources */}
          <div className="relative z-20 px-4 sm:px-6 lg:pl-8 xl:pl-10 lg:pr-2 pt-7 sm:pt-8 pb-6 lg:pb-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1.35fr_1fr_1.05fr_0.85fr] gap-6 lg:gap-6 xl:gap-8 items-start">
            {/* Column 1: Brand, Tagline & Original Social Icons */}
            <div className="space-y-4">
              <Link
                to="/"
                className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#046A28] rounded-lg"
                aria-label="FlatX Home"
              >
                <img
                  src="/assets/images/flatx_logo.png"
                  alt="FlatX"
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <p className="text-sm font-medium leading-relaxed text-[#475467] max-w-xs">
                Find your Perfect Flat &amp; Flatmate today.
              </p>
              <div className="pt-1 flex items-center gap-2.5">
                {/* Instagram — Original Gradient + Hover Glow */}
                <a
                  href="https://www.instagram.com/flatx.co/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlatX on Instagram"
                  className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm hover:-translate-y-1 hover:scale-105 hover:shadow-[0_0_20px_rgba(221,42,123,0.6)] flex items-center justify-center transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                {/* LinkedIn — Original Blue + Hover Glow */}
                <a
                  href="https://www.linkedin.com/company/flatx/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlatX on LinkedIn"
                  className="w-9 h-9 rounded-xl bg-[#0A66C2] text-white shadow-sm hover:-translate-y-1 hover:scale-105 hover:shadow-[0_0_20px_rgba(10,102,194,0.6)] flex items-center justify-center transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                {/* X — Original Black + Hover Glow */}
                <a
                  href="https://x.com/flatx_co"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlatX on X"
                  className="w-9 h-9 rounded-xl bg-[#000000] text-white shadow-sm hover:-translate-y-1 hover:scale-105 hover:shadow-[0_0_20px_rgba(15,23,42,0.5)] flex items-center justify-center transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                {/* Facebook — Original Blue + Hover Glow */}
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlatX on Facebook"
                  className="w-9 h-9 rounded-xl bg-[#1877F2] text-white shadow-sm hover:-translate-y-1 hover:scale-105 hover:shadow-[0_0_20px_rgba(24,119,242,0.6)] flex items-center justify-center transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                  </svg>
                </a>
                {/* YouTube — Original Red + Hover Glow */}
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlatX on YouTube"
                  className="w-9 h-9 rounded-xl bg-[#FF0000] text-white shadow-sm hover:-translate-y-1 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,0,0,0.6)] flex items-center justify-center transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
              <div className="pt-1 space-y-1.5">
                <a
                  href="tel:+918050280476"
                  className="flex items-center gap-2 text-sm text-[#344054] hover:text-[#046A28] transition-colors w-fit whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#046A28] shrink-0" />
                  <span>+91 80502 80476</span>
                </a>
                <a
                  href="tel:+918050287242"
                  className="flex items-center gap-2 text-sm text-[#344054] hover:text-[#046A28] transition-colors w-fit whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#046A28] shrink-0" />
                  <span>+91 80502 87242</span>
                </a>
                <a
                  href="mailto:admin@flatx.co"
                  className="flex items-center gap-2 text-sm font-medium text-[#046A28] underline underline-offset-4 hover:text-[#154E33] transition-colors w-fit pt-0.5 whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>admin@flatx.co</span>
                </a>
              </div>
            </div>

            {/* Column 2: Address */}
            <div className="space-y-3 text-sm text-[#475467]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#046A28] shrink-0 mt-1" />
                <address className="not-italic leading-relaxed">
                  301/302, 3rd Floor,
                  <br />
                  Saket Callipolis,
                  <br />
                  Marathahalli - Sarjapur Rd,
                  <br />
                  Doddakannelli,
                  <br />
                  Bengaluru, Karnataka
                  <br />
                  560035, India
                </address>
              </div>
            </div>

            {/* Column 3: Quick Links */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#051320] flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-4 rounded-full bg-[#046A28] shrink-0" />
                <span>Quick Links</span>
              </h3>
              <ul className="space-y-1.5 text-[13.5px]">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      onClick={(e) => {
                        if (!user && item.authKind) {
                          e.preventDefault();
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          window.dispatchEvent(
                            new CustomEvent('flatx-auth-notice', {
                              detail: { kind: item.authKind },
                            })
                          );
                        }
                      }}
                      className="group inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full font-medium text-[#344054] bg-white/70 border border-[#E6DDD3]/70 hover:bg-[#154E33] hover:text-white hover:border-[#154E33] shadow-[0_1px_2px_rgba(5,19,32,0.03)] hover:shadow-[0_6px_16px_rgba(21,78,51,0.2)] transition-all duration-200 whitespace-nowrap"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#046A28] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Information */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#051320] flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-4 rounded-full bg-[#046A28] shrink-0" />
                <span>Information</span>
              </h3>
              <ul className="space-y-1.5 text-[13.5px]">
                <li>
                  <Link
                    to="/faq"
                    className="group inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full font-medium text-[#344054] bg-white/70 border border-[#E6DDD3]/70 hover:bg-[#154E33] hover:text-white hover:border-[#154E33] shadow-[0_1px_2px_rgba(5,19,32,0.03)] hover:shadow-[0_6px_16px_rgba(21,78,51,0.2)] transition-all duration-200 whitespace-nowrap"
                  >
                    <span>FAQs</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#046A28] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </Link>
                </li>
                <li>
                  <a
                    href="mailto:admin@flatx.co"
                    className="group inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full font-medium text-[#344054] bg-white/70 border border-[#E6DDD3]/70 hover:bg-[#154E33] hover:text-white hover:border-[#154E33] shadow-[0_1px_2px_rgba(5,19,32,0.03)] hover:shadow-[0_6px_16px_rgba(21,78,51,0.2)] transition-all duration-200 whitespace-nowrap"
                  >
                    <span>Contact Us</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#046A28] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </a>
                </li>
                {[
                  { label: 'Terms & Conditions', href: 'https://www.flatx.co/terms-and-conditions' },
                  { label: 'Privacy Policy', href: 'https://www.flatx.co/privacy-policy' },
                  { label: 'Opt-out in 1 min', href: 'https://www.flatx.co/opt-out' },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full font-medium text-[#344054] bg-white/70 border border-[#E6DDD3]/70 hover:bg-[#154E33] hover:text-white hover:border-[#154E33] shadow-[0_1px_2px_rgba(5,19,32,0.03)] hover:shadow-[0_6px_16px_rgba(21,78,51,0.2)] transition-all duration-200 whitespace-nowrap"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#046A28] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 5: Resources */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#051320] flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-4 rounded-full bg-[#046A28] shrink-0" />
                <span>Resources</span>
              </h3>
              <ul className="space-y-1.5 text-[13.5px]">
                {[
                  { label: 'Resources', to: '/about' },
                  { label: 'Pricing', to: '/pricing' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full font-medium text-[#344054] bg-white/70 border border-[#E6DDD3]/70 hover:bg-[#154E33] hover:text-white hover:border-[#154E33] shadow-[0_1px_2px_rgba(5,19,32,0.03)] hover:shadow-[0_6px_16px_rgba(21,78,51,0.2)] transition-all duration-200 whitespace-nowrap"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#046A28] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Subtle 50% Opacity FlatX Logo centered cleanly inside empty space without changing footer height */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none hidden lg:flex items-center justify-center absolute bottom-1.5 left-[60%] -translate-x-1/2 opacity-50"
            >
              <img
                src="/assets/images/flatx_logo.png"
                alt=""
                className="h-11 xl:h-12 w-auto object-contain"
              />
            </div>
          </div>

          {/* Right Side: Full-Bleed Flush Interior Design (Zero top/right gap, True Alpha Mask Fade, Lights ON on Footer Hover) */}
          <div
            className="relative min-h-[200px] sm:min-h-[220px] lg:min-h-full w-full overflow-hidden"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0%, transparent 6%, rgba(0,0,0,0.08) 12%, rgba(0,0,0,0.35) 20%, rgba(0,0,0,0.75) 29%, black 39%, black 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, transparent 6%, rgba(0,0,0,0.08) 12%, rgba(0,0,0,0.35) 20%, rgba(0,0,0,0.75) 29%, black 39%, black 100%)',
            }}
          >
            {/* Exact 16:9 locked stage so all 5 light positions stay pixel-accurate on any screen */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full aspect-video">
              <img
                src="/assets/images/footer_interior.jpg"
                alt="Modern FlatX Living Room Interior"
                className={`w-full h-full object-fill transition-all duration-700 ${isHovered
                  ? 'brightness-[1.08] contrast-[1.02] saturate-[1.15] scale-[1.02]'
                  : 'brightness-[0.82] contrast-[1.04] saturate-[0.95] scale-100'
                  }`}
              />

              {/* Warm Ambient Room Wash when Lights are ON */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 mix-blend-soft-light bg-[radial-gradient(circle_at_52%_38%,rgba(255,214,130,0.72),rgba(255,180,70,0.25)_55%,transparent_85%)] ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              />

              {/* 1. Left Ceiling Pendant Bulb (fitted inside glass bulb + soft diffused downward wash) */}
              <div
                aria-hidden="true"
                style={{ left: '46.65%', top: '24.4%' }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFFDF0] blur-[1.5px] shadow-[0_0_16px_6px_rgba(255,214,118,0.9)]" />
                <div className="absolute left-1/2 top-1 -translate-x-1/2 w-32 h-36 blur-xl bg-[radial-gradient(ellipse_at_top,rgba(255,224,140,0.45)_0%,rgba(255,195,90,0.12)_42%,transparent_65%)] mix-blend-screen" />
              </div>

              {/* 2. Right Ceiling Pendant Bulb (fitted inside glass bulb + soft diffused downward wash) */}
              <div
                aria-hidden="true"
                style={{ left: '53.55%', top: '17.8%' }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFFDF0] blur-[1.5px] shadow-[0_0_16px_6px_rgba(255,214,118,0.9)]" />
                <div className="absolute left-1/2 top-1 -translate-x-1/2 w-32 h-36 blur-xl bg-[radial-gradient(ellipse_at_top,rgba(255,224,140,0.45)_0%,rgba(255,195,90,0.12)_42%,transparent_65%)] mix-blend-screen" />
              </div>

              {/* 3. Brass Floor Lamp (fitted inside shade mouth + natural blurred directional beam onto sofa) */}
              <div
                aria-hidden="true"
                style={{ left: '72.0%', top: '44.0%' }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 delay-75 ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <div className="w-2.5 h-2 -rotate-[32deg] rounded-full bg-[#FFFBE6] blur-[2px] shadow-[0_0_16px_6px_rgba(255,205,95,0.92)]" />
                <div className="absolute -left-28 top-0 w-44 h-44 blur-2xl rotate-[24deg] origin-top-right bg-[radial-gradient(ellipse_at_75%_15%,rgba(255,215,120,0.65)_0%,rgba(255,185,80,0.22)_38%,transparent_62%)] mix-blend-screen" />
              </div>

              {/* 4. Left Wall Sconce Warm Wash */}
              <div
                aria-hidden="true"
                style={{ left: '11.2%', top: '29.5%' }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 delay-100 ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <div className="w-3.5 h-6 rounded-full bg-[#FFE9B0]/85 blur-[3px] shadow-[0_0_18px_7px_rgba(255,200,90,0.8)]" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-32 blur-xl bg-[radial-gradient(circle,rgba(255,215,120,0.45)_0%,transparent_62%)] mix-blend-screen" />
              </div>

              {/* 5. Right Wall Sconce Warm Wash */}
              <div
                aria-hidden="true"
                style={{ left: '87.2%', top: '29.5%' }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 delay-100 ${isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <div className="w-3.5 h-6 rounded-full bg-[#FFE9B0]/85 blur-[3px] shadow-[0_0_18px_7px_rgba(255,200,90,0.8)]" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-32 blur-xl bg-[radial-gradient(circle,rgba(255,215,120,0.45)_0%,transparent_62%)] mix-blend-screen" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Scroll-to-Top (Slim Compact Bar) */}
        <div className="px-4 sm:px-6 lg:px-8 xl:px-10 py-2 flex items-center justify-between gap-3">
          <div className="flex-1 text-center text-xs font-medium text-[#475467]">
            © 2026 FlatX | All Rights Reserved
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="mr-14 sm:mr-16 w-8 h-8 rounded-full bg-[#154E33] hover:bg-[#046A28] text-white shadow-[0_6px_16px_rgba(21,78,51,0.26)] flex items-center justify-center transition-all hover:-translate-y-0.5 cursor-pointer shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
