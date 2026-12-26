import { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BENGALURU_LOCALITIES,
  CITIES,
  DEMO_LISTINGS,
} from '../data/listings';
import { PropertyCard } from '../components/PropertyCard';
import { SearchBar } from '../components/SearchBar';
import { EASE_OUT_EXPO, formatINR, PageTransition } from '../components/MotionPrimitives';
import { useListingPreview } from '../layouts/MainLayout';

interface ListingsPageProps {
  presetCategory?: string;
  presetCity?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

const PROPERTY_TYPES = [
  'All',
  'Pre-Occupied Flat',
  'Room for Rent',
  'Entire Flat',
  'Apartment',
  'Independent House',
  'Lease Property',
];

const BHK_OPTIONS = ['All', 'Studio', '1 BHK', '2 BHK', '3 BHK'];
const FURNISHING_OPTIONS = ['All', 'Fully Furnished', 'Semi-Furnished', 'Unfurnished'];
const FLATMATE_PREFS = ['All', 'Any', 'Male', 'Female', 'Working Professional', 'Couple Friendly'];
const PAGE_SIZE = 6;

export function ListingsPage({
  presetCategory,
  presetCity,
  pageTitle,
  pageSubtitle,
}: ListingsPageProps) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { openListing } = useListingPreview();

  const localityFromSlug = useMemo(() => {
    if (!slug) return '';
    return slug
      .split('-')
      .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
      .join(' ')
      .replace('Hsr', 'HSR')
      .replace('Btm', 'BTM')
      .replace('Mg', 'MG');
  }, [slug]);

