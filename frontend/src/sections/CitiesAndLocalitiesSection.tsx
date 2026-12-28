import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  BENGALURU_LOCALITIES,
  CITIES,
  PROPERTY_CATEGORIES,
} from '../data/listings';
import { ScrollReveal } from '../components/MotionPrimitives';

export function CitiesAndLocalitiesSection() {
  return (
    <section className="py-8 lg:py-10 bg-white border-b border-[#E6DDD3]">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <ScrollReveal className="max-w-none mb-7">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#051320] lg:whitespace-nowrap">
            Property Options in{' '}
            <span className="text-[#046A28]">Top Cities</span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#475467] xl:whitespace-nowrap">
            Active across Bengaluru’s major residential and tech neighbourhoods, with structured expansion categories in five more Indian metros.
          </p>
        </ScrollReveal>

        {/* 6 City cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {CITIES.map((city, idx) => (
            <ScrollReveal key={city.slug} delay={idx * 0.05}>
              <Link
                to={`/listings?city=${encodeURIComponent(city.name)}`}
                className="group relative flex flex-col justify-between p-6 rounded-2xl border border-[#E6DDD3] bg-[#FCF9F6] hover:bg-white hover:border-[#046A28] hover:shadow-[0_12px_28px_rgba(5,19,32,0.06)] transition-all overflow-hidden min-h-[164px]"
              >
                <svg
                  viewBox="0 0 180 60"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 bottom-1 w-40 h-14 text-[#051320]/[0.06] group-hover:text-[#046A28]/[0.16] transition-colors"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M10 56V32h22v24M38 56V16h26v40M70 56V26h20v30M96 56V10h24v46M126 56V24h22v32M154 56V36h18v20" />
                </svg>

                <div className="flex items-start justify-between gap-4 relative z-10">
                  <div>
                    <div className="text-xs font-medium text-[#606060] mb-1">
                      {city.status} · {city.sampleCount}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#051320] group-hover:text-[#046A28] transition-colors">
                      {city.name}
                    </h3>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#606060] group-hover:text-[#046A28] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                </div>

                <div className="mt-5 relative z-10">
                  <p className="text-sm text-[#475467] leading-snug max-w-[260px]">
                    {city.tagline}
                  </p>
                  <p className="text-[11px] font-medium text-[#606060] mt-2 tabular-nums">
                    {city.coordinates}
                  </p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        {/* Locality & Category Directory */}
        <ScrollReveal className="pt-6 border-t border-[#E6DDD3] grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <h3 className="font-display text-base font-bold text-[#051320] mb-4">
              Explore Bengaluru Localities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-2.5 gap-x-4">
              {BENGALURU_LOCALITIES.map((locality) => (
                <Link
                  key={locality}
                  to={`/locality/${encodeURIComponent(locality.toLowerCase().replace(/\s+/g, '-'))}`}
                  className="text-sm text-[#475467] hover:text-[#046A28] transition-colors truncate"
                >
                  {locality}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-display text-base font-bold text-[#051320] mb-4">
              Browse by Property Category
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4">
              {PROPERTY_CATEGORIES.map((category) => (
                <Link
                  key={category.label}
                  to={category.path}
                  className="text-sm text-[#475467] hover:text-[#046A28] transition-colors"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
