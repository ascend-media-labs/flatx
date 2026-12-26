import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Film, Pause, Play, Sparkles } from 'lucide-react';
import { GENERATED_IMAGES, Listing } from '../data/listings';
import { EASE_OUT_EXPO, formatINR } from './MotionPrimitives';

interface TourScene {
  id: string;
  image: string;
  label: string;
  initialScale: number;
  targetScale: number;
  initialX: string;
  targetX: string;
  initialY: string;
  targetY: string;
}

const TOUR_SCENES: TourScene[] = [
  {
    id: 'living',
    image: GENERATED_IMAGES.hero,
    label: 'Sunlit Living & Balcony',
    initialScale: 1.04,
    targetScale: 1.14,
    initialX: '0%',
    targetX: '-2%',
    initialY: '0%',
    targetY: '-1.5%',
  },
  {
    id: 'bedroom',
    image: GENERATED_IMAGES.indiranagar,
    label: 'Master Suite · 100 Ft Rd',
    initialScale: 1.12,
    targetScale: 1.03,
    initialX: '-2%',
    targetX: '1.5%',
    initialY: '-1%',
    targetY: '0.5%',
  },
  {
    id: 'studio',
    image: GENERATED_IMAGES.koramangala,
    label: 'Designer Studio Lounge',
    initialScale: 1.03,
    targetScale: 1.13,
    initialX: '1.5%',
    targetX: '-2%',
    initialY: '1%',
    targetY: '-1.5%',
  },
  {
    id: 'gated',
    image: GENERATED_IMAGES.hsr,
    label: 'Gated Garden Residence',
    initialScale: 1.1,
    targetScale: 1.02,
    initialX: '2%',
    targetX: '-1%',
    initialY: '-1.5%',
    targetY: '1%',
  },
  {
    id: 'skyline',
    image: GENERATED_IMAGES.skyline,
    label: 'Evening Skyline Terrace',
    initialScale: 1.04,
    targetScale: 1.14,
    initialX: '-1.5%',
    targetX: '1.5%',
    initialY: '0.5%',
    targetY: '-1.5%',
  },
];

const SCENE_DURATION_MS = 4500;

interface AnimatedFlatVideoProps {
  featuredListing: Listing;
  onSelectListing: (listing: Listing) => void;
  arched?: boolean;
}