  const [query, setQuery] = useState(searchParams.get('q') || localityFromSlug || '');
  const [officeQuery, setOfficeQuery] = useState(searchParams.get('office') || '');
  const [city, setCity] = useState(presetCity || searchParams.get('city') || 'All');
  const [propertyType, setPropertyType] = useState(
    presetCategory || searchParams.get('category') || 'All'
  );
  const [bhk, setBhk] = useState('All');
  const [furnishing, setFurnishing] = useState('All');
  const [flatmatePref, setFlatmatePref] = useState('All');
  const [maxBudget, setMaxBudget] = useState(60000);
  const [sortBy, setSortBy] = useState<'recent' | 'rent-asc' | 'rent-desc'>('recent');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL preset changes
  useEffect(() => {
    setQuery(searchParams.get('q') || localityFromSlug || '');
    setOfficeQuery(searchParams.get('office') || '');
    setCity(presetCity || searchParams.get('city') || 'All');
    setPropertyType(presetCategory || searchParams.get('category') || 'All');
    setPage(1);
  }, [searchParams, localityFromSlug, presetCity, presetCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const off = officeQuery.trim().toLowerCase();

    const list = DEMO_LISTINGS.filter((item) => {
      if (city !== 'All' && item.city !== city) return false;
      if (propertyType !== 'All' && item.propertyType !== propertyType) return false;
      if (bhk !== 'All' && item.bhk !== bhk) return false;
      if (furnishing !== 'All' && item.furnishing !== furnishing) return false;
      if (flatmatePref !== 'All' && item.flatmatePreference !== flatmatePref) return false;
      if (item.rent > maxBudget) return false;

      if (q) {
        const hay = `${item.title} ${item.locality} ${item.city} ${item.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (off) {
        const hubs = item.commuteHubs.map((h) => h.name.toLowerCase()).join(' ');
        const hay = `${hubs} ${item.locality.toLowerCase()} ${item.address.toLowerCase()}`;
        if (!hay.includes(off)) return false;
      }

      return true;
    });

    if (sortBy === 'rent-asc') return [...list].sort((a, b) => a.rent - b.rent);
    if (sortBy === 'rent-desc') return [...list].sort((a, b) => b.rent - a.rent);
    return list;
  }, [city, propertyType, bhk, furnishing, flatmatePref, maxBudget, query, officeQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetFilters = () => {
    setQuery('');
    setOfficeQuery('');
    setCity('All');
    setPropertyType('All');
    setBhk('All');
    setFurnishing('All');
    setFlatmatePref('All');
    setMaxBudget(60000);
    setSortBy('recent');
    setPage(1);
    setSearchParams({});
  };

  const heading =
    pageTitle ||
    (localityFromSlug
      ? `Flats & Rooms in ${localityFromSlug}`
      : city !== 'All'
      ? `Listings in ${city}`
      : propertyType !== 'All'
      ? `${propertyType} Listings`
      : 'Browse All Listings');

  const subtitle =
    pageSubtitle ||
    'Filter local demo properties by locality, office commute, budget, BHK, furnishing, and flatmate preferences.';

  const FilterControls = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD3]">
        <h2 className="font-display text-sm font-bold text-[#051320]">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#046A28] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* City */}
      <div className="space-y-2">
        <label htmlFor="filter-city" className="block text-xs font-semibold text-[#051320]">
          City
        </label>
        <select
          id="filter-city"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 px-3 text-sm bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
        >
          <option value="All">All Cities</option>
          {CITIES.map((c) => (
            <option key={c.slug} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Budget Range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="filter-budget" className="font-semibold text-[#051320]">
            Max Monthly Rent
          </label>
          <span className="font-semibold text-[#046A28] tabular-nums">
            {formatINR(maxBudget)}
          </span>
        </div>
        <input
          id="filter-budget"
          type="range"
          min={15000}
          max={60000}
          step={2500}
          value={maxBudget}
          onChange={(e) => {
            setMaxBudget(Number(e.target.value));
            setPage(1);
          }}
          className="w-full"
        />
        <div className="flex justify-between text-[11px] text-[#667085] tabular-nums">
          <span>₹15,000</span>
          <span>₹60,000</span>
        </div>
      </div>

      {/* Property Type */}
      <div className="space-y-2">
        <label htmlFor="filter-type" className="block text-xs font-semibold text-[#051320]">
          Property Type
        </label>
        <select
          id="filter-type"
          value={propertyType}
          onChange={(e) => {
            setPropertyType(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 px-3 text-sm bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
        >
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'All Property Types' : t}
            </option>
          ))}
        </select>
      </div>

      {/* BHK */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#051320]">BHK Configuration</div>
        <div className="grid grid-cols-3 gap-1.5">
          {BHK_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setBhk(option);
                setPage(1);
              }}
              className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                bhk === option
                  ? 'bg-[#046A28] border-[#046A28] text-white'
                  : 'bg-white border-[#E6DDD3] text-[#475467] hover:border-[#051320]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Furnishing */}
      <div className="space-y-2">
        <label htmlFor="filter-furnishing" className="block text-xs font-semibold text-[#051320]">
          Furnishing
        </label>
        <select
          id="filter-furnishing"
          value={furnishing}
          onChange={(e) => {
            setFurnishing(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 px-3 text-sm bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
        >
          {FURNISHING_OPTIONS.map((f) => (
            <option key={f} value={f}>
              {f === 'All' ? 'Any Furnishing' : f}
            </option>
          ))}
        </select>
      </div>

      {/* Flatmate Preference */}
      <div className="space-y-2">
        <label htmlFor="filter-flatmate" className="block text-xs font-semibold text-[#051320]">
          Flatmate Preference
        </label>
        <select
          id="filter-flatmate"
          value={flatmatePref}
          onChange={(e) => {
            setFlatmatePref(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 px-3 text-sm bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
        >
          {FLATMATE_PREFS.map((p) => (
            <option key={p} value={p}>
              {p === 'All' ? 'All Preferences' : p}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <PageTransition className="bg-[#F7EEE5]/55 min-h-screen pb-20">
      {/* Header band */}
      <section className="bg-white border-b border-[#E6DDD3]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-10 lg:py-12">
          <p className="text-xs font-medium text-[#667085] mb-2">
            <Link to="/" className="hover:text-[#046A28]">
              Home
            </Link>{' '}
            / Listings
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#051320]">
            {heading}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#475467] max-w-2xl">{subtitle}</p>

          <div className="mt-6 max-w-3xl">
            <SearchBar
              compact
              initialQuery={query}
              initialOffice={officeQuery}
              onSearch={({ location, office, mode }) => {
                if (mode === 'office') {
                  setOfficeQuery(office);
                  setQuery('');
                } else {
                  setQuery(location);
                  setOfficeQuery('');
                }
                setPage(1);
              }}
            />
          </div>

          {/* Static Demo Disclaimer */}
          <div className="mt-5 inline-flex items-start gap-2 text-xs text-[#475467] bg-[#F2F4F7] px-3.5 py-2 rounded-lg">
            <Info className="w-3.5 h-3.5 text-[#046A28] shrink-0 mt-0.5" />
            <span>
              Interactive local demo data for previewing search, filters, and property layouts. Not live availability or verified contacts.
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24 bg-white border border-[#E6DDD3] rounded-2xl p-6">
              {FilterControls}
            </div>
          </aside>

          {/* Listings Grid Area */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white border border-[#D0D5DD] rounded-lg text-[#051320]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>
                <p className="text-sm text-[#475467] tabular-nums">
                  <span className="font-semibold text-[#051320]">{filtered.length}</span> demo{' '}
                  {filtered.length === 1 ? 'listing' : 'listings'} matched
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-listings" className="text-xs text-[#667085]">
                  Sort:
                </label>
                <select
                  id="sort-listings"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'rent-asc' | 'rent-desc')}
                  className="h-9 px-3 text-xs font-medium bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28]"
                >
                  <option value="recent">Most Recent</option>
                  <option value="rent-asc">Rent: Low to High</option>
                  <option value="rent-desc">Rent: High to Low</option>
                </select>
              </div>
            </div>

            {paginated.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {paginated.map((listing, idx) => (
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      onSelect={openListing}
                      index={idx}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setPage(num);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-10 h-10 rounded-lg text-sm font-semibold tabular-nums border transition-colors cursor-pointer ${
                          num === currentPage
                            ? 'bg-[#046A28] border-[#046A28] text-white'
                            : 'bg-white border-[#E6DDD3] text-[#475467] hover:border-[#051320]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white border border-[#E6DDD3] rounded-2xl p-12 text-center">
                <h3 className="font-display text-xl font-bold text-[#051320] mb-2">
                  No demo listings match these filters
                </h3>
                <p className="text-sm text-[#475467] max-w-md mx-auto mb-6">
                  Try widening your monthly budget, clearing the search term, or switching back to all localities.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#046A28] hover:bg-[#068232] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset all filters
                </button>
              </div>
            )}

            {/* Quick Bengaluru Locality Navigation */}
            <div className="mt-14 pt-8 border-t border-[#E6DDD3]">
              <h3 className="font-display text-sm font-bold text-[#051320] mb-3">
                Quick Bengaluru Locality Links
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#475467]">
                {BENGALURU_LOCALITIES.map((loc) => (
                  <Link
                    key={loc}
                    to={`/locality/${encodeURIComponent(loc.toLowerCase().replace(/\s+/g, '-'))}`}
                    className="hover:text-[#046A28] transition-colors"
                  >
                    {loc}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#051320]/50 backdrop-blur-xs flex justify-end"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs h-full bg-white p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#475467] hover:bg-[#F2F4F7]"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterControls}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-6 w-full py-3 text-sm font-semibold text-white bg-[#046A28] rounded-lg"
              >
                Show {filtered.length} results
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
