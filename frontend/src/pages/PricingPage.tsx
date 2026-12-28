import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, Info, Minus, ShieldCheck, Tag } from 'lucide-react';
import { PRICING_PLANS } from '../data/content';
import { PageTransition, ScrollReveal } from '../components/MotionPrimitives';

const COMPARISON_ROWS = [
  { feature: 'Browse listings & photo galleries', owner: true, free: true, pro: true },
  { feature: 'Post flats, rooms & replacements', owner: true, free: false, pro: false },
  { feature: 'Zero-brokerage direct model', owner: true, free: true, pro: true },
  { feature: 'Locality & lifestyle filters', owner: true, free: true, pro: true },
  { feature: 'Trial contacts upon signup', owner: false, free: true, pro: true },
  { feature: 'Unlimited direct contacts (30 days)', owner: false, free: false, pro: true },
  { feature: 'Commute distance check', owner: false, free: false, pro: true },
  { feature: 'AI-powered listing summaries', owner: false, free: false, pro: true },
  { feature: 'Early access & map-based search', owner: false, free: false, pro: true },
];

export function PricingPage() {
  const [couponApplied, setCouponApplied] = useState(false);

  return (
    <PageTransition className="bg-[#F7EEE5]/55 pb-24">
      <section className="bg-white border-b border-[#E6DDD3]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-16 lg:py-20 text-center">
          <p className="text-sm font-medium text-[#046A28] mb-3">Pricing</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#051320]">
            Simple, zero-brokerage plans
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#475467] leading-relaxed">
            Posting a property is always free for landlords and outgoing tenants. Renters can browse freely and upgrade when ready for unlimited direct contacts.
          </p>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-14">
        {/* Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_PLANS.map((plan, idx) =>
            plan.highlight ? (
              <ScrollReveal
                key={plan.id}
                delay={idx * 0.08}
                className="rounded-3xl p-6 sm:p-7 flex flex-col bg-[#FAF1E6] border border-[#E6DDD3] shadow-[0_20px_50px_rgba(5,19,32,0.1)]"
              >
                {/* Top Header: FlatX + Pro Pill */}
                <div className="flex items-center gap-2.5 mb-4">
                  <img
                    src="/assets/images/flatx_logo.png"
                    alt="FlatX"
                    className="h-6 w-auto object-contain mix-blend-multiply"
                  />
                  <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-[#232528] to-[#111214] text-[#F5B942] text-xs font-bold shadow-xs">
                    Pro
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#051320] leading-snug">
                  Find a place you&rsquo;ll actually move into!
                </h2>
                <p className="text-xs text-[#667085] mt-1">
                  Used by serious renters across Bangalore
                </p>

                <Link
                  to="/login"
                  className="mt-3 text-xs font-semibold text-[#154E33] underline underline-offset-4 hover:text-[#046A28] w-fit"
                >
                  Sign up to start Free Trial
                </Link>

                {/* Interactive Apply Coupon 20% Bar */}
                <button
                  type="button"
                  onClick={() => setCouponApplied((prev) => !prev)}
                  className="mt-4 w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white border border-[#E6DDD3] hover:border-[#046A28]/40 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#051320]">
                    <span className="w-6 h-6 rounded-full bg-[#FAF1E6] flex items-center justify-center">
                      <Tag className="w-3.5 h-3.5 text-[#051320]" />
                    </span>
                    <span>{couponApplied ? 'Coupon Applied (FLATX20)' : 'Apply Coupon'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#154E33] text-white text-[10px] font-bold">
                      20%
                    </span>
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-[#475467] transition-transform ${
                      couponApplied ? 'rotate-90 text-[#046A28]' : ''
                    }`}
                  />
                </button>

                {/* Inner Dark Card with Warm Peach Offset Shadow */}
                <div className="mt-4 flex-1 flex flex-col rounded-2xl bg-[#2B2D2F] text-white p-5 sm:p-6 shadow-[5px_6px_0_#F2C79B]">
                  <div className="text-xs font-bold text-[#F5B942]">
                    FlatX Full Access
                  </div>

                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums">
                      {couponApplied ? '₹1,199' : '₹1,499'}
                    </span>
                    {couponApplied && (
                      <span className="text-sm text-white/50 line-through tabular-nums">
                        ₹1,499
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-white/90 mt-1">
                    Unrestricted Access for 30 Days
                  </div>

                  {/* 2-Column Checklist matching exact reference */}
                  <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-white/90 flex-1">
                    {[
                      'Unlimited contacts',
                      'No Brokerage',
                      'Commute distance check',
                      'Early access to listings',
                      'AI summaries',
                      'Map Based search',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-white/80 shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/listings"
                    className="mt-6 inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-white hover:bg-[#F7FAFC] text-[#154E33] text-xs sm:text-sm font-bold shadow-[3px_4px_0_#10B981] transition-all"
                  >
                    Unlock Full Access
                  </Link>
                </div>

                {/* Razorpay Footer */}
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#154E33]" />
                  <span>Secured payments via Razorpay</span>
                </div>
              </ScrollReveal>
            ) : (
              <ScrollReveal
                key={plan.id}
                delay={idx * 0.08}
                className="rounded-2xl p-8 flex flex-col border bg-white text-[#051320] border-[#E6DDD3]"
              >
                <div className="mb-6">
                  <h2 className="font-display text-xl font-bold">{plan.name}</h2>
                  <p className="text-sm mt-1.5 text-[#475467]">{plan.subtitle}</p>
                </div>

                <div className="pb-6 mb-6 border-b border-current/10">
                  <div className="font-display text-4xl font-bold tabular-nums">
                    {plan.priceLabel}
                  </div>
                  <div className="text-xs mt-1.5 text-[#667085]">{plan.periodLabel}</div>
                </div>

                <ul className="space-y-3.5 text-sm flex-1 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 shrink-0 mt-0.5 text-[#046A28]"
                        strokeWidth={2.2}
                      />
                      <span className="text-[#475467]">{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={plan.ctaTarget}
                  className="inline-flex items-center justify-center w-full py-3 px-4 rounded-lg text-sm font-semibold transition-colors bg-[#046A28] text-white hover:bg-[#068232]"
                >
                  {plan.ctaLabel}
                </Link>
              </ScrollReveal>
            )
          )}
        </div>

        {/* Transparent Frontend Notice */}
        <ScrollReveal className="mt-8 rounded-xl border border-[#A7E8BC] bg-[#ECFDF1] p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#046A28] shrink-0 mt-0.5" />
          <p className="text-sm text-[#034F1E] leading-relaxed">
            This redesign operates in static frontend mode to showcase the exact FlatX pricing structure and UX. Live checkout (processed via Razorpay on the production platform), coupon validation, and subscription activation require backend integration and are intentionally not simulated here.
          </p>
        </ScrollReveal>

        {/* Plan Comparison Table */}
        <ScrollReveal className="mt-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#051320] mb-6">
            Plan Comparison
          </h2>
          <div className="bg-white border border-[#E6DDD3] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead>
                <tr className="border-b border-[#E6DDD3] bg-[#F7EEE5]/55">
                  <th className="py-4 px-6 font-display font-semibold text-[#051320]">Feature</th>
                  <th className="py-4 px-4 font-display font-semibold text-[#051320] text-center">
                    Owners &amp; Listers
                  </th>
                  <th className="py-4 px-4 font-display font-semibold text-[#051320] text-center">
                    Free Trial
                  </th>
                  <th className="py-4 px-4 font-display font-semibold text-[#046A28] text-center">
                    Pro (₹1,499)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F4F7]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-4 px-6 text-[#475467]">{row.feature}</td>
                    {[row.owner, row.free, row.pro].map((enabled, i) => (
                      <td key={i} className="py-4 px-4 text-center">
                        {enabled ? (
                          <Check className="w-4 h-4 text-[#046A28] mx-auto" strokeWidth={2.2} />
                        ) : (
                          <Minus className="w-4 h-4 text-[#D0D5DD] mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#667085] mt-4">
            Per FlatX terms, platform fees and paid subscription tiers are generally non-refundable and non-transferable unless required by law.
          </p>
        </ScrollReveal>
      </div>
    </PageTransition>
  );
}