export function AnimatedFlatVideo({
  featuredListing,
  onSelectListing,
}: AnimatedFlatVideoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TOUR_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeIndex]);

  const currentScene = TOUR_SCENES[activeIndex];

  return (
    <div className="relative flex flex-col items-center">
      {/* Hidden SVG ClipPath matching the exact House + Chimney + Detached Roof + Doorway silhouette */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="flatx-house-clip" clipPathUnits="objectBoundingBox">
            {/* Detached Pitched Roof + Left Chimney */}
            <path d="M 0.50 0.02 L 0.98 0.46 L 0.92 0.52 L 0.50 0.13 L 0.08 0.52 L 0.02 0.46 L 0.18 0.31 L 0.18 0.11 L 0.28 0.11 L 0.28 0.22 Z" />
            {/* House Body with Rounded Bottom Corners & Doorway Cutout */}
            <path d="M 0.50 0.19 L 0.87 0.52 L 0.87 0.93 Q 0.87 0.97 0.82 0.97 L 0.62 0.97 L 0.62 0.78 Q 0.62 0.74 0.58 0.74 L 0.42 0.74 Q 0.38 0.74 0.38 0.78 L 0.38 0.97 L 0.18 0.97 Q 0.13 0.97 0.13 0.93 L 0.13 0.52 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* House-Shaped Carousel Container with soft drop-shadow */}
      <div className="relative w-full max-w-[480px] lg:max-w-[535px] aspect-square drop-shadow-[0_22px_42px_rgba(5,19,32,0.18)]">
        <div
          style={{
            clipPath: 'url(#flatx-house-clip)',
            WebkitClipPath: 'url(#flatx-house-clip)',
          }}
          className="relative w-full h-full bg-[#051320] overflow-hidden"
        >
          {/* Animated Ken Burns Carousel Images */}
          <AnimatePresence mode="sync">
            <motion.div
              key={currentScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeInOut' }}
              className="absolute inset-0 overflow-hidden"
            >
              <motion.img
                src={currentScene.image}
                alt={currentScene.label}
                initial={{
                  scale: currentScene.initialScale,
                  x: currentScene.initialX,
                  y: currentScene.initialY,
                }}
                animate={
                  isPlaying
                    ? {
                        scale: currentScene.targetScale,
                        x: currentScene.targetX,
                        y: currentScene.targetY,
                      }
                    : undefined
                }
                transition={{
                  duration: SCENE_DURATION_MS / 1000,
                  ease: 'linear',
                }}
                className="w-full h-full object-cover will-change-transform select-none"
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>

          {/* Subtle cinematic gradient for HUD contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#051320]/65 via-transparent to-[#051320]/35 pointer-events-none" />

          {/* Centered Scene Pill inside House Body (clear of roof edges) */}
          <div className="absolute top-[45%] left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#051320]/65 backdrop-blur-md border border-white/20 text-white text-[11px] font-medium shadow-sm whitespace-nowrap">
              <span className="relative flex h-2 w-2">
                {isPlaying && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <Film className="w-3 h-3 text-emerald-300" />
              <span className="font-bold uppercase tracking-wide text-[9px] text-emerald-200">
                Flat Tour
              </span>
              <span className="text-white/40">•</span>
              <span className="text-white/95">{currentScene.label}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause carousel' : 'Play carousel'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#051320]/65 hover:bg-[#051320]/85 backdrop-blur-md border border-white/20 text-white transition-colors cursor-pointer shrink-0"
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
            </button>
          </div>

          {/* Carousel Segment Dots above the Doorway */}
          <div className="absolute bottom-[29%] left-1/2 -translate-x-1/2 w-[56%] z-10 flex items-center gap-1.5">
            {TOUR_SCENES.map((scene, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View ${scene.label}`}
                  className="relative flex-1 h-1.5 rounded-full bg-white/30 overflow-hidden cursor-pointer hover:h-2 transition-all"
                >
                  {isPast && <div className="absolute inset-0 bg-white/90 rounded-full" />}
                  {isActive && (
                    <motion.div
                      key={`${scene.id}-${isPlaying ? 'play' : 'pause'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isPlaying ? 1 : 0.35 }}
                      transition={{
                        duration: isPlaying ? SCENE_DURATION_MS / 1000 : 0.3,
                        ease: 'linear',
                      }}
                      style={{ transformOrigin: 'left' }}
                      className="absolute inset-0 bg-emerald-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured Flat Card tucked cleanly below the House Silhouette */}
      <motion.button
        type="button"
        onClick={() => onSelectListing(featuredListing)}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
        className="-mt-4 relative z-20 w-full max-w-[400px] text-left bg-white/95 backdrop-blur-md border border-[#E6DDD3] rounded-2xl p-3 sm:p-3.5 shadow-[0_14px_34px_rgba(5,19,32,0.14)] hover:bg-white transition-colors group cursor-pointer"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#046A28] mb-0.5">
              <Sparkles className="w-3 h-3" />
              <span>Featured · {featuredListing.locality}</span>
            </div>
            <div className="font-display text-sm font-bold text-[#051320] truncate">
              {featuredListing.title}
            </div>
            <div className="text-xs text-[#606060] mt-0.5 tabular-nums">
              {formatINR(featuredListing.rent)}/mo · Deposit {formatINR(featuredListing.deposit)} ·{' '}
              {featuredListing.bhk}
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#046A28] text-white group-hover:bg-[#068232] group-hover:scale-105 transition-all shadow-sm">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </motion.button>
    </div>
  );
}
