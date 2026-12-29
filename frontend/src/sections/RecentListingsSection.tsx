import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Listing } from '../data/listings';
import { useListings } from '../hooks/useListings';
import { PropertyCard } from '../components/PropertyCard';
import { ScrollReveal } from '../components/MotionPrimitives';

interface RecentListingsSectionProps {
  onSelectListing: (listing: Listing) => void;
}

const FILTER_TABS = ['All', 'Pre-Occupied Flat', 'Room for Rent', 'Entire Flat', 'Apartment'] as const;

export function RecentListingsSection({ onSelectListing }: RecentListingsSectionProps) {
  const [activeTab, setActiveTab] = useState<(typeof FILTER_TABS)[number]>('All');
  const allListings = useListings();

  const visibleListings = useMemo(() => {
    const bengaluru = allListings.filter(
      (item) => item.city === 'Bengaluru' && item.photosCount > 0
    );
    if (activeTab === 'All') return bengaluru.slice(0, 3);
    return bengaluru.filter((item) => item.propertyType === activeTab).slice(0, 3);
  }, [activeTab, allListings]);

  return (
    <section className="py-6 lg:py-8 bg-white border-b border-[#E6DDD3]">
      <div className="w-full px-3 sm:px-5 lg:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#051320]">
              Most recent{' '}
              <span className="relative inline-block text-[#046A28]">
                listings
                <span
                  aria-hidden="true"
                  className="block h-1 w-full rounded-full bg-[#046A28]/35 mt-0.5"
                />
              </span>
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475467] max-w-3xl">
              Explore sample owner and flatmate listings illustrating the FlatX layout. Live availability and verified contact details connect via backend services.
            </p>
          </div>

          <Link
            to="/listings"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#046A28] hover:bg-[#068232] transition-colors whitespace-nowrap shrink-0 self-start md:self-center group"
          >
            <span>View All Listings</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </ScrollReveal>

        {/* Functional category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F7EEE5] rounded-full">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white text-[#051320] shadow-xs'
                    : 'text-[#475467] hover:text-[#051320]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {visibleListings.map((listing, idx) => (
            <PropertyCard
              key={listing.id}
              listing={listing}
              onSelect={onSelectListing}
              index={idx}
            />
          ))}
        </div>

        <p className="mt-4 text-xs text-[#606060]">
          Displayed entries use clearly labelled local demo data for interactive UI preview — not real-time verified inventory.
        </p>
      </div>
    </section>
  );
}
