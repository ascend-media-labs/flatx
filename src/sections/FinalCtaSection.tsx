import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';

export function FinalCtaSection() {
  return (
    <section className="py-8 lg:py-10 bg-[#F7EEE5] border-b border-[#E6DDD3]">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <ScrollReveal className="relative rounded-3xl overflow-hidden bg-[#051320] min-h-[380px] flex items-center shadow-[0_24px_60px_rgba(5,19,32,0.16)]">
          <video
            src="/assets/videos/cta_footer.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-label="Modern Bengaluru gated community entrance"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051320]/92 via-[#051320]/75 to-[#046A28]/35" />

          <div className="relative z-10 p-8 sm:p-12 lg:p-14 max-w-none">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-[1.15] lg:whitespace-nowrap">
              Find your Perfect Flat &amp; Flatmate Today!
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed lg:whitespace-nowrap">
              No broker, No BS. Real people, Real homes. Explore direct demo listings or review FlatX plans.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/listings"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#046A28] hover:bg-[#068232] rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All Listings</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-[#051320] bg-[#F0DBC6] hover:bg-white rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
