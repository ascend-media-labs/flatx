import { useRef } from 'react';
import { motion, MotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ScrollReveal } from '../components/MotionPrimitives';

interface StepItem {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  imageSide: 'left' | 'right';
  range: [number, number];
}

const STEPS: StepItem[] = [
  {
    id: 'discover',
    title: 'Discover',
    description:
      'Browse verified flats and flatmates based on your vibe, budget, and location.',
    image: '/assets/images/how-it-works/discover.png',
    alt: 'Person looking through telescope to discover flats and flatmates',
    imageSide: 'left',
    range: [0.02, 0.3],
  },
  {
    id: 'match',
    title: 'Match',
    description:
      'Our smart matching algorithm connects you with compatible flatmates',
    image: '/assets/images/how-it-works/match.png',
    alt: 'Two compatible flatmates shaking hands',
    imageSide: 'right',
    range: [0.32, 0.62],
  },
  {
    id: 'move',
    title: 'Move',
    description:
      'Connect with your perfect match and start your flatmate journey together',
    image: '/assets/images/how-it-works/move.png',
    alt: 'Person carrying moving boxes into their new flat',
    imageSide: 'left',
    range: [0.64, 0.92],
  },
];

interface TimelineStepRowProps {
  step: StepItem;
  index: number;
  scrollYProgress: MotionValue<number>;
}

