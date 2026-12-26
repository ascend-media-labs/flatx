import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { DEMO_LISTINGS, Listing } from '../data/listings';
import { SearchBar } from '../components/SearchBar';
import { AnimatedFlatVideo } from '../components/AnimatedFlatVideo';
import { EASE_OUT_EXPO } from '../components/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onSelectListing: (listing: Listing) => void;
}

const HERO_TAGLINES = [
  'No broker, No BS. Real people, Real homes.',
  'Over 1,50,000+ happy flatmates matched',
  '250+ daily new listings added',
];

export function HeroSection({ onSelectListing }: HeroSectionProps) {
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoBgRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const rightCarouselRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastRevealedRef = useRef(false);

  const [heroRevealed, setHeroRevealed] = useState(false);
  const [taglineIndex, setTaglineIndex] = useState(0);

  const featured = DEMO_LISTINGS[0];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % HERO_TAGLINES.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    if (!wrapper || !video) return;

    video.pause();
    window.dispatchEvent(new CustomEvent('flatx-hero-video', { detail: { active: true } }));

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        targetProgressRef.current = self.progress;

        const videoPct = Math.min(Math.round((self.progress / 0.75) * 100), 100);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${videoPct}%`;
        }
        if (pctLabelRef.current) {
          pctLabelRef.current.textContent = `Scroll to enter FlatX (${videoPct}%)`;
        }

        // Smooth match-cut cross-fade between 0.70 and 0.88
        const fadeFactor = Math.min(Math.max((self.progress - 0.7) / 0.18, 0), 1);
        if (videoBgRef.current) {
          videoBgRef.current.style.opacity = `${1 - fadeFactor}`;
        }
        if (heroBgRef.current) {
          heroBgRef.current.style.opacity = `${fadeFactor}`;
        }
        if (rightCarouselRef.current) {
          rightCarouselRef.current.style.opacity = `${fadeFactor}`;
        }

        const isRevealed = fadeFactor > 0.5;
        if (isRevealed !== lastRevealedRef.current) {
          lastRevealedRef.current = isRevealed;
          setHeroRevealed(isRevealed);
          window.dispatchEvent(
            new CustomEvent('flatx-hero-video', { detail: { active: !isRevealed } })
          );
        }
      },
    });

    let rafId = 0;
    const syncVideoFrame = () => {
      rafId = window.requestAnimationFrame(syncVideoFrame);
      if (document.hidden) return;

      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;

      const mappedTarget = Math.min(Math.max(targetProgressRef.current / 0.75, 0), 1);
      smoothProgressRef.current += (mappedTarget - smoothProgressRef.current) * 0.18;

      const targetTime = Math.min(
        Math.max(smoothProgressRef.current * duration, 0),
        duration - 0.01
      );

      if (Math.abs(video.currentTime - targetTime) > 0.008) {
        video.currentTime = targetTime;
      }
    };

    rafId = window.requestAnimationFrame(syncVideoFrame);

    const refreshRaf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshRaf);
      window.cancelAnimationFrame(rafId);
      trigger.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      window.dispatchEvent(new CustomEvent('flatx-hero-video', { detail: { active: false } }));
    };
  }, []);

  const jumpToHero = () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const targetY = wrapper.offsetTop + wrapper.offsetHeight - window.innerHeight;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleSearch = ({
    location,
    office,
    mode,
  }: {
    location: string;
    office: string;
    mode: 'location' | 'office';
  }) => {
    const params = new URLSearchParams();
    if (mode === 'office' && office) {
      params.set('office', office);
    } else if (location) {
      params.set('q', location);
    }
    const qs = params.toString();
    navigate(qs ? `/listings?${qs}` : '/listings');
  };

  return (
    <div ref={wrapperRef} className="relative -mt-[78px] h-[280vh] bg-[#FAF1E6]">
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background Layer A: Scroll-Scrubbed Intro Video */}
        <div
          ref={videoBgRef}
          style={{ opacity: 1 }}
          className="absolute inset-0 z-10 bg-[#0B0B0C] pointer-events-none"
        >
          <video
            ref={videoRef}
            src="/assets/videos/hero_intro.mp4"
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#051320]/45 via-[#051320]/15 to-transparent"
          />

          {/* Top-Right Glowing Skip Button */}
          <button
            type="button"
            onClick={jumpToHero}
            className={`absolute top-24 right-6 sm:right-10 z-30 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#154E33] via-[#1B6B44] to-[#154E33] hover:from-[#185B3A] hover:to-[#228B57] border border-emerald-300/65 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shadow-[0_0_24px_rgba(34,197,94,0.65),0_0_48px_rgba(21,78,51,0.45)] transition-all cursor-pointer ${
              heroRevealed ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            <span>Explore Flats</span>
            <ArrowDown className="w-4 h-4 animate-pulse" />
          </button>

          {/* Compact Bottom-Left Scroll Cue */}
          <div className="absolute bottom-6 left-5 sm:left-8 z-30 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(5,19,32,0.18)] text-xs font-semibold text-[#154E33]">
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            <span ref={pctLabelRef}>Scroll to enter FlatX (0%)</span>
          </div>

          {/* Thin Bottom Video Progress Line */}
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-30">
            <div
              ref={progressBarRef}
              className="h-full bg-gradient-to-r from-[#185B3A] to-[#E3A857]"
              style={{ width: '0%' }}
            />
          </div>
        </div>

        {/* Background Layer B: Warm Cream Hero Backdrop + Ribbon + Blurred Leaves + Ocean Wave */}
        <div
          ref={heroBgRef}
          style={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[#FAF1E6] overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 620"
            fill="none"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <motion.path
              d="M-60 22 C 260 -15, 580 58, 760 175 C 910 272, 825 435, 655 372 C 510 318, 535 125, 695 88 C 865 48, 1085 115, 1490 285"
              stroke="#EAD4BE"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
            />
          </svg>

          <div className="absolute -bottom-24 -left-24 h-[380px] w-[380px] rounded-full bg-[#F0DBC6]/45 blur-3xl" />

          {/* Left Blurred Leaves (all screens) */}
          <motion.div
            animate={{ rotate: [0, 1.5, 0], y: [0, -4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="block absolute -left-8 bottom-0 w-28 sm:w-44 md:w-56 h-52 sm:h-72 md:h-88 opacity-55 sm:opacity-75 blur-[2.5px] sm:blur-[3px] origin-bottom-left select-none"
          >
            <svg viewBox="0 0 240 360" fill="none" className="w-full h-full">
              <defs>
                <linearGradient id="leafGradLeft" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2F4E22" />
                  <stop offset="55%" stopColor="#4F7337" />
                  <stop offset="100%" stopColor="#729652" />
                </linearGradient>
              </defs>
              <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
              <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#leafGradLeft)" />
              <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#leafGradLeft)" />
              <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#leafGradLeft)" />
              <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#leafGradLeft)" />
              <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#leafGradLeft)" />
              <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#leafGradLeft)" />
              <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#leafGradLeft)" />
              <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#leafGradLeft)" />
              <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#leafGradLeft)" />
              <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#leafGradLeft)" />
            </svg>
          </motion.div>

          {/* Right Blurred Leaves (all screens) */}
          <motion.div
            animate={{ rotate: [0, -1.5, 0], y: [0, 4, 0] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className="block absolute -right-8 bottom-0 w-28 sm:w-44 md:w-56 h-52 sm:h-72 md:h-88 opacity-55 sm:opacity-70 blur-[2.5px] sm:blur-[3px] origin-bottom-right select-none -scale-x-100"
          >
            <svg viewBox="0 0 240 360" fill="none" className="w-full h-full">
              <defs>
                <linearGradient id="leafGradRight" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2F4E22" />
                  <stop offset="55%" stopColor="#4F7337" />
                  <stop offset="100%" stopColor="#729652" />
                </linearGradient>
              </defs>
              <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
              <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#leafGradRight)" />
              <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#leafGradRight)" />
              <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#leafGradRight)" />
              <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#leafGradRight)" />
              <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#leafGradRight)" />
              <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#leafGradRight)" />
              <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#leafGradRight)" />
              <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#leafGradRight)" />
              <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#leafGradRight)" />
              <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#leafGradRight)" />
            </svg>
          </motion.div>

          {/* Animated Ocean Floating Wave Divider into White Section Below */}
          <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-14 overflow-hidden pointer-events-none">
            {/* Back subtle wave layer */}
            <motion.svg
              viewBox="0 0 2400 72"
              preserveAspectRatio="none"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="absolute bottom-0 left-0 w-[200%] h-full"
            >
              <path
                d="M0 34 Q 75 8, 150 34 T 300 34 T 450 34 T 600 34 T 750 34 T 900 34 T 1050 34 T 1200 34 T 1350 34 T 1500 34 T 1650 34 T 1800 34 T 1950 34 T 2100 34 T 2250 34 T 2400 34 L 2400 72 L 0 72 Z"
                fill="#FFFFFF"
                fillOpacity="0.5"
              />
            </motion.svg>

            {/* Front crisp white ocean wave */}
            <motion.svg
              viewBox="0 0 2400 72"
              preserveAspectRatio="none"
              animate={{ x: ['-50%', '0%'] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
              className="absolute bottom-0 left-0 w-[200%] h-full"
            >
              <path
                d="M0 40 Q 75 14, 150 40 T 300 40 T 450 40 T 600 40 T 750 40 T 900 40 T 1050 40 T 1200 40 T 1350 40 T 1500 40 T 1650 40 T 1800 40 T 1950 40 T 2100 40 T 2250 40 T 2400 40 L 2400 72 L 0 72 Z"
                fill="#FFFFFF"
              />
            </motion.svg>
          </div>
        </div>

        {/* Single Locked Foreground Grid (Match-Cut: zero jump, zero duplication!) */}
        <section className="relative z-20 w-full h-full pt-[88px] flex items-center">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-2 sm:pt-3 pb-4 lg:py-3">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Single Left Editorial Column — stays pixel-locked across transition */}
              <div className="lg:col-span-6 text-left">
                <h1
                  className={`font-display font-extrabold tracking-[-0.03em] leading-[1.08] text-[clamp(1.85rem,3.4vw,2.85rem)] transition-colors duration-300 ${
                    heroRevealed
                      ? 'text-[#0B1524]'
                      : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]'
                  }`}
                >
                  <span className="block">Find your Perfect</span>
                  <span className="inline-block mt-2 -rotate-[1.5deg] rounded-full bg-[#F3DFC9] px-3.5 sm:px-5 py-1.5 sm:py-2 shadow-[0_5px_0_rgba(11,21,36,0.12)]">
                    <span className="inline-block rounded-full border-2 border-dashed border-[#0B1524] px-3.5 sm:px-5 py-0.5 text-[#0B1524]">
                      Flat &amp; Flatmate
                    </span>
                  </span>
                </h1>

                <div className="mt-4 h-7 overflow-hidden max-w-xl">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={HERO_TAGLINES[taglineIndex]}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                      className={`text-base sm:text-lg font-medium transition-colors duration-300 ${
                        heroRevealed
                          ? 'text-[#475467]'
                          : 'text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]'
                      }`}
                    >
                      {HERO_TAGLINES[taglineIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <div className="mt-5 w-full max-w-2xl">
                  <SearchBar onSearch={handleSearch} glassy={!heroRevealed} />
                </div>

                <div
                  className={`mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold transition-colors duration-300 ${
                    heroRevealed
                      ? 'text-[#475467]'
                      : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 transition-colors duration-300 ${
                        heroRevealed ? 'text-[#046A28]' : 'text-emerald-300'
                      }`}
                    />
                    Direct owner &amp; tenant listings
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles
                      className={`w-3.5 h-3.5 transition-colors duration-300 ${
                        heroRevealed ? 'text-[#046A28]' : 'text-emerald-300'
                      }`}
                    />
                    Lifestyle-based matching
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 transition-colors duration-300 ${
                        heroRevealed ? 'text-[#046A28]' : 'text-emerald-300'
                      }`}
                    />
                    Zero brokerage
                  </span>
                </div>
              </div>

              {/* Right Column: House Silhouette Carousel fades in smoothly */}
              <div
                ref={rightCarouselRef}
                style={{ opacity: 0 }}
                className={`lg:col-span-6 relative flex justify-center lg:justify-center lg:-translate-x-4 ${
                  heroRevealed ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:inline-flex items-center gap-1.5 absolute left-0 lg:left-2 top-1/3 z-20 px-4 py-1.5 rounded-full bg-white border border-[#0B1524]/80 text-xs font-semibold text-[#0B1524] shadow-[0_6px_16px_rgba(11,21,36,0.1)]"
                >
                  <span>Vibe</span>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:inline-flex items-center gap-1.5 absolute right-0 lg:right-2 top-14 z-20 px-4 py-1.5 rounded-full bg-white border border-[#0B1524]/80 text-xs font-semibold text-[#0B1524] shadow-[0_6px_16px_rgba(11,21,36,0.1)]"
                >
                  <span>Memories</span>
                </motion.div>

                <AnimatedFlatVideo
                  featuredListing={featured}
                  onSelectListing={onSelectListing}
                  arched
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
