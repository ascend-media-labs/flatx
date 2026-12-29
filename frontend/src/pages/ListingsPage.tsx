import { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link, Navigate } from 'react-router-dom';
import { Check, ChevronDown, Heart, Home, ImageOff, Info, List, Map as MapIcon, MapPin, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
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

  const [query, setQuery] = useState(searchParams.get('q') || localityFromSlug || '');
  const [officeQuery, setOfficeQuery] = useState(searchParams.get('office') || '');
  const [city, setCity] = useState(presetCity || searchParams.get('city') || 'All');
  const [propertyType, setPropertyType] = useState(
    presetCategory || searchParams.get('category') || 'All'
  );
  const [bhk, setBhk] = useState('All');
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  const [postedDate, setPostedDate] = useState('');
  const [gender, setGender] = useState('Any');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [moveInDate, setMoveInDate] = useState('');
  const [includeNoPhotos, setIncludeNoPhotos] = useState(false);
  const [brokerOnly, setBrokerOnly] = useState(false);
  const [furnishing, setFurnishing] = useState('All');
  const [flatmatePref, setFlatmatePref] = useState('All');
  const [minBudget, setMinBudget] = useState(0);
  const [maxBudget, setMaxBudget] = useState(150000);
  const [sortBy, setSortBy] = useState<SortOption>('Relevance');
  const [sortOpen, setSortOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'nearby' | 'map' | 'area'>('area');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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
      </PageTransition>
    );
  }

  const resetFilters = () => {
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

            {/* Right Controls: Sort By Dropdown + Nearby / Map / Area only Toggle */}
            <div className="flex flex-col items-start xl:items-end gap-3 shrink-0">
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
                        className={`w-10 h-10 rounded-lg text-sm font-semibold tabular-nums border transition-colors cursor-pointer ${num === currentPage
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
    </PageTransition>
  );
}