function TimelineStepRow({ step, index, scrollYProgress }: TimelineStepRowProps) {
  const isImageLeft = step.imageSide === 'left';
  const [start, end] = step.range;

  // Scroll-scrubbed 3D slide-in synchronized with the 3D stem line
  const opacity = useTransform(scrollYProgress, [start, end], [0.15, 1]);
  const imageX = useTransform(
    scrollYProgress,
    [start, end],
    [isImageLeft ? -90 : 90, 0]
  );
  const imageRotateY = useTransform(
    scrollYProgress,
    [start, end],
    [isImageLeft ? 24 : -24, 0]
  );
  const cardX = useTransform(
    scrollYProgress,
    [start, end],
    [isImageLeft ? 90 : -90, 0]
  );
  const cardRotateY = useTransform(
    scrollYProgress,
    [start, end],
    [isImageLeft ? -20 : 20, 0]
  );
  const scale = useTransform(scrollYProgress, [start, end], [0.88, 1]);
  const leafScale = useTransform(scrollYProgress, [start, start + 0.14], [0.2, 1]);
  const leafRotate = useTransform(
    scrollYProgress,
    [start, start + 0.16],
    [isImageLeft ? -35 : 35, 0]
  );

  const imageBlock = (
    <motion.div
      style={{
        opacity,
        x: imageX,
        rotateY: imageRotateY,
        scale,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
      whileHover={{
        rotateY: isImageLeft ? 7 : -7,
        rotateX: -4,
        scale: 1.03,
      }}
      className={`flex justify-center will-change-transform ${
        isImageLeft ? 'justify-end pr-3 sm:pr-6 md:pr-12' : 'justify-start pl-3 sm:pl-6 md:pl-12'
      }`}
    >
      <img
        src={step.image}
        alt={step.alt}
        className="w-28 sm:w-40 md:w-56 h-auto object-contain select-none"
        draggable={false}
      />
    </motion.div>
  );

  const cardBlock = (
    <motion.div
      style={{
        opacity,
        x: cardX,
        rotateY: cardRotateY,
        scale,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
      whileHover={{
        y: -4,
        rotateX: 4,
        rotateY: isImageLeft ? -5 : 5,
      }}
      className={`flex justify-center will-change-transform ${
        isImageLeft ? 'justify-start pl-3 sm:pl-6 md:pl-12' : 'justify-end pr-3 sm:pr-6 md:pr-12'
      }`}
    >
      <div className="w-full max-w-[335px] rounded-xl sm:rounded-2xl bg-[#F2E9DF] border border-[#051320]/10 px-3 sm:px-6 py-3 sm:py-6 shadow-[2px_3px_0_#051320] sm:shadow-[3px_4px_0_#051320] transition-shadow hover:shadow-[5px_7px_0_#051320]">
        <h3 className="font-display text-sm sm:text-lg md:text-xl font-bold text-[#051320]">
          {step.title}
        </h3>
        <p className="mt-1 sm:mt-2 text-[11px] sm:text-xs md:text-sm text-[#475467] leading-snug sm:leading-relaxed">
          {step.description}
        </p>
      </div>
    </motion.div>
  );

  return (
    <div className="relative grid grid-cols-2 items-center gap-0">
      {/* Center 3D Sprouting Leaf Node synced to stem (all devices) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: leafScale, rotate: leafRotate, opacity }}
        className="flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 items-center justify-center drop-shadow-[0_6px_10px_rgba(5,19,32,0.28)]"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={`w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 ${index % 2 === 1 ? '-scale-x-100' : ''}`}
        >
          <defs>
            <linearGradient id={`leafNodeGrad-${step.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0E3B25" />
              <stop offset="55%" stopColor="#247A4E" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
          <path
            d="M24 38 C 12 32, 8 18, 22 6 C 36 14, 38 28, 24 38 Z"
            fill={`url(#leafNodeGrad-${step.id})`}
            stroke="#0A2B1B"
            strokeWidth="1.2"
          />
          <path
            d="M24 36 C 32 34, 40 28, 41 19 C 33 20, 26 26, 24 36 Z"
            fill="#1E6B44"
            stroke="#0A2B1B"
            strokeWidth="1"
          />
          <path
            d="M24 37 Q 23 22 22 10"
            stroke="#A7F3D0"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>
      </motion.div>

      {isImageLeft ? (
        <>
          <div>{imageBlock}</div>
          <div>{cardBlock}</div>
        </>
      ) : (
        <>
          <div>{cardBlock}</div>
          <div>{imageBlock}</div>
        </>
      )}
    </div>
  );
}

export function HowItWorksSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 82%', 'end 68%'],
  });

  // Spring-damped progress eliminates discrete scroll-tick flicker
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.0005,
  });

  const lineProgress = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <section
      id="how-it-works"
      className="relative py-8 lg:py-10 bg-[#FAF4EE] border-b border-[#E6DDD3] scroll-mt-16 overflow-hidden"
    >
      {/* Subtle architectural sketch lines in background */}
      <svg
        viewBox="0 0 1200 600"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
      >
        <path
          d="M-40 160 C 120 110, 180 260, 80 310 C -20 360, 140 460, 260 400"
          stroke="#E5D5C5"
          strokeWidth="1.5"
        />
        <path
          d="M920 80 L 980 140 L 1060 95 L 1140 175"
          stroke="#E5D5C5"
          strokeWidth="1.5"
        />
      </svg>

      {/* Left Side: Blurred Animated Botanical Leaves (visible on all screens) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: [0, 1.8, 0], y: [0, -6, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none block absolute -left-6 bottom-0 w-28 sm:w-44 lg:w-64 xl:w-80 h-56 sm:h-72 lg:h-[420px] xl:h-[500px] opacity-55 lg:opacity-80 blur-[2.5px] lg:blur-[3px] origin-bottom-left select-none"
      >
        <svg viewBox="0 0 240 360" fill="none" className="w-full h-full">
          <defs>
            <linearGradient id="hiwLeafLeft" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2F4E22" />
              <stop offset="55%" stopColor="#4F7337" />
              <stop offset="100%" stopColor="#729652" />
            </linearGradient>
          </defs>
          <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
          <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#hiwLeafLeft)" />
          <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#hiwLeafLeft)" />
          <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#hiwLeafLeft)" />
          <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#hiwLeafLeft)" />
          <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#hiwLeafLeft)" />
          <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#hiwLeafLeft)" />
          <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#hiwLeafLeft)" />
          <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#hiwLeafLeft)" />
          <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#hiwLeafLeft)" />
          <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#hiwLeafLeft)" />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -10, 0], rotateX: [0, 12, 0], rotateY: [0, -14, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none hidden xl:block absolute left-10 top-32 w-14 h-14 rounded-2xl bg-gradient-to-br from-white/80 to-[#EAD4BE]/60 backdrop-blur-md border border-white/90 shadow-[0_14px_30px_rgba(5,19,32,0.08)]"
      />

      {/* Right Side: Blurred Animated Botanical Leaves (visible on all screens) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: [0, -1.8, 0], y: [0, -6, 0] }}
        transition={{ duration: 7.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none block absolute -right-6 bottom-0 w-28 sm:w-44 lg:w-64 xl:w-80 h-56 sm:h-72 lg:h-[420px] xl:h-[500px] opacity-55 lg:opacity-80 blur-[2.5px] lg:blur-[3px] origin-bottom-right select-none"
      >
        <svg viewBox="0 0 240 360" fill="none" className="w-full h-full -scale-x-100">
          <defs>
            <linearGradient id="hiwLeafRight" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2F4E22" />
              <stop offset="55%" stopColor="#4F7337" />
              <stop offset="100%" stopColor="#729652" />
            </linearGradient>
          </defs>
          <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
          <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#hiwLeafRight)" />
          <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#hiwLeafRight)" />
          <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#hiwLeafRight)" />
          <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#hiwLeafRight)" />
          <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#hiwLeafRight)" />
          <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#hiwLeafRight)" />
          <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#hiwLeafRight)" />
          <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#hiwLeafRight)" />
          <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#hiwLeafRight)" />
          <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#hiwLeafRight)" />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 10, 0], rotate: [0, 18, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none hidden xl:block absolute right-12 bottom-28 w-16 h-16 rounded-full border-[6px] border-[#154E33]/20 bg-white/40 backdrop-blur-sm shadow-[0_14px_30px_rgba(21,78,51,0.1)]"
      />

      <div className="relative w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <ScrollReveal className="text-center max-w-none mx-auto mb-7 lg:mb-9">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#051320] lg:whitespace-nowrap">
            How it{' '}
            <span className="relative inline-block text-[#046A28]">
              works?
              <span
                aria-hidden="true"
                className="block h-1 w-full rounded-full bg-[#046A28]/35 mt-0.5"
              />
            </span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#475467] lg:whitespace-nowrap">
            Discover, Match, and Move in three simple steps without broker hassle.
          </p>
        </ScrollReveal>

        {/* 3D Perspective Alternating Zigzag Timeline */}
        <div
          ref={containerRef}
          className="relative max-w-4xl mx-auto"
          style={{ perspective: '1200px' }}
        >
          {/* 3D Botanical Plant Stem Scroll-Drawn Connector (all devices) */}
          <svg
            viewBox="0 0 100 600"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none block absolute left-1/2 -translate-x-1/2 top-10 sm:top-14 bottom-10 sm:bottom-14 w-12 sm:w-20 md:w-24 h-[calc(100%-5rem)] sm:h-[calc(100%-7rem)] overflow-visible"
          >
            <defs>
              <linearGradient id="stem3dGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D3B24" />
                <stop offset="45%" stopColor="#22764B" />
                <stop offset="100%" stopColor="#0B2E1C" />
              </linearGradient>
            </defs>

            <path
              d="M50 0 C 92 75, 8 150, 50 230 C 92 310, 8 385, 50 465 C 82 520, 22 565, 50 600"
              stroke="#154E33"
              strokeOpacity="0.12"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* GPU-friendly cast shadow path (avoids SVG filter re-rasterization flicker) */}
            <motion.path
              d="M52.5 4 C 94.5 79, 10.5 154, 52.5 234 C 94.5 314, 10.5 389, 52.5 469 C 84.5 524, 24.5 569, 52.5 604"
              stroke="#051320"
              strokeOpacity="0.16"
              strokeWidth="9"
              strokeLinecap="round"
              style={{ pathLength: lineProgress }}
            />

            <motion.path
              d="M50 0 C 92 75, 8 150, 50 230 C 92 310, 8 385, 50 465 C 82 520, 22 565, 50 600"
              stroke="url(#stem3dGrad)"
              strokeWidth="7.5"
              strokeLinecap="round"
              style={{ pathLength: lineProgress }}
            />

            <motion.path
              d="M48.5 0 C 90.5 75, 6.5 150, 48.5 230 C 90.5 310, 6.5 385, 48.5 465 C 80.5 520, 20.5 565, 48.5 600"
              stroke="#86EFAC"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ pathLength: lineProgress }}
            />
          </svg>

          <div className="space-y-10 md:space-y-8">
            {STEPS.map((step, idx) => (
              <TimelineStepRow
                key={step.id}
                step={step}
                index={idx}
                scrollYProgress={smoothProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
