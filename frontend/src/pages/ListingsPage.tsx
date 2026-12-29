import { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Heart, Home, ImageOff, Info, List, Map as MapIcon, MapPin, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BENGALURU_LOCALITIES,
  CITIES,
} from '../data/listings';
import { useListings } from '../hooks/useListings';
import { useSavedListings } from '../hooks/useSavedListings';
import { useUserAuth } from '../hooks/useUserAuth';
import { PropertyCard } from '../components/PropertyCard';
import { ListingsMapView } from '../components/ListingsMapView';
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

const BHK_OPTIONS = ['All', 'Studio', '1 BHK', '2 BHK', '3 BHK', '4+ BHK'];
const LOOKING_FOR_OPTIONS = ['Room in a Flat', 'Entire Flat', '1 room', '2 rooms'];
const GENDER_OPTIONS = [
  { label: 'Male', icon: '👨' },
  { label: 'Female', icon: '👩' },
  { label: 'Any', icon: '' },
];
const AMENITY_OPTIONS = [
  { label: 'Furnished', icon: '🛋️' },
  { label: 'Attached washroom', icon: '🚿' },
  { label: 'Veg Only', icon: '🥦' },
  { label: 'No Alcohol', icon: '🍺' },
  { label: 'No Smoking', icon: '🚭' },
];
const FURNISHING_OPTIONS = ['All', 'Fully Furnished', 'Semi-Furnished', 'Unfurnished'];
const FLATMATE_PREFS = ['All', 'Any', 'Male', 'Female', 'Working Professional', 'Couple Friendly'];
const SORT_OPTIONS = [
  'Relevance',
  'Newest First',
  'Price: Low to High',
  'Price: High to Low',
  'Available Soonest',
] as const;
type SortOption = (typeof SORT_OPTIONS)[number];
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
  const allListings = useListings();
  const { savedIds } = useSavedListings();
  const { user } = useUserAuth();
  const isSavedView = searchParams.get('saved') === 'true';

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

  const FILTERS_STORAGE_KEY = 'flatx_listings_filters_v1';
  const savedFilters = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(FILTERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  const [query, setQuery] = useState<string>(
    searchParams.get('q') || localityFromSlug || savedFilters.query || ''
  );
  const [officeQuery, setOfficeQuery] = useState<string>(
    searchParams.get('office') || savedFilters.officeQuery || ''
  );
  const [city, setCity] = useState<string>(
    presetCity || searchParams.get('city') || savedFilters.city || 'All'
  );
  const [propertyType, setPropertyType] = useState<string>(
    presetCategory || searchParams.get('category') || savedFilters.propertyType || 'All'
  );
  const [bhk, setBhk] = useState<string>(savedFilters.bhk || 'All');
  const [lookingFor, setLookingFor] = useState<string[]>(
    Array.isArray(savedFilters.lookingFor) ? savedFilters.lookingFor : []
  );
  const [postedDate, setPostedDate] = useState<string>(savedFilters.postedDate || '');
  const [gender, setGender] = useState<string>(savedFilters.gender || 'Any');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    Array.isArray(savedFilters.selectedAmenities) ? savedFilters.selectedAmenities : []
  );
  const [moveInDate, setMoveInDate] = useState<string>(savedFilters.moveInDate || '');
  const [includeNoPhotos, setIncludeNoPhotos] = useState<boolean>(
    Boolean(savedFilters.includeNoPhotos)
  );
  const [brokerOnly, setBrokerOnly] = useState<boolean>(Boolean(savedFilters.brokerOnly));
  const [furnishing, setFurnishing] = useState<string>(savedFilters.furnishing || 'All');
  const [flatmatePref, setFlatmatePref] = useState<string>(savedFilters.flatmatePref || 'All');
  const [minBudget, setMinBudget] = useState<number>(
    typeof savedFilters.minBudget === 'number' ? savedFilters.minBudget : 0
  );
  const [maxBudget, setMaxBudget] = useState<number>(
    typeof savedFilters.maxBudget === 'number' ? savedFilters.maxBudget : 150000
  );
  const [sortBy, setSortBy] = useState<SortOption>(savedFilters.sortBy || 'Relevance');
  const [sortOpen, setSortOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'nearby' | 'map' | 'area'>(
    savedFilters.viewMode || 'area'
  );
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [smartMatchOpen, setSmartMatchOpen] = useState(false);
  const [smartStep, setSmartStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [smartAreasInput, setSmartAreasInput] = useState('');
  const [smartAreas, setSmartAreas] = useState<string[]>([]);
  const [smartFlatTypes, setSmartFlatTypes] = useState<{ vacantRoom: boolean; entireFlat: boolean }>({
    vacantRoom: false,
    entireFlat: false,
  });
  const [smartGender, setSmartGender] = useState<'Any' | 'Male' | 'Female'>('Any');
  const [smartBhk, setSmartBhk] = useState<string[]>([]);
  const [smartFurnishing, setSmartFurnishing] = useState<string[]>([]);
  const [smartBudgetMin, setSmartBudgetMin] = useState(0);
  const [smartBudgetMax, setSmartBudgetMax] = useState(50000);
  const [smartMoveInDate, setSmartMoveInDate] = useState('');
  const [smartOfficeLocation, setSmartOfficeLocation] = useState('');
  const [smartWhatsappUpdates, setSmartWhatsappUpdates] = useState(true);

  const toggleLookingFor = (val: string) => {
    setLookingFor((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
    setPage(1);
  };

  const toggleAmenity = (val: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
    setPage(1);
  };

  const smartParam = searchParams.get('smart') === 'true';

  useEffect(() => {
    if (smartParam && user) {
      setSmartStep(1);
      setSmartMatchOpen(true);
    }
  }, [smartParam, user]);

  // Sync URL preset changes only when URL explicitly specifies them
  useEffect(() => {
    const qParam = searchParams.get('q');
    const offParam = searchParams.get('office');
    const cityParam = searchParams.get('city');
    const catParam = searchParams.get('category');

    if (qParam !== null || localityFromSlug) {
      setQuery(qParam || localityFromSlug || '');
    }
    if (offParam !== null) {
      setOfficeQuery(offParam);
    }
    if (presetCity || cityParam !== null) {
      setCity(presetCity || cityParam || 'All');
    }
    if (presetCategory || catParam !== null) {
      setPropertyType(presetCategory || catParam || 'All');
    }
  }, [searchParams, localityFromSlug, presetCity, presetCategory]);

  // Persist user's filter & view changes across page navigation
  useEffect(() => {
    try {
      sessionStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify({
          query,
          officeQuery,
          city,
          propertyType,
          bhk,
          lookingFor,
          postedDate,
          gender,
          selectedAmenities,
          moveInDate,
          includeNoPhotos,
          brokerOnly,
          furnishing,
          flatmatePref,
          minBudget,
          maxBudget,
          sortBy,
          viewMode,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    query,
    officeQuery,
    city,
    propertyType,
    bhk,
    lookingFor,
    postedDate,
    gender,
    selectedAmenities,
    moveInDate,
    includeNoPhotos,
    brokerOnly,
    furnishing,
    flatmatePref,
    minBudget,
    maxBudget,
    sortBy,
    viewMode,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const off = officeQuery.trim().toLowerCase();

    const list = allListings.filter((item) => {
      if (isSavedView && !savedIds.includes(item.id)) return false;
      if (city !== 'All' && item.city !== city) return false;
      if (propertyType !== 'All' && item.propertyType !== propertyType) return false;
      if (bhk !== 'All') {
        if (bhk === '4+ BHK') {
          if (item.bhk !== '4 BHK') return false;
        } else if (item.bhk !== bhk) {
          return false;
        }
      }
      if (furnishing !== 'All' && item.furnishing !== furnishing) return false;
      if (flatmatePref !== 'All' && item.flatmatePreference !== flatmatePref) return false;
      if (gender !== 'Any' && item.flatmatePreference !== 'Any' && item.flatmatePreference !== gender) {
        return false;
      }
      if (item.rent < minBudget || item.rent > maxBudget) return false;
      if (!includeNoPhotos && item.photosCount === 0) return false;
      if (brokerOnly && !item.isBrokerListing) return false;

      if (lookingFor.length > 0) {
        const roomStr = `${item.propertyType} ${item.roomInfo}`.toLowerCase();
        const matchesLookingFor = lookingFor.some((opt) => {
          if (opt === 'Room in a Flat') {
            return item.propertyType === 'Room for Rent' || item.propertyType === 'Pre-Occupied Flat';
          }
          if (opt === 'Entire Flat') return item.propertyType === 'Entire Flat';
          if (opt === '1 room') return roomStr.includes('1 ') || roomStr.includes('single') || roomStr.includes('private room');
          if (opt === '2 rooms') return roomStr.includes('2 ');
          return false;
        });
        if (!matchesLookingFor) return false;
      }

      if (selectedAmenities.length > 0) {
        const itemText = `${item.furnishing} ${item.roomInfo} ${item.amenities.join(' ')} ${item.lifestyleTags.join(' ')}`.toLowerCase();
        const hasAll = selectedAmenities.every((a) => {
          if (a === 'Furnished') return item.furnishing !== 'Unfurnished';
          if (a === 'Attached washroom') return itemText.includes('attached');
          if (a === 'Veg Only') return itemText.includes('veg');
          if (a === 'No Alcohol') return itemText.includes('no alcohol') || itemText.includes('sober');
          if (a === 'No Smoking') return itemText.includes('non-smoker') || itemText.includes('no smoking');
          return itemText.includes(a.toLowerCase());
        });
        if (!hasAll) return false;
      }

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

    if (sortBy === 'Price: Low to High') return [...list].sort((a, b) => a.rent - b.rent);
    if (sortBy === 'Price: High to Low') return [...list].sort((a, b) => b.rent - a.rent);
    if (sortBy === 'Available Soonest') {
      return [...list].sort((a, b) =>
        a.availabilityNote.localeCompare(b.availabilityNote)
      );
    }
    return list;
  }, [
    allListings,
    isSavedView,
    savedIds,
    city,
    propertyType,
    bhk,
    lookingFor,
    gender,
    selectedAmenities,
    includeNoPhotos,
    brokerOnly,
    furnishing,
    flatmatePref,
    minBudget,
    maxBudget,
    query,
    officeQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (isSavedView && !user) {
    return <Navigate to="/login" replace />;
  }

  if (isSavedView && savedIds.length === 0) {
    return (
      <PageTransition className="bg-white min-h-[calc(100vh-5rem)] px-3 sm:px-5 lg:px-8 py-8 sm:py-10">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#051320]">
          My Saved Listings
        </h1>

        <div className="mt-10 sm:mt-14 max-w-lg mx-auto bg-white rounded-2xl border border-[#E6DDD3] shadow-[0_12px_36px_rgba(5,19,32,0.06)] px-6 sm:px-10 py-12 text-center">
          <div className="mx-auto mb-5 w-16 h-16 flex items-center justify-center">
            <Heart
              className="w-12 h-12 text-[#051320] fill-[#ECD5BC] drop-shadow-[2px_3px_0px_#051320]"
              strokeWidth={1.8}
            />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
            No Favorites Yet
          </h2>
          <p className="mt-2.5 text-sm text-[#4B6B88] leading-relaxed">
            You haven&apos;t saved any listings to your favorites.
            <br />
            Start exploring and tap the heart icon on listings you love!
          </p>
          <div className="mt-7">
            <Link
              to="/listings"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-sm font-semibold text-white transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Browse Listings</span>
            </Link>
          </div>
        </div>
        {/* Smart Matches Onboarding Card (after login) */}
      <AnimatePresence>
        {smartMatchOpen && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[72] bg-[#FAF2E8] flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="smart-match-title"
          >
            {/* Sweeping Ribbon Curve Background */}
            <svg
              className="pointer-events-none fixed inset-0 w-full h-full"
              viewBox="0 0 1440 800"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M-40 520 C 120 340, 260 290, 220 430 C 180 560, 40 440, 120 260 C 210 70, 560 40, 820 220 C 1060 390, 1220 560, 1480 820"
                stroke="#EBD6BE"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(5,19,32,0.08)] border border-[#EDE3D6] p-6 sm:p-8 space-y-6"
            >
              {/* Top Progress Bar */}
              <div className="h-1.5 w-full rounded-full bg-[#F3DFC8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#154E33] transition-all duration-300"
                  style={{ width: `${(smartStep / 5) * 100}%` }}
                />
              </div>

              {/* Back Pill & Step Indicator */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (smartStep > 1) setSmartStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5);
                    else setSmartMatchOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF2E8] hover:bg-[#F3DFC8] text-xs font-semibold text-[#051320] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <span className="text-[11px] font-semibold text-[#667085] tabular-nums">
                  Step {smartStep} of 5
                </span>
              </div>

              {smartStep === 1 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl sm:text-3xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Let&apos;s get you started on finding your perfect Flat
                  </h2>

                  <div className="space-y-2.5">
                    <label
                      htmlFor="smart-localities-input"
                      className="block text-sm font-medium text-[#051320]"
                    >
                      Which areas are you looking for a place in?
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="smart-localities-input"
                        type="text"
                        value={smartAreasInput}
                        onChange={(e) => setSmartAreasInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && smartAreasInput.trim() && smartAreas.length < 6) {
                            e.preventDefault();
                            const val = smartAreasInput.trim();
                            if (!smartAreas.includes(val)) {
                              setSmartAreas((prev) => [...prev, val]);
                            }
                            setSmartAreasInput('');
                          }
                        }}
                        placeholder="Search and Add Localities"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#22C55E] text-sm text-[#051320] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#154E33]/20"
                      />
                    </div>

                    {/* Selected Areas Chips (max 6) */}
                    {smartAreas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {smartAreas.map((areaItem) => (
                          <span
                            key={areaItem}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#154E33] text-white text-xs font-medium"
                          >
                            <span>{areaItem}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSmartAreas((prev) => prev.filter((x) => x !== areaItem))
                              }
                              className="hover:opacity-75 cursor-pointer"
                              aria-label={`Remove ${areaItem}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quick Locality Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {BENGALURU_LOCALITIES.filter((loc) =>
                        smartAreasInput.trim()
                          ? loc.toLowerCase().includes(smartAreasInput.trim().toLowerCase())
                          : true
                      )
                        .slice(0, 6)
                        .map((loc) => {
                          const selected = smartAreas.includes(loc);
                          return (
                            <button
                              key={loc}
                              type="button"
                              onClick={() =>
                                setSmartAreas((prev) =>
                                  prev.includes(loc)
                                    ? prev.filter((x) => x !== loc)
                                    : prev.length < 6
                                    ? [...prev, loc]
                                    : prev
                                )
                              }
                              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#046A28]'
                                  : 'bg-[#FAF6F2] text-[#475467] border-[#E6DDD3] hover:border-[#154E33]'
                              }`}
                            >
                              {loc}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(2)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 2 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    What are you looking for?
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">Flat Type</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            smartFlatTypes.vacantRoom
                              ? 'bg-[#ECFDF1] border-[#154E33]'
                              : 'bg-white border-[#E6DDD3]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={smartFlatTypes.vacantRoom}
                            onChange={(e) =>
                              setSmartFlatTypes((p) => ({ ...p, vacantRoom: e.target.checked }))
                            }
                            className="mt-0.5 accent-[#154E33]"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#051320]">Vacant Room</div>
                            <div className="text-[11px] text-[#667085]">Looking for a flatmate</div>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            smartFlatTypes.entireFlat
                              ? 'bg-[#ECFDF1] border-[#154E33]'
                              : 'bg-white border-[#E6DDD3]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={smartFlatTypes.entireFlat}
                            onChange={(e) =>
                              setSmartFlatTypes((p) => ({ ...p, entireFlat: e.target.checked }))
                            }
                            className="mt-0.5 accent-[#154E33]"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#051320]">Entire Flat</div>
                            <div className="text-[11px] text-[#667085]">Rent out the whole flat</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">
                        Gender Preference
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Male', 'Female', 'Any'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setSmartGender(g)}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              smartGender === g
                                ? 'bg-[#154E33] text-white border-[#154E33]'
                                : 'bg-white text-[#344054] border-[#E6DDD3] hover:border-[#154E33]'
                            }`}
                          >
                            {g === 'Male' ? '👨 Male' : g === 'Female' ? '👩 Female' : 'Any'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(3)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 3 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    BHK &amp; Furnishing Preferences
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">BHK Type</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {['1BHK', '2BHK', '3BHK', '4+BHK'].map((b) => {
                          const checked = smartBhk.includes(b);
                          return (
                            <label
                              key={b}
                              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#154E33]'
                                  : 'bg-white text-[#344054] border-[#E6DDD3]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setSmartBhk((prev) =>
                                    e.target.checked ? [...prev, b] : prev.filter((x) => x !== b)
                                  )
                                }
                                className="accent-[#154E33]"
                              />
                              <span>{b}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">
                        Furnishing Preference
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          { label: 'Furnished', value: 'Fully Furnished' },
                          { label: 'Semi-Furnished', value: 'Semi-Furnished' },
                          { label: 'Unfurnished', value: 'Unfurnished' },
                        ].map((f) => {
                          const checked = smartFurnishing.includes(f.value);
                          return (
                            <label
                              key={f.value}
                              className={`flex items-center gap-2 py-2 px-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#154E33]'
                                  : 'bg-white text-[#344054] border-[#E6DDD3]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setSmartFurnishing((prev) =>
                                    e.target.checked
                                      ? [...prev, f.value]
                                      : prev.filter((x) => x !== f.value)
                                  )
                                }
                                className="accent-[#154E33]"
                              />
                              <span>{f.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(4)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 4 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Monthly Budget &amp; Move-in Date
                  </h2>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#667085] mb-1">
                          Min Rent (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={smartBudgetMax}
                          value={smartBudgetMin}
                          onChange={(e) => setSmartBudgetMin(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#667085] mb-1">
                          Max Rent (₹)
                        </label>
                        <input
                          type="number"
                          min={smartBudgetMin}
                          max={150000}
                          value={smartBudgetMax}
                          onChange={(e) => setSmartBudgetMax(Number(e.target.value) || 120000)}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="smart-move-in"
                          className="block text-xs font-semibold text-[#051320]"
                        >
                          Move in date
                        </label>
                        {smartMoveInDate && (
                          <button
                            type="button"
                            onClick={() => setSmartMoveInDate('')}
                            className="text-[11px] font-medium text-[#046A28] hover:underline cursor-pointer"
                          >
                            Clear date
                          </button>
                        )}
                      </div>
                      <input
                        id="smart-move-in"
                        type="date"
                        value={smartMoveInDate}
                        onChange={(e) => setSmartMoveInDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(5)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 5 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Office Location &amp; Alerts
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="smart-office-loc"
                        className="block text-xs font-semibold text-[#051320] mb-1.5"
                      >
                        Workplace / Office Area (Optional)
                      </label>
                      <input
                        id="smart-office-loc"
                        type="text"
                        value={smartOfficeLocation}
                        onChange={(e) => setSmartOfficeLocation(e.target.value)}
                        placeholder="e.g. Ecospace, Manyata Tech Park, Koramangala"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] placeholder:text-[#94A3B8] focus:border-[#154E33] focus:outline-none"
                      />
                    </div>

                    <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF6F2] border border-[#E6DDD3] cursor-pointer">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.67-1.4 1.29-1.93 1.37-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.19-4.96-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39.01.56.01.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.69-.17 1.36z" />
                          </svg>
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-[#051320]">WhatsApp Updates</div>
                          <div className="text-[11px] text-[#667085]">
                            Get instant alerts for matching flats
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={smartWhatsappUpdates}
                        onChange={(e) => setSmartWhatsappUpdates(e.target.checked)}
                        className="accent-[#154E33] w-4 h-4"
                      />
                    </label>

                    {/* Onboarding Summary */}
                    <div className="rounded-xl bg-[#FAF6F2]/70 border border-[#E6DDD3] p-3 text-xs text-[#475467] space-y-1">
                      <div>
                        <strong className="text-[#051320]">Areas:</strong>{' '}
                        {smartAreas.length > 0 ? smartAreas.join(', ') : 'All areas'}
                      </div>
                      <div>
                        <strong className="text-[#051320]">Budget:</strong> ₹
                        {smartBudgetMin.toLocaleString('en-IN')} – ₹
                        {smartBudgetMax.toLocaleString('en-IN')}
                      </div>
                      <div>
                        <strong className="text-[#051320]">WhatsApp:</strong>{' '}
                        {smartWhatsappUpdates ? 'Enabled' : 'Disabled'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const chosenArea = smartAreas[0] || smartAreasInput.trim();
                      if (chosenArea) setQuery(chosenArea);
                      if (smartOfficeLocation.trim()) setOfficeQuery(smartOfficeLocation.trim());
                      const nextLookingFor: string[] = [];
                      if (smartFlatTypes.vacantRoom) nextLookingFor.push('Room in a Flat');
                      if (smartFlatTypes.entireFlat) nextLookingFor.push('Entire Flat');
                      if (nextLookingFor.length > 0) setLookingFor(nextLookingFor);
                      if (smartGender !== 'Any') setGender(smartGender);
                      if (smartFurnishing.length === 1) setFurnishing(smartFurnishing[0]);
                      if (smartBhk.length === 1) {
                        const normalized = smartBhk[0].replace(/(\d)(\+?)(BHK)/i, '$1$2 $3');
                        setBhk(normalized);
                      }
                      setMinBudget(smartBudgetMin);
                      setMaxBudget(smartBudgetMax);
                      if (smartMoveInDate) setMoveInDate(smartMoveInDate);
                      setPage(1);
                      setSmartMatchOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Start Finding Properties
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
    );
  }

  const resetFilters = () => {
    sessionStorage.removeItem(FILTERS_STORAGE_KEY);
    setQuery('');
    setOfficeQuery('');
    setCity('All');
    setPropertyType('All');
    setBhk('All');
    setLookingFor([]);
    setPostedDate('');
    setGender('Any');
    setSelectedAmenities([]);
    setMoveInDate('');
    setIncludeNoPhotos(false);
    setBrokerOnly(false);
    setFurnishing('All');
    setFlatmatePref('All');
    setMinBudget(0);
    setMaxBudget(150000);
    setSortBy('Relevance');
    setViewMode('area');
    setPage(1);
    setSearchParams({});
  };

  const heading = isSavedView
    ? 'Saved Properties'
    : pageTitle ||
      (localityFromSlug
        ? `Flats & Rooms in ${localityFromSlug}`
        : city !== 'All'
          ? `Listings in ${city}`
          : propertyType !== 'All'
            ? `${propertyType} Listings`
            : 'Browse All Listings');

  const subtitle = isSavedView
    ? 'Properties you bookmarked with the heart icon are saved right here.'
    : pageSubtitle ||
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

      {/* Budget Range (Set Budget ₹0 - ₹150k) */}
      <div className="space-y-2.5">
        <div>
          <div className="text-xs font-semibold text-[#051320]">Set Budget</div>
          <p className="text-[11px] text-[#667085] mt-0.5">
            Set your preferred monthly rent range.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-2.5 py-1.5 rounded-lg border border-[#D0D5DD] bg-white">
            <span className="block text-[10px] text-[#667085]">Min</span>
            <span className="text-xs font-semibold text-[#051320] tabular-nums">
              {formatINR(minBudget)}
            </span>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg border border-[#D0D5DD] bg-white">
            <span className="block text-[10px] text-[#667085]">Max</span>
            <span className="text-xs font-semibold text-[#046A28] tabular-nums">
              {formatINR(maxBudget)}
            </span>
          </div>
        </div>
        <div className="space-y-1.5">
          <input
            aria-label="Minimum monthly rent"
            type="range"
            min={0}
            max={150000}
            step={2500}
            value={minBudget}
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), maxBudget - 2500);
              setMinBudget(Math.max(0, val));
              setPage(1);
            }}
            className="w-full accent-[#154E33]"
          />
          <input
            id="filter-budget"
            aria-label="Maximum monthly rent"
            type="range"
            min={0}
            max={150000}
            step={2500}
            value={maxBudget}
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), minBudget + 2500);
              setMaxBudget(val);
              setPage(1);
            }}
            className="w-full accent-[#154E33]"
          />
        </div>
        <div className="flex justify-between text-[11px] text-[#667085] tabular-nums">
          <span>₹0</span>
          <span>₹150k</span>
        </div>
      </div>

      {/* Looking For (Checkboxes) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#051320]">Looking for</div>
        <div className="grid grid-cols-2 gap-1.5">
          {LOOKING_FOR_OPTIONS.map((option) => {
            const checked = lookingFor.includes(option);
            return (
              <label
                key={option}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${checked
                  ? 'bg-[#ECFDF1] border-[#046A28] text-[#046A28] font-semibold'
                  : 'bg-white border-[#E6DDD3] text-[#344054] hover:border-[#051320]/40'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleLookingFor(option)}
                  className="accent-[#154E33] rounded"
                />
                <span className="truncate">{option}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Posted Date */}
      <div className="space-y-2">
        <label htmlFor="filter-posted-date" className="block text-xs font-semibold text-[#051320]">
          Posted Date
        </label>
        <input
          id="filter-posted-date"
          type="date"
          value={postedDate}
          onChange={(e) => {
            setPostedDate(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 px-3 text-xs bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
        />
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

      {/* BHK / Flat Size */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#051320]">Flat Size</div>
        <div className="grid grid-cols-3 gap-1.5">
          {BHK_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setBhk(option);
                setPage(1);
              }}
              className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${bhk === option
                ? 'bg-[#046A28] border-[#046A28] text-white'
                : 'bg-white border-[#E6DDD3] text-[#475467] hover:border-[#051320]'
                }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#051320]">Gender</div>
        <div className="grid grid-cols-3 gap-1.5">
          {GENDER_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                setGender(opt.label);
                setPage(1);
              }}
              className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1 ${gender === opt.label
                ? 'bg-[#046A28] border-[#046A28] text-white'
                : 'bg-white border-[#E6DDD3] text-[#475467] hover:border-[#051320]'
                }`}
            >
              {opt.icon && <span>{opt.icon}</span>}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#051320]">Amenities</div>
        <div className="flex flex-wrap gap-1.5">
          {AMENITY_OPTIONS.map((item) => {
            const active = selectedAmenities.includes(item.label);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => toggleAmenity(item.label)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${active
                  ? 'bg-[#ECFDF1] border-[#046A28] text-[#046A28]'
                  : 'bg-white border-[#E6DDD3] text-[#344054] hover:border-[#051320]/40'
                  }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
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

      {/* Others (Move in date, photos toggle, broker toggle) */}
      <div className="space-y-2.5 pt-2 border-t border-[#E6DDD3]">
        <div className="text-xs font-semibold text-[#051320]">Others</div>
        <div>
          <label htmlFor="filter-move-in" className="block text-[11px] text-[#667085] mb-1">
            Move in date
          </label>
          <input
            id="filter-move-in"
            type="date"
            value={moveInDate}
            onChange={(e) => {
              setMoveInDate(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 px-3 text-xs bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
          />
        </div>

        <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#E6DDD3] cursor-pointer">
          <span className="inline-flex items-center gap-2 text-xs text-[#344054]">
            <ImageOff className="w-4 h-4 text-[#475467] shrink-0" />
            <span>Include listings without photos</span>
          </span>
          <input
            type="checkbox"
            checked={includeNoPhotos}
            onChange={(e) => {
              setIncludeNoPhotos(e.target.checked);
              setPage(1);
            }}
            className="accent-[#154E33] w-4 h-4 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#E6DDD3] cursor-pointer">
          <span className="inline-flex items-center gap-2 text-xs text-[#344054]">
            <Home className="w-4 h-4 text-[#475467] shrink-0" />
            <span>Show Broker Listings Only</span>
          </span>
          <input
            type="checkbox"
            checked={brokerOnly}
            onChange={(e) => {
              setBrokerOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-[#154E33] w-4 h-4 rounded"
          />
        </label>
      </div>
    </div>
  );

  return (
    <PageTransition className="bg-[#F7EEE5]/55 min-h-screen pb-4">
      {/* Compact Header Band */}
      <section className="bg-white border-b border-[#E6DDD3]">
        <div className="w-full px-3 sm:px-5 lg:px-8 py-4 lg:py-5">
          <p className="text-xs font-medium text-[#667085] mb-1">
            <Link to="/" className="hover:text-[#046A28]">
              Home
            </Link>{' '}
            / Listings
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#051320]">
            {heading}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#475467] lg:whitespace-nowrap">{subtitle}</p>

          <div className="mt-3.5 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div className="flex-1 max-w-3xl">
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

            {/* Right Controls: Try Smart Matches (when Area only) + Sort By Dropdown + Nearby / Map / Area only Toggle */}
            <div className="flex flex-col items-start xl:items-end gap-3 shrink-0">
              {viewMode === 'area' && (
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      window.dispatchEvent(
                        new CustomEvent('flatx-auth-notice', {
                          detail: { kind: 'smart-matches' },
                        })
                      );
                      return;
                    }
                    setSmartStep(1);
                    setSmartMatchOpen(true);
                  }}
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-[#0B0F14] hover:bg-[#161D26] text-[#F5C563] text-xs sm:text-sm font-semibold shadow-[0_8px_20px_rgba(5,19,32,0.18)] transition-all group cursor-pointer"
                >
                  <span>Try Smart Matches</span>
                  <Sparkles className="w-4 h-4 text-[#F5C563] shrink-0" />
                  <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-0.5 shrink-0" />
                </button>
              )}

              {/* Sort By Dropdown */}
              <div className="relative flex items-center gap-2.5">
                <span className="text-xs sm:text-sm font-medium text-[#344054]">Sort By:</span>
                <button
                  type="button"
                  onClick={() => setSortOpen((prev) => !prev)}
                  className="inline-flex items-center justify-between gap-2.5 min-w-[145px] px-3.5 py-2 rounded-xl bg-white border border-[#051320] text-xs sm:text-sm font-medium text-[#051320] shadow-[2px_2px_0px_#051320] hover:bg-[#FAF6F2] transition-colors cursor-pointer"
                >
                  <span className="truncate">{sortBy}</span>
                  <ChevronDown className={`w-4 h-4 text-[#475467] transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
                </button>

                {sortOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl bg-white border border-[#E6DDD3] shadow-[0_18px_40px_rgba(5,19,32,0.14)] p-2 z-30">
                    <div className="px-3 py-1.5 text-xs font-semibold text-[#051320]">
                      Sort By:
                    </div>
                    <div className="space-y-0.5">
                      {SORT_OPTIONS.map((option) => {
                        const active = sortBy === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setSortBy(option);
                              setSortOpen(false);
                              setPage(1);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer text-left ${active
                              ? 'bg-[#1E5B3A] text-white'
                              : 'text-[#344054] hover:bg-[#FAF6F2]'
                              }`}
                          >
                            <Check className={`w-3.5 h-3.5 shrink-0 ${active ? 'opacity-100' : 'opacity-0'}`} />
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 3-Way Segmented Toggle: Nearby | Map | Area only */}
              <div className="inline-flex items-center rounded-xl border border-[#051320] bg-white overflow-hidden shadow-[2px_2px_0px_#051320]">
                <button
                  type="button"
                  onClick={() => setViewMode('nearby')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer border-r border-[#E6DDD3] ${viewMode === 'nearby'
                    ? 'bg-[#1E5B3A] text-white'
                    : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
                    }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Nearby</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer border-r border-[#E6DDD3] ${viewMode === 'map'
                    ? 'bg-[#1E5B3A] text-white'
                    : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
                    }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('area')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${viewMode === 'area'
                    ? 'bg-[#1E5B3A] text-white'
                    : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
                    }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Area only</span>
                </button>
              </div>
            </div>
          </div>

          {/* Static Demo Disclaimer */}
          <div className="mt-3 inline-flex items-start gap-2 text-[11px] text-[#475467] bg-[#F2F4F7] px-3 py-1.5 rounded-lg">
            <Info className="w-3.5 h-3.5 text-[#046A28] shrink-0 mt-0.5" />
            <span>
              Interactive local demo data for previewing search, filters, and property layouts. Not live availability or verified contacts.
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="w-full px-3 sm:px-5 lg:px-8 pt-5">
        {viewMode === 'map' ? (
          <ListingsMapView
            listings={paginated}
            allFilteredCount={filtered.length}
            selectedCity={city === 'All' ? 'All Cities' : city}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(num) => {
              setPage(num);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectListing={openListing}
            onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            onSelectLocality={(loc) => {
              setQuery(loc);
              setPage(1);
            }}
          />
        ) : (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Sidebar Filters — Independent Scroll Container */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div
              data-lenis-prevent
              className="sticky top-20 max-h-[calc(100vh-5.75rem)] overflow-y-auto overscroll-contain flatx-scrollbar bg-white border border-[#E6DDD3] rounded-2xl p-5"
            >
              {FilterControls}
            </div>
          </aside>

          {/* Listings Grid Area — Flows Naturally With Page Scroll */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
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
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 px-3 text-xs font-medium bg-white border border-[#D0D5DD] rounded-lg text-[#051320] focus:outline-none focus:border-[#046A28]"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {paginated.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paginated.map((listing, idx) => (
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      onSelect={openListing}
                      index={idx}
                      compact
                    />
                  ))}
                </div>

                {/* Premium Pagination with Previous & Next */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center">
                    <nav
                      aria-label="Listings pagination"
                      className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-white border border-[#E6DDD3] shadow-[0_10px_28px_rgba(5,19,32,0.06)]"
                    >
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                          currentPage <= 1
                            ? 'text-[#98A2B3] cursor-not-allowed'
                            : 'text-[#051320] hover:bg-[#FAF6F2] cursor-pointer'
                        }`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      <div className="flex items-center gap-1 px-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              setPage(num);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-9 h-9 rounded-full text-xs sm:text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                              num === currentPage
                                ? 'bg-[#154E33] text-white shadow-[0_4px_12px_rgba(21,78,51,0.3)]'
                                : 'text-[#475467] hover:bg-[#FAF6F2] hover:text-[#051320]'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                          currentPage >= totalPages
                            ? 'text-[#98A2B3] cursor-not-allowed'
                            : 'text-[#051320] hover:bg-[#FAF6F2] cursor-pointer'
                        }`}
                      >
                        <span>Next</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </nav>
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
        )}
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
      {/* Smart Matches Onboarding Card (after login) */}
      <AnimatePresence>
        {smartMatchOpen && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[72] bg-[#FAF2E8] flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="smart-match-title"
          >
            {/* Sweeping Ribbon Curve Background */}
            <svg
              className="pointer-events-none fixed inset-0 w-full h-full"
              viewBox="0 0 1440 800"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M-40 520 C 120 340, 260 290, 220 430 C 180 560, 40 440, 120 260 C 210 70, 560 40, 820 220 C 1060 390, 1220 560, 1480 820"
                stroke="#EBD6BE"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(5,19,32,0.08)] border border-[#EDE3D6] p-6 sm:p-8 space-y-6"
            >
              {/* Top Progress Bar */}
              <div className="h-1.5 w-full rounded-full bg-[#F3DFC8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#154E33] transition-all duration-300"
                  style={{ width: `${(smartStep / 5) * 100}%` }}
                />
              </div>

              {/* Back Pill & Step Indicator */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (smartStep > 1) setSmartStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5);
                    else setSmartMatchOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF2E8] hover:bg-[#F3DFC8] text-xs font-semibold text-[#051320] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <span className="text-[11px] font-semibold text-[#667085] tabular-nums">
                  Step {smartStep} of 5
                </span>
              </div>

              {smartStep === 1 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl sm:text-3xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Let&apos;s get you started on finding your perfect Flat
                  </h2>

                  <div className="space-y-2.5">
                    <label
                      htmlFor="smart-localities-input"
                      className="block text-sm font-medium text-[#051320]"
                    >
                      Which areas are you looking for a place in?
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="smart-localities-input"
                        type="text"
                        value={smartAreasInput}
                        onChange={(e) => setSmartAreasInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && smartAreasInput.trim() && smartAreas.length < 6) {
                            e.preventDefault();
                            const val = smartAreasInput.trim();
                            if (!smartAreas.includes(val)) {
                              setSmartAreas((prev) => [...prev, val]);
                            }
                            setSmartAreasInput('');
                          }
                        }}
                        placeholder="Search and Add Localities"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#22C55E] text-sm text-[#051320] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#154E33]/20"
                      />
                    </div>

                    {/* Selected Areas Chips (max 6) */}
                    {smartAreas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {smartAreas.map((areaItem) => (
                          <span
                            key={areaItem}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#154E33] text-white text-xs font-medium"
                          >
                            <span>{areaItem}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSmartAreas((prev) => prev.filter((x) => x !== areaItem))
                              }
                              className="hover:opacity-75 cursor-pointer"
                              aria-label={`Remove ${areaItem}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quick Locality Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {BENGALURU_LOCALITIES.filter((loc) =>
                        smartAreasInput.trim()
                          ? loc.toLowerCase().includes(smartAreasInput.trim().toLowerCase())
                          : true
                      )
                        .slice(0, 6)
                        .map((loc) => {
                          const selected = smartAreas.includes(loc);
                          return (
                            <button
                              key={loc}
                              type="button"
                              onClick={() =>
                                setSmartAreas((prev) =>
                                  prev.includes(loc)
                                    ? prev.filter((x) => x !== loc)
                                    : prev.length < 6
                                    ? [...prev, loc]
                                    : prev
                                )
                              }
                              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#046A28]'
                                  : 'bg-[#FAF6F2] text-[#475467] border-[#E6DDD3] hover:border-[#154E33]'
                              }`}
                            >
                              {loc}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(2)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 2 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    What are you looking for?
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">Flat Type</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            smartFlatTypes.vacantRoom
                              ? 'bg-[#ECFDF1] border-[#154E33]'
                              : 'bg-white border-[#E6DDD3]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={smartFlatTypes.vacantRoom}
                            onChange={(e) =>
                              setSmartFlatTypes((p) => ({ ...p, vacantRoom: e.target.checked }))
                            }
                            className="mt-0.5 accent-[#154E33]"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#051320]">Vacant Room</div>
                            <div className="text-[11px] text-[#667085]">Looking for a flatmate</div>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            smartFlatTypes.entireFlat
                              ? 'bg-[#ECFDF1] border-[#154E33]'
                              : 'bg-white border-[#E6DDD3]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={smartFlatTypes.entireFlat}
                            onChange={(e) =>
                              setSmartFlatTypes((p) => ({ ...p, entireFlat: e.target.checked }))
                            }
                            className="mt-0.5 accent-[#154E33]"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#051320]">Entire Flat</div>
                            <div className="text-[11px] text-[#667085]">Rent out the whole flat</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">
                        Gender Preference
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Male', 'Female', 'Any'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setSmartGender(g)}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              smartGender === g
                                ? 'bg-[#154E33] text-white border-[#154E33]'
                                : 'bg-white text-[#344054] border-[#E6DDD3] hover:border-[#154E33]'
                            }`}
                          >
                            {g === 'Male' ? '👨 Male' : g === 'Female' ? '👩 Female' : 'Any'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(3)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 3 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    BHK &amp; Furnishing Preferences
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">BHK Type</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {['1BHK', '2BHK', '3BHK', '4+BHK'].map((b) => {
                          const checked = smartBhk.includes(b);
                          return (
                            <label
                              key={b}
                              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#154E33]'
                                  : 'bg-white text-[#344054] border-[#E6DDD3]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setSmartBhk((prev) =>
                                    e.target.checked ? [...prev, b] : prev.filter((x) => x !== b)
                                  )
                                }
                                className="accent-[#154E33]"
                              />
                              <span>{b}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#051320]">
                        Furnishing Preference
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          { label: 'Furnished', value: 'Fully Furnished' },
                          { label: 'Semi-Furnished', value: 'Semi-Furnished' },
                          { label: 'Unfurnished', value: 'Unfurnished' },
                        ].map((f) => {
                          const checked = smartFurnishing.includes(f.value);
                          return (
                            <label
                              key={f.value}
                              className={`flex items-center gap-2 py-2 px-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#ECFDF1] text-[#046A28] border-[#154E33]'
                                  : 'bg-white text-[#344054] border-[#E6DDD3]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setSmartFurnishing((prev) =>
                                    e.target.checked
                                      ? [...prev, f.value]
                                      : prev.filter((x) => x !== f.value)
                                  )
                                }
                                className="accent-[#154E33]"
                              />
                              <span>{f.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(4)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 4 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Monthly Budget &amp; Move-in Date
                  </h2>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#667085] mb-1">
                          Min Rent (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={smartBudgetMax}
                          value={smartBudgetMin}
                          onChange={(e) => setSmartBudgetMin(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#667085] mb-1">
                          Max Rent (₹)
                        </label>
                        <input
                          type="number"
                          min={smartBudgetMin}
                          max={150000}
                          value={smartBudgetMax}
                          onChange={(e) => setSmartBudgetMax(Number(e.target.value) || 120000)}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="smart-move-in"
                          className="block text-xs font-semibold text-[#051320]"
                        >
                          Move in date
                        </label>
                        {smartMoveInDate && (
                          <button
                            type="button"
                            onClick={() => setSmartMoveInDate('')}
                            className="text-[11px] font-medium text-[#046A28] hover:underline cursor-pointer"
                          >
                            Clear date
                          </button>
                        )}
                      </div>
                      <input
                        id="smart-move-in"
                        type="date"
                        value={smartMoveInDate}
                        onChange={(e) => setSmartMoveInDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] focus:border-[#154E33] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSmartStep(5)}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </>
              )}

              {smartStep === 5 && (
                <>
                  <h2
                    id="smart-match-title"
                    className="font-display text-2xl font-bold text-[#051320] text-center leading-tight"
                  >
                    Office Location &amp; Alerts
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="smart-office-loc"
                        className="block text-xs font-semibold text-[#051320] mb-1.5"
                      >
                        Workplace / Office Area (Optional)
                      </label>
                      <input
                        id="smart-office-loc"
                        type="text"
                        value={smartOfficeLocation}
                        onChange={(e) => setSmartOfficeLocation(e.target.value)}
                        placeholder="e.g. Ecospace, Manyata Tech Park, Koramangala"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#051320] placeholder:text-[#94A3B8] focus:border-[#154E33] focus:outline-none"
                      />
                    </div>

                    <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF6F2] border border-[#E6DDD3] cursor-pointer">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.67-1.4 1.29-1.93 1.37-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.19-4.96-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39.01.56.01.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.69-.17 1.36z" />
                          </svg>
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-[#051320]">WhatsApp Updates</div>
                          <div className="text-[11px] text-[#667085]">
                            Get instant alerts for matching flats
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={smartWhatsappUpdates}
                        onChange={(e) => setSmartWhatsappUpdates(e.target.checked)}
                        className="accent-[#154E33] w-4 h-4"
                      />
                    </label>

                    {/* Onboarding Summary */}
                    <div className="rounded-xl bg-[#FAF6F2]/70 border border-[#E6DDD3] p-3 text-xs text-[#475467] space-y-1">
                      <div>
                        <strong className="text-[#051320]">Areas:</strong>{' '}
                        {smartAreas.length > 0 ? smartAreas.join(', ') : 'All areas'}
                      </div>
                      <div>
                        <strong className="text-[#051320]">Budget:</strong> ₹
                        {smartBudgetMin.toLocaleString('en-IN')} – ₹
                        {smartBudgetMax.toLocaleString('en-IN')}
                      </div>
                      <div>
                        <strong className="text-[#051320]">WhatsApp:</strong>{' '}
                        {smartWhatsappUpdates ? 'Enabled' : 'Disabled'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const chosenArea = smartAreas[0] || smartAreasInput.trim();
                      if (chosenArea) setQuery(chosenArea);
                      if (smartOfficeLocation.trim()) setOfficeQuery(smartOfficeLocation.trim());
                      const nextLookingFor: string[] = [];
                      if (smartFlatTypes.vacantRoom) nextLookingFor.push('Room in a Flat');
                      if (smartFlatTypes.entireFlat) nextLookingFor.push('Entire Flat');
                      if (nextLookingFor.length > 0) setLookingFor(nextLookingFor);
                      if (smartGender !== 'Any') setGender(smartGender);
                      if (smartFurnishing.length === 1) setFurnishing(smartFurnishing[0]);
                      if (smartBhk.length === 1) {
                        const normalized = smartBhk[0].replace(/(\d)(\+?)(BHK)/i, '$1$2 $3');
                        setBhk(normalized);
                      }
                      setMinBudget(smartBudgetMin);
                      setMaxBudget(smartBudgetMax);
                      if (smartMoveInDate) setMoveInDate(smartMoveInDate);
                      setPage(1);
                      setSmartMatchOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#345C48] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_3px_0px_#051320] text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Start Finding Properties
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
