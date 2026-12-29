import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Filter,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { GENERATED_IMAGES } from '../data/listings';

/** Stage 2: Realistic 3D Isometric Map-Based Searching */
export function Map3DStage() {
  const pins = [
    { name: 'Indiranagar', rent: '₹26.5k', x: '24%', y: '28%', delay: 0.12, floatDelay: 0 },
    { name: 'Koramangala', rent: '₹24k', x: '43%', y: '63%', delay: 0.24, floatDelay: 0.6 },
    { name: 'HSR Layout', rent: '₹21k', x: '75%', y: '47%', delay: 0.36, floatDelay: 1.2 },
    { name: 'Ecospace Hub', rent: '12 min', x: '71%', y: '19%', delay: 0.46, floatDelay: 0.3, isWork: true },
  ];

  // Real Bengaluru z=13 tiles covering Indiranagar, Koramangala, HSR Layout & Bellandur/Ecospace
  const tileGrid = [
    { x: 5862, y: 3797 },
    { x: 5863, y: 3797 },
    { x: 5864, y: 3797 },
    { x: 5862, y: 3798 },
    { x: 5863, y: 3798 },
    { x: 5864, y: 3798 },
  ];

  return (
    <div
      className="relative w-full h-full rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#E8E4DC] shadow-[0_18px_44px_rgba(5,19,32,0.12)] aspect-[4/3] sm:aspect-[16/10]"
      style={{ perspective: '950px' }}
    >
      {/* 3D Tilted Real Bengaluru Map Plane with Continuous 3D Isometric Motion */}
      <motion.div
        initial={{ rotateX: 28, rotateY: -5, rotateZ: -5, scale: 1.18, opacity: 0.75 }}
        animate={{
          rotateX: [25, 16, 25],
          rotateY: [-5, 5, -5],
          rotateZ: [-4, -1, -4],
          scale: [1.14, 1.19, 1.14],
          opacity: 1,
        }}
        transition={{
          rotateX: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          rotateY: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
          rotateZ: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          opacity: { duration: 0.6 },
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="absolute inset-0 bg-[#E8E4DC]"
      >
        {/* Real Cartographic Street Map Grid (3x2 Bengaluru Tiles) */}
        <div className="grid grid-cols-3 grid-rows-2 w-full h-full pointer-events-none select-none saturate-[0.92] contrast-[1.03]">
          {tileGrid.map((t) => (
            <img
              key={`${t.x}-${t.y}`}
              src={`https://mt1.google.com/vt/lyrs=m&x=${t.x}&y=${t.y}&z=13`}
              alt=""
              loading="eager"
              draggable={false}
              className="w-full h-full object-cover block"
            />
          ))}
        </div>

        {/* Subtle Premium Warm Depth Vignette */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#051320]/10 via-transparent to-[#FAF6F2]/15 pointer-events-none" />

        {/* Glowing Commute Route Arc & Radar Pulse Overlay */}
        <svg viewBox="0 0 600 380" fill="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="426" cy="74" r="28" fill="#154E33" opacity="0.14" />
          <circle cx="426" cy="74" r="28" stroke="#154E33" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
          <motion.path
            d="M148 110 Q 290 140 426 74"
            stroke="#154E33"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="7 7"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.2 }}
          />
          <circle cx="148" cy="110" r="6" fill="#154E33" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="426" cy="74" r="6" fill="#051320" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      </motion.div>

      {/* Floating 3D Locality Pins with Anchor Stems */}
      {pins.map((pin) => (
        <motion.div
          key={pin.name}
          initial={{ y: -36, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 190,
            damping: 18,
            delay: pin.delay,
          }}
          style={{ left: pin.x, top: pin.y }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: pin.floatDelay,
            }}
            className="flex flex-col items-center"
          >
            <div
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap shadow-[0_12px_26px_rgba(5,19,32,0.24)] border ${
                pin.isWork
                  ? 'bg-[#051320] text-white border-white/25'
                  : 'bg-[#154E33] text-white border-emerald-300/45'
              }`}
            >
              {pin.isWork ? (
                <Navigation className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300 shrink-0" />
              ) : (
                <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-300 shrink-0" />
              )}
              <span>{pin.name}</span>
              <span className="text-white/80 font-medium">· {pin.rent}</span>
            </div>
            <span
              className={`w-0.5 h-2.5 ${pin.isWork ? 'bg-[#051320]' : 'bg-[#154E33]'}`}
              aria-hidden="true"
            />
            <span
              className={`w-2 h-2 rounded-full border border-white shadow-xs ${
                pin.isWork ? 'bg-[#051320]' : 'bg-[#154E33]'
              }`}
              aria-hidden="true"
            />
          </motion.div>
        </motion.div>
      ))}

      {/* Bottom Floating Search Radius Pill */}
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.4 }}
        className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E6DDD3] shadow-md text-[11px] sm:text-xs"
      >
        <span className="font-semibold text-[#051320] truncate">
          Commute-First Map · Within 15 mins of Tech Parks
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF1] text-[#046A28] font-bold shrink-0 whitespace-nowrap">
          3D View
        </span>
      </motion.div>
    </div>
  );
}

/** Stage 3: Lifestyle Preference Filters (Visual Photo Cards with Drop-Down Effect) */
export function FiltersDropStage() {
  const filterCards = [
    {
      label: 'WFH Study Setup',
      tag: 'Quiet & Productive',
      image: GENERATED_IMAGES.koramangala,
      delay: 0.08,
    },
    {
      label: 'Pet & Balcony Friendly',
      tag: 'Open Green Living',
      image: GENERATED_IMAGES.hero,
      delay: 0.18,
    },
    {
      label: 'Chef-Ready Kitchen',
      tag: 'Veg / Non-Veg Sync',
      image: GENERATED_IMAGES.hsr,
      delay: 0.28,
    },
    {
      label: 'Evening Lounge Vibe',
      tag: 'Social & Chill',
      image: GENERATED_IMAGES.skyline,
      delay: 0.38,
    },
  ];

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#FAF4EE] shadow-[0_14px_36px_rgba(5,19,32,0.08)] aspect-[16/10] p-3.5 sm:p-4 grid grid-cols-2 gap-3">
      {filterCards.map((item) => (
        <motion.div
          key={item.label}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 180,
            damping: 18,
            delay: item.delay,
          }}
          className="relative rounded-xl overflow-hidden border border-white/80 shadow-[0_8px_20px_rgba(5,19,32,0.1)] group"
        >
          <img
            src={item.image}
            alt={item.label}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051320]/80 via-[#051320]/15 to-transparent" />
          <div className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#154E33]/90 backdrop-blur-sm text-[10px] font-semibold text-white">
            <Filter className="w-2.5 h-2.5" />
            <span>{item.tag}</span>
          </div>
          <div className="absolute bottom-2 left-2.5 right-2.5 text-xs font-bold text-white truncate">
            {item.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/** Stage 4: Verified Profiles (Visual Photo Collage with Drop-Down Effect) */
export function VerifiedProfilesStage() {
  const profiles = [
    {
      name: 'Verified Flatmate',
      locality: 'Indiranagar',
      backdrop: GENERATED_IMAGES.indiranagar,
      portrait: '/assets/images/how-it-works/discover.png',
      delay: 0.08,
    },
    {
      name: 'Verified Co-Living',
      locality: 'Koramangala',
      backdrop: GENERATED_IMAGES.whitefield,
      portrait: '/assets/images/how-it-works/match.png',
      delay: 0.2,
    },
    {
      name: 'Verified Owner',
      locality: 'HSR Layout',
      backdrop: GENERATED_IMAGES.hsr,
      portrait: '/assets/images/how-it-works/move.png',
      delay: 0.32,
    },
  ];

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#FAF4EE] shadow-[0_14px_36px_rgba(5,19,32,0.08)] aspect-[16/10] p-3.5 sm:p-4 grid grid-cols-3 gap-3">
      {profiles.map((p) => (
        <motion.div
          key={p.name}
          initial={{ y: -44, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 185, damping: 18, delay: p.delay }}
          className="relative rounded-xl overflow-hidden border border-white/80 shadow-[0_10px_24px_rgba(5,19,32,0.12)]"
        >
          <img
            src={p.backdrop}
            alt={p.locality}
            className="absolute inset-0 w-full h-full object-cover blur-[1.5px] scale-105 opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051320]/85 via-[#051320]/15 to-[#FAF1E6]/40" />
          <img
            src={p.portrait}
            alt={p.name}
            className="relative z-10 w-full h-[78%] object-contain object-bottom mx-auto pt-3"
          />
          <div className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#154E33] text-white text-[9px] font-bold shadow-xs">
            <ShieldCheck className="w-2.5 h-2.5 text-emerald-300" />
            <span>Verified</span>
          </div>
          <div className="absolute bottom-2 left-2 right-2 z-20 text-center">
            <div className="text-[11px] font-bold text-white truncate">{p.name}</div>
            <div className="text-[10px] text-emerald-200 truncate">{p.locality}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/** Stage 5: AI-Driven Algorithm Matching */
export function AiMatchStage() {
  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#0B1524] shadow-[0_14px_36px_rgba(5,19,32,0.14)] aspect-[16/10] p-5 sm:p-6 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI-Driven Algorithm Matching</span>
        </div>
        <span className="text-xs font-bold text-amber-300">96% Vibe Match</span>
      </div>

      {/* Connected Match Cards Dropping In */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-auto">
        <motion.div
          initial={{ y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170, damping: 18, delay: 0.1 }}
          className="rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 flex items-center gap-3"
        >
          <img
            src={GENERATED_IMAGES.indiranagar}
            alt="Indiranagar 2BHK"
            className="w-14 h-14 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">Indiranagar 2BHK</div>
            <div className="text-[11px] text-white/75">₹26,500/mo · Near Metro</div>
            <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
              <CheckCircle2 className="w-3 h-3" />
              <span>Zero Brokerage</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170, damping: 18, delay: 0.24 }}
          className="rounded-xl bg-[#154E33]/80 backdrop-blur-md border border-emerald-400/30 p-3.5 flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-emerald-200" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white">Rohan &amp; Ananya</div>
            <div className="text-[11px] text-emerald-100/85">Product Designer · Early Bird</div>
            <div className="mt-1 text-[10px] font-bold text-amber-300">
              96% Compatibility Score
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/70">
        <span>Smart ranking based on budget, commute &amp; daily routine</span>
        <span className="text-emerald-300 font-semibold">Instant Connect</span>
      </div>
    </div>
  );
}
