import { motion } from 'framer-motion';
import { TESTIMONIALS } from '../data/content';
import { ScrollReveal } from '../components/MotionPrimitives';
import { TestimonialCarousel } from '../components/ui/testimonial';

export function TestimonialsSection() {
  return (
    <section className="relative py-8 lg:py-10 bg-[#F7EEE5] border-b border-[#E6DDD3] overflow-hidden">
      {/* Left Side: Blurred Animated Botanical Leaves (all screens) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: [0, 1.8, 0], y: [0, -5, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none block absolute -left-6 bottom-0 w-28 sm:w-40 lg:w-56 xl:w-68 h-52 sm:h-68 lg:h-80 xl:h-96 opacity-50 lg:opacity-75 blur-[2.5px] lg:blur-[3px] origin-bottom-left select-none"
      >
        <svg viewBox="0 0 240 360" fill="none" className="w-full h-full">
          <defs>
            <linearGradient id="testLeafLeft" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2F4E22" />
              <stop offset="55%" stopColor="#4F7337" />
              <stop offset="100%" stopColor="#729652" />
            </linearGradient>
          </defs>
          <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
          <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#testLeafLeft)" />
          <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#testLeafLeft)" />
          <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#testLeafLeft)" />
          <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#testLeafLeft)" />
          <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#testLeafLeft)" />
          <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#testLeafLeft)" />
          <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#testLeafLeft)" />
          <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#testLeafLeft)" />
          <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#testLeafLeft)" />
          <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#testLeafLeft)" />
        </svg>
      </motion.div>

      {/* Right Side: Blurred Animated Botanical Leaves (all screens) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: [0, -1.8, 0], y: [0, -5, 0] }}
        transition={{ duration: 7.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none block absolute -right-6 bottom-0 w-28 sm:w-40 lg:w-56 xl:w-68 h-52 sm:h-68 lg:h-80 xl:h-96 opacity-50 lg:opacity-75 blur-[2.5px] lg:blur-[3px] origin-bottom-right select-none"
      >
        <svg viewBox="0 0 240 360" fill="none" className="w-full h-full -scale-x-100">
          <defs>
            <linearGradient id="testLeafRight" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2F4E22" />
              <stop offset="55%" stopColor="#4F7337" />
              <stop offset="100%" stopColor="#729652" />
            </linearGradient>
          </defs>
          <path d="M18 360 Q 55 210 135 55" stroke="#3D5D2B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 360 Q 32 230 75 105" stroke="#355224" strokeWidth="3" strokeLinecap="round" />
          <path d="M135 55 C 122 28, 138 10, 160 12 C 155 34, 148 48, 135 55 Z" fill="url(#testLeafRight)" />
          <path d="M118 88 C 142 66, 175 64, 198 76 C 172 90, 142 96, 118 88 Z" fill="url(#testLeafRight)" />
          <path d="M105 112 C 74 96, 48 106, 30 124 C 58 124, 84 122, 105 112 Z" fill="url(#testLeafRight)" />
          <path d="M96 140 C 128 118, 166 122, 194 142 C 162 150, 125 152, 96 140 Z" fill="url(#testLeafRight)" />
          <path d="M84 166 C 50 152, 24 166, 8 188 C 38 186, 65 180, 84 166 Z" fill="url(#testLeafRight)" />
          <path d="M76 196 C 110 176, 148 182, 176 204 C 144 210, 106 208, 76 196 Z" fill="url(#testLeafRight)" />
          <path d="M62 224 C 30 212, 10 228, -4 250 C 24 246, 46 238, 62 224 Z" fill="url(#testLeafRight)" />
          <path d="M56 254 C 92 238, 128 246, 152 268 C 120 272, 84 268, 56 254 Z" fill="url(#testLeafRight)" />
          <path d="M44 288 C 78 278, 112 288, 134 312 C 102 312, 70 304, 44 288 Z" fill="url(#testLeafRight)" />
          <path d="M75 105 C 62 74, 68 50, 84 36 C 88 60, 84 84, 75 105 Z" fill="url(#testLeafRight)" />
        </svg>
      </motion.div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <ScrollReveal className="text-center max-w-none mx-auto mb-4">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#051320] lg:whitespace-nowrap">
            What our users <span className="text-[#046A28]">say!</span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#475467] lg:whitespace-nowrap">
            Real experiences from flatmates and renters who found homes without brokerage.
          </p>
        </ScrollReveal>

        <TestimonialCarousel testimonials={TESTIMONIALS} />
      </div>
    </section>
  );
}
