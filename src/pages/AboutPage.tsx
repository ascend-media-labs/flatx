import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ABOUT_CONTENT } from '../data/content';
import { CITIES, GENERATED_IMAGES } from '../data/listings';
import { PageTransition, SafeImage, ScrollReveal } from '../components/MotionPrimitives';

export function AboutPage() {
  return (
    <PageTransition className="bg-[#F7EEE5]/55">
      {/* Editorial Hero */}
      <section className="bg-white border-b border-[#E6DDD3]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#046A28]">About FlatX</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#051320] leading-[1.08]">
              Fixing a rental market built around middlemen
            </h1>
            <p className="text-base sm:text-lg text-[#475467] leading-relaxed max-w-xl">
              {ABOUT_CONTENT.intro}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#F2F4F7]">
              <SafeImage
                src={GENERATED_IMAGES.hero}
                alt="Bright sunlit Bengaluru home representing FlatX direct living"
                fallbackTitle="FlatX Homes"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why We Built This */}
      <section className="py-20 lg:py-24 border-b border-[#E6DDD3]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <ScrollReveal className="lg:col-span-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#051320]">
              Why We Built This
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="lg:col-span-8 space-y-5 text-base text-[#475467] leading-relaxed max-w-2xl">
            {ABOUT_CONTENT.whyWeBuiltThis.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}

            <div className="pt-4 mt-6 border-t border-[#E6DDD3] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-medium text-[#667085] mb-1">Typical brokerage cost</div>
                <div className="font-display text-2xl font-bold text-[#051320] tabular-nums">
                  ₹25,000 – ₹50,000
                </div>
                <p className="text-xs text-[#667085] mt-1">
                  Extra fee on a ₹25,000/month Bengaluru flat
                </p>
              </div>
              <div>
                <div className="text-xs font-medium text-[#667085] mb-1">FlatX brokerage fee</div>
                <div className="font-display text-2xl font-bold text-[#046A28] tabular-nums">
                  ₹0
                </div>
                <p className="text-xs text-[#667085] mt-1">
                  Direct owner &amp; existing tenant connections
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* What Makes FlatX Different */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E6DDD3]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <ScrollReveal className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#051320]">
              What Makes FlatX Different
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ABOUT_CONTENT.pillars.map((pillar, idx) => (
              <ScrollReveal
                key={pillar.index}
                delay={idx * 0.08}
                className="p-7 rounded-2xl border border-[#E6DDD3] bg-[#F7EEE5]/55 flex flex-col"
              >
                <div className="text-xs font-semibold text-[#046A28] tabular-nums mb-3">
                  {pillar.index}
                </div>
                <h3 className="font-display text-xl font-bold text-[#051320] mb-3">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#475467] leading-relaxed">{pillar.body}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Expansion */}
      <section className="py-20 lg:py-24">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <ScrollReveal className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#051320]">
              Mission &amp; City Expansion
            </h2>
            <p className="text-base text-[#475467] leading-relaxed">{ABOUT_CONTENT.mission}</p>
            <p className="text-sm text-[#667085] pt-2">
              Registered office: {ABOUT_CONTENT.officeAddress}
            </p>
            <div className="pt-4">
              <Link
                to="/listings"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#046A28] hover:bg-[#068232] rounded-lg transition-colors"
              >
                <span>Browse Demo Listings</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E6DDD3] bg-white divide-y divide-[#E4E7EC]">
              {CITIES.map((city) => (
                <div
                  key={city.slug}
                  className="px-6 py-4 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <div className="font-display font-bold text-[#051320]">{city.name}</div>
                    <div className="text-xs text-[#667085] mt-0.5">{city.tagline}</div>
                  </div>
                  <span className="text-xs font-medium text-[#475467] shrink-0">
                    {city.status}
                  </span>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PageTransition>
  );
}
