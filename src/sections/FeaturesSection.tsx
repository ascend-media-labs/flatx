import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Filter,
  Home,
  MapPinned,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { EASE_OUT_EXPO, ScrollReveal } from '../components/MotionPrimitives';
import { FurnishingDropRoom } from '../components/FurnishingDropRoom';
import {
  AiMatchStage,
  FiltersDropStage,
  Map3DStage,
  VerifiedProfilesStage,
} from '../components/FeatureShowcaseStages';

gsap.registerPlugin(ScrollTrigger);

const FEATURE_STAGES = [
  {
    id: 'broker-free',
    pill: '01 · Broker Free',
    eyebrow: '01 · DIRECT HOMES',
    title: 'Broker Free Experience',
    description:
      'Direct listings from property owners and outgoing tenants — zero brokerage.',
    icon: Home,
  },
  {
    id: 'map',
    pill: '02 · Map Search',
    eyebrow: '02 · COMMUTE FIRST',
    title: 'Map-Based Searching',
    description:
      'Explore neighbourhoods in 3D by commute time to your tech park or metro.',
    icon: MapPinned,
  },
  {
    id: 'filters',
    pill: '03 · Filters',
    eyebrow: '03 · CUSTOM VIBE',
    title: 'Lifestyle Preference Filters',
    description:
      'Filter flatmates by food habits, smoking rules, pets, and work schedules.',
    icon: Filter,
  },
  {
    id: 'verified',
    pill: '04 · Verified',
    eyebrow: '04 · TRUSTED ACCESS',
    title: 'Verified Profiles',
    description:
      'Phone and ID screened owners and flatmates so every visit feels safe.',
    icon: ShieldCheck,
  },
  {
    id: 'ai',
    pill: '05 · AI Match',
    eyebrow: '05 · SMART PAIRING',
    title: 'AI-Driven Algorithm Matching',
    description:
      'Smart compatibility scoring connects you with your ideal flatmate faster.',
    icon: Sparkles,
  },
];

export function FeaturesSection() {
  const scrollWrapperRef = useRef<HTMLDivElement>(null);
  const lastStageRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const wrapper = scrollWrapperRef.current;
    if (!wrapper) return;

    const trigger = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top 15%',
      end: 'bottom 85%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        let next = 0;
        if (p >= 0.8) next = 4;
        else if (p >= 0.6) next = 3;
        else if (p >= 0.4) next = 2;
        else if (p >= 0.2) next = 1;

        if (next !== lastStageRef.current) {
          lastStageRef.current = next;
          setActiveStage(next);
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const current = FEATURE_STAGES[activeStage];
  const ActiveIcon = current.icon;

  return (
    <section className="py-8 lg:py-10 bg-white border-b border-[#E6DDD3]">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <ScrollReveal className="text-center max-w-none mx-auto mb-7 lg:mb-8">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#051320] lg:whitespace-nowrap">
            Features{' '}
            <span className="text-[#046A28]">
              Experience the new way of living
            </span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#475467] lg:whitespace-nowrap">
            Built around real flatmate compatibility, commute clarity, and zero brokerage.
          </p>
        </ScrollReveal>

        {/* Scroll-Driven Multi-Stage Showcase Card (works on all devices: mobile, tablet, desktop) */}
        <div ref={scrollWrapperRef} className="relative h-[220vh] sm:h-[240vh]">
          <div className="sticky top-20 sm:top-24 rounded-3xl bg-[#F7EEE5] border border-[#E6DDD3] p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 items-center">
              {/* Left Column: Stage Details + Interactive Stage Pills */}
              <div className="lg:col-span-6 space-y-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    className="space-y-3"
                  >
                    <div className="text-xs font-bold uppercase tracking-widest text-[#046A28]">
                      {current.eyebrow}
                    </div>
                    <div
                      className="flex items-center gap-4"
                      style={{ perspective: '700px' }}
                    >
                      <motion.div
                        animate={{
                          y: [0, -6, 0],
                          rotateY: [-10, 10, -10],
                          rotateX: [6, -6, 6],
                        }}
                        transition={{
                          duration: 4.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#154E33] via-[#1E6D46] to-[#0B2E1C] text-white border border-emerald-300/35 shadow-[0_14px_28px_rgba(21,78,51,0.32),inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center shrink-0"
                      >
                        <ActiveIcon className="w-6 h-6 drop-shadow-sm" strokeWidth={2} />
                      </motion.div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#051320] leading-tight">
                        {current.title}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-[#475467] leading-relaxed">
                      {current.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Stage Selector Pills */}
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  {FEATURE_STAGES.map((stage, idx) => (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        activeStage === idx
                          ? 'bg-[#154E33] text-white shadow-sm'
                          : 'bg-white/80 text-[#475467] hover:bg-white hover:text-[#051320] border border-[#E6DDD3]'
                      }`}
                    >
                      {stage.pill}
                    </button>
                  ))}
                </div>

                <Link
                  to="/about"
                  className="pt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#046A28] hover:text-[#068232] transition-colors group"
                >
                  <span>Read why we built FlatX</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Right Column: Same Card Slot Swiping Up One by One on Scroll */}
              <div className="lg:col-span-6 overflow-hidden rounded-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ y: 42, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -42, opacity: 0 }}
                    transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                  >
                    {activeStage === 0 && <FurnishingDropRoom />}
                    {activeStage === 1 && <Map3DStage />}
                    {activeStage === 2 && <FiltersDropStage />}
                    {activeStage === 3 && <VerifiedProfilesStage />}
                    {activeStage === 4 && <AiMatchStage />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
