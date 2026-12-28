import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { Listing } from '../data/listings';
import { PropertyCard } from './PropertyCard';

interface ListingsMapViewProps {
  listings: Listing[];
  allFilteredCount: number;
  selectedCity: string;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenMobileFilters: () => void;
  onSelectLocality?: (locality: string) => void;
}

interface MapClusterPin {
  id: string;
  label: string;
  locality: string;
  top: string;
  left: string;
  kind: 'cluster' | 'price';
  listing?: Listing;
}

const BENGALURU_CLUSTERS: MapClusterPin[] = [
  { id: 'c-yelahanka', label: '22 flats', locality: 'Yelahanka', top: '12%', left: '53%', kind: 'cluster' },
  { id: 'c-hennur', label: '173 flats', locality: 'Hennur', top: '21%', left: '78%', kind: 'cluster' },
  { id: 'c-peenya', label: '26 flats', locality: 'Yeshwanthpur', top: '34%', left: '34%', kind: 'cluster' },
  { id: 'c-fraser', label: '105 flats', locality: 'Indiranagar', top: '42%', left: '61%', kind: 'cluster' },
  { id: 'c-horamavu', label: '65 flats', locality: 'KR Puram', top: '37%', left: '84%', kind: 'cluster' },
  { id: 'c-whitefield', label: '252 flats', locality: 'Whitefield', top: '49%', left: '92%', kind: 'cluster' },
  { id: 'c-indiranagar', label: '209 flats', locality: 'Indiranagar', top: '56%', left: '79%', kind: 'cluster' },
  { id: 'c-central', label: '486 flats', locality: 'Koramangala', top: '57%', left: '52%', kind: 'cluster' },
  { id: 'c-kengeri', label: '8 flats', locality: 'Nagarabhavi', top: '56%', left: '12%', kind: 'cluster' },
  { id: 'c-rrnagar', label: '15 flats', locality: 'Banashankari', top: '76%', left: '26%', kind: 'cluster' },
  { id: 'c-jpnagar', label: '110 flats', locality: 'JP Nagar', top: '83%', left: '53%', kind: 'cluster' },
  { id: 'c-hsr', label: '704 flats', locality: 'HSR Layout', top: '77%', left: '74%', kind: 'cluster' },
  { id: 'c-bellandur', label: '806 flats', locality: 'Bellandur', top: '73%', left: '91%', kind: 'cluster' },
  { id: 'c-bannerghatta', label: '24 flats', locality: 'Bannerghatta', top: '92%', left: '42%', kind: 'cluster' },
];

const FALLBACK_PRICE_POSITIONS = [
  { top: '9%', left: '39%' },
  { top: '12%', left: '39%' },
  { top: '10%', left: '11%' },
  { top: '24%', left: '13%' },
  { top: '32%', left: '10%' },
  { top: '48%', left: '28%' },
  { top: '51%', left: '34%' },
  { top: '89%', left: '28%' },
];

export function ListingsMapView({
  listings,
  allFilteredCount,
  selectedCity,
  currentPage,
  totalPages,
  onPageChange,
  onSelectListing,
  onOpenMobileFilters,
  onSelectLocality,
}: ListingsMapViewProps) {
  const [mapZoom, setMapZoom] = useState(12);
  const [showNearby, setShowNearby] = useState(false);
  const [exploreMode, setExploreMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  const cityQuery = selectedCity && selectedCity !== 'All Cities' ? selectedCity : 'Bengaluru';
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${cityQuery}, India`
  )}&z=${mapZoom}&output=embed`;

  const pricePins = useMemo<MapClusterPin[]>(() => {
    return listings.slice(0, FALLBACK_PRICE_POSITIONS.length).map((item, idx) => {
      const pos = FALLBACK_PRICE_POSITIONS[idx];
      const rentK =
        item.rent >= 1000
          ? `₹${Number((item.rent / 1000).toFixed(1)).toString().replace(/\.0$/, '')}k`
          : `₹${item.rent}`;
      return {
        id: `p-${item.id}`,
        label: rentK,
        locality: item.locality,
        top: pos.top,
        left: pos.left,
        kind: 'price',
        listing: item,
      };
    });
  }, [listings]);

  const startNum = allFilteredCount === 0 ? 0 : (currentPage - 1) * 8 + 1;
  const endNum = Math.min(startNum + listings.length - 1, allFilteredCount);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: 2-Column Property Cards + Pagination */}
      {!expanded && (
        <div className="lg:col-span-5 xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#475467] tabular-nums">
              Showing <span className="font-semibold text-[#051320]">{startNum}</span> -{' '}
              <span className="font-semibold text-[#051320]">{endNum}</span> of{' '}
              <span className="font-semibold text-[#051320]">{allFilteredCount}</span> results
            </p>
            <button
              type="button"
              onClick={onOpenMobileFilters}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#D0D5DD] rounded-lg text-[#051320]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>

          {listings.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {listings.map((listing, idx) => (
                  <PropertyCard
                    key={listing.id}
                    listing={listing}
                    onSelect={onSelectListing}
                    index={idx}
                    compact
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pt-4 pb-6 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-colors ${
                      currentPage <= 1
                        ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                        : 'border-[#051320] bg-white hover:bg-[#FAF6F2] text-[#051320] cursor-pointer shadow-[2px_2px_0px_#051320]'
                    }`}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onPageChange(num)}
                      className={`w-8 h-8 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        num === currentPage
                          ? 'bg-white border-2 border-[#051320] text-[#051320]'
                          : 'text-[#475467] hover:text-[#051320]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-colors ${
                      currentPage >= totalPages
                        ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                        : 'border-[#051320] bg-[#F3DFC8] hover:bg-[#EBD0B0] text-[#051320] cursor-pointer shadow-[2px_2px_0px_#051320]'
                    }`}
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-[#E6DDD3] rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold text-[#051320]">No listings match these filters</p>
              <p className="text-xs text-[#667085] mt-1">Try adjusting your filters or search query.</p>
            </div>
          )}
        </div>
      )}

      {/* Right: Sticky Interactive Map */}
      <div
        className={`${
          expanded ? 'lg:col-span-12' : 'lg:col-span-7 xl:col-span-7'
        } lg:sticky lg:top-20 h-[520px] lg:h-[calc(100vh-110px)] rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#E8ECEB] shadow-sm relative`}
      >
        <iframe
          title={`${cityQuery} Flats Map`}
          src={mapSrc}
          className="w-full h-full border-0 pointer-events-none opacity-95"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        {/* Top-right Map Action Pills */}
        <div className="absolute top-3.5 right-3.5 z-20 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNearby((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold transition-colors cursor-pointer ${
              showNearby ? 'bg-[#154E33] text-white' : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
            }`}
          >
            Show nearby areas
          </button>
          <button
            type="button"
            onClick={() => setExploreMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold transition-colors cursor-pointer ${
              exploreMode ? 'bg-[#154E33] text-white' : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Explore</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-8 h-8 rounded-lg bg-white hover:bg-[#FAF6F2] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] flex items-center justify-center text-[#051320] cursor-pointer"
            aria-label={expanded ? 'Exit fullscreen map' : 'Expand map'}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Cluster Pills (Dark Green) */}
        {BENGALURU_CLUSTERS.map((pin) => (
          <button
            key={pin.id}
            type="button"
            onClick={() => {
              setActivePinId(pin.id);
              onSelectLocality?.(pin.locality);
            }}
            style={{ top: pin.top, left: pin.left }}
            title={`${pin.locality} — ${pin.label}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shadow-[0_3px_10px_rgba(5,19,32,0.32)] border transition-transform hover:scale-110 cursor-pointer ${
              activePinId === pin.id
                ? 'bg-[#051320] text-[#F5C563] border-[#F5C563] scale-110'
                : 'bg-[#154E33] text-white border-[#0E3724]'
            }`}
          >
            {pin.label}
          </button>
        ))}

        {/* Individual Listing Price Pills (White) */}
        {(showNearby || exploreMode || listings.length > 0) &&
          pricePins.map((pin) => (
            <button
              key={pin.id}
              type="button"
              onClick={() => {
                if (pin.listing) onSelectListing(pin.listing);
              }}
              style={{ top: pin.top, left: pin.left }}
              title={pin.listing ? `${pin.listing.title} (${pin.label}/mo)` : pin.locality}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 px-2.5 py-0.5 rounded-full bg-white text-[#051320] border border-[#051320] text-[11px] font-bold whitespace-nowrap shadow-[0_2px_8px_rgba(5,19,32,0.2)] hover:bg-[#154E33] hover:text-white transition-all hover:scale-110 cursor-pointer"
            >
              {pin.label}
            </button>
          ))}

        {/* Bottom-right Zoom & Locate Controls */}
        <div className="absolute bottom-4 right-3.5 z-20 flex flex-col bg-white rounded-lg border border-[#CBD5E1] shadow-md overflow-hidden">
          <button
            type="button"
            onClick={() => {
              setMapZoom(12);
              setActivePinId(null);
            }}
            className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC] border-b border-[#E2E8F0] cursor-pointer"
            aria-label="Reset map center"
          >
            <Crosshair className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMapZoom((z) => Math.min(16, z + 1))}
            className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC] border-b border-[#E2E8F0] cursor-pointer"
            aria-label="Zoom in"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMapZoom((z) => Math.max(10, z - 1))}
            className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            aria-label="Zoom out"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
