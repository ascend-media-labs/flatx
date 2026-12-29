import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  SlidersHorizontal,
  X,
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

const CITY_COORDS: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Gurugram: [28.4595, 77.0266],
  Hyderabad: [17.385, 78.4867],
  Pune: [18.5204, 73.8567],
};

const LOCALITY_COORDS: Record<string, [number, number]> = {
  Indiranagar: [12.9784, 77.6408],
  Koramangala: [12.9352, 77.6245],
  'HSR Layout': [12.9121, 77.6446],
  Whitefield: [12.9698, 77.75],
  Bellandur: [12.9255, 77.6762],
  Marathahalli: [12.9592, 77.6974],
  'BTM Layout': [12.9166, 77.6101],
  'Sarjapur Road': [12.9102, 77.686],
  Jayanagar: [12.9308, 77.5838],
  'JP Nagar': [12.9063, 77.5857],
  Hebbal: [13.0358, 77.597],
  Domlur: [12.961, 77.6387],
  'Electronic City': [12.8452, 77.6602],
  'MG Road': [12.9756, 77.6066],
  Ulsoor: [12.9817, 77.6285],
  Malleshwaram: [13.0031, 77.5643],
  Rajajinagar: [12.9982, 77.553],
  Seshadripuram: [12.9915, 77.575],
  'Baner': [18.559, 73.7868],
  'Bandra West': [19.0596, 72.8295],
  Gachibowli: [17.4401, 78.3489],
  'DLF Phase 4': [28.4675, 77.0815],
};

const BENGALURU_CLUSTERS: { id: string; label: string; locality: string; coords: [number, number] }[] = [
  { id: 'c-yelahanka', label: '22 flats', locality: 'Hebbal', coords: [13.085, 77.596] },
  { id: 'c-hennur', label: '173 flats', locality: 'Hebbal', coords: [13.045, 77.645] },
  { id: 'c-rajajinagar', label: '26 flats', locality: 'Rajajinagar', coords: [13.005, 77.55] },
  { id: 'c-ulsoor', label: '105 flats', locality: 'Ulsoor', coords: [12.988, 77.625] },
  { id: 'c-krpuram', label: '65 flats', locality: 'Marathahalli', coords: [13.002, 77.69] },
  { id: 'c-whitefield', label: '252 flats', locality: 'Whitefield', coords: [12.97, 77.745] },
  { id: 'c-indiranagar', label: '209 flats', locality: 'Indiranagar', coords: [12.968, 77.648] },
  { id: 'c-central', label: '486 flats', locality: 'MG Road', coords: [12.968, 77.594] },
  { id: 'c-jpnagar', label: '110 flats', locality: 'JP Nagar', coords: [12.905, 77.585] },
  { id: 'c-hsr', label: '704 flats', locality: 'HSR Layout', coords: [12.912, 77.645] },
  { id: 'c-bellandur', label: '806 flats', locality: 'Bellandur', coords: [12.926, 77.676] },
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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusLayerRef = useRef<L.LayerGroup | null>(null);

  const cityKey = selectedCity && selectedCity !== 'All Cities' ? selectedCity : 'Bengaluru';
  const defaultCenter = CITY_COORDS[cityKey] || CITY_COORDS.Bengaluru;

  const [showNearby, setShowNearby] = useState(false);
  const [radiusKm, setRadiusKm] = useState(2.5);
  const [radiusCenter, setRadiusCenter] = useState<[number, number]>([12.9982, 77.553]); // Rajajinagar default
  const [exploreMode, setExploreMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const listingCoords = useMemo(() => {
    return listings.map((item, idx) => {
      const base =
        LOCALITY_COORDS[item.locality] ||
        CITY_COORDS[item.city] ||
        CITY_COORDS.Bengaluru;
      // Deterministic tiny offset so multiple listings in same locality don't stack
      const angle = (idx * 137.5 * Math.PI) / 180;
      const offset = 0.004 + (idx % 3) * 0.0025;
      const lat = base[0] + Math.sin(angle) * offset;
      const lng = base[1] + Math.cos(angle) * offset;
      return { listing: item, coords: [lat, lng] as [number, number] };
    });
  }, [listings]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
    });

    const tiles = L.tileLayer(
      'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 18 }
    ).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    const radiusGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tiles;
    markersLayerRef.current = markersGroup;
    radiusLayerRef.current = radiusGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      radiusLayerRef.current = null;
    };
  }, []);

  // Recenter when city changes or expanded toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView(defaultCenter, 12, { animate: true });
    setTimeout(() => map.invalidateSize(), 200);
  }, [cityKey, expanded]);

  // Switch tile layer style when Explore is toggled
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !tileLayerRef.current) return;
    tileLayerRef.current.setUrl(
      exploreMode
        ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
    );
  }, [exploreMode]);

  // Tap on map to move radius center when Show nearby areas is active
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (showNearby) {
        setRadiusCenter([e.latlng.lat, e.latlng.lng]);
      }
    };

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [showNearby]);

  // Render 2.5 km green dashed radius circle + center dot
  useEffect(() => {
    const group = radiusLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map) return;
    group.clearLayers();

    if (!showNearby) return;

    L.circle(radiusCenter, {
      radius: radiusKm * 1000,
      color: '#154E33',
      weight: 2,
      dashArray: '6 6',
      fillColor: '#154E33',
      fillOpacity: 0.08,
    }).addTo(group);

    L.circleMarker(radiusCenter, {
      radius: 5,
      color: '#FFFFFF',
      weight: 2,
      fillColor: '#154E33',
      fillOpacity: 1,
    }).addTo(group);
  }, [showNearby, radiusCenter, radiusKm]);

  // Render cluster pills & individual listing price pills
  useEffect(() => {
    const group = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map) return;
    group.clearLayers();

    // Show Bengaluru area clusters when Bengaluru or All Cities is selected
    if (cityKey === 'Bengaluru') {
      BENGALURU_CLUSTERS.forEach((cluster) => {
        const icon = L.divIcon({
          className: '!bg-transparent !border-0 !overflow-visible',
          html: `<div style="display:inline-flex;align-items:center;justify-content:center;width:max-content;background:#154E33;color:#ffffff;border:1.5px solid #0E3724;border-radius:9999px;padding:4px 11px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;box-shadow:0 3px 10px rgba(5,19,32,0.32);cursor:pointer;transform:translate(-50%,-50%);">${cluster.label}</div>`,
          iconSize: [0, 0],
        });
        const marker = L.marker(cluster.coords, { icon }).addTo(group);
        marker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          map.setView(cluster.coords, 14, { animate: true });
          onSelectLocality?.(cluster.locality);
        });
      });
    }

    // Individual listing price pills (white)
    listingCoords.forEach(({ listing, coords }) => {
      const rentK =
        listing.rent >= 1000
          ? `₹${Number((listing.rent / 1000).toFixed(1)).toString().replace(/\.0$/, '')}k`
          : `₹${listing.rent}`;
      const icon = L.divIcon({
        className: '!bg-transparent !border-0 !overflow-visible',
        html: `<div style="display:inline-flex;align-items:center;justify-content:center;width:max-content;background:#FFFFFF;color:#051320;border:1.5px solid #051320;border-radius:9999px;padding:3px 10px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;box-shadow:0 2px 8px rgba(5,19,32,0.22);cursor:pointer;transform:translate(-50%,-50%);">${rentK}</div>`,
        iconSize: [0, 0],
      });
      const marker = L.marker(coords, { icon }).addTo(group);
      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        onSelectListing(listing);
      });
    });
  }, [listingCoords, cityKey, onSelectListing, onSelectLocality]);

  const startNum = allFilteredCount === 0 ? 0 : (currentPage - 1) * 8 + 1;
  const endNum = Math.min(startNum + listings.length - 1, allFilteredCount);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: 2-Column Property Cards + Pagination */}
      {!expanded && (
        <div className="lg:col-span-5 xl:col-span-5 space-y-3">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {listings.map((listing, idx) => (
                  <PropertyCard
                    key={listing.id}
                    listing={listing}
                    onSelect={onSelectListing}
                    index={idx}
                    compact
                    mapCard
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
        } lg:sticky lg:top-20 h-[540px] lg:h-[calc(100vh-110px)] rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#EAEFEF] shadow-sm relative`}
      >
        <div
          ref={mapContainerRef}
          className={`w-full h-full ${showNearby ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Top-right Map Action Pills (Show nearby areas x, Explore, Fullscreen) */}
        <div className="absolute top-3.5 right-3.5 z-[500] flex flex-wrap items-center justify-end gap-2">
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2">
              {showNearby && (
                <button
                  type="button"
                  onClick={() => setRadiusKm((r) => (r === 2.5 ? 5 : r === 5 ? 1 : 2.5))}
                  className="px-3 py-1.5 rounded-lg bg-white border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold text-[#051320] cursor-pointer hover:bg-[#FAF6F2]"
                  title="Click to cycle radius (1 km / 2.5 km / 5 km)"
                >
                  Radius: {radiusKm} km
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowNearby((prev) => {
                    const next = !prev;
                    if (next && mapInstanceRef.current) {
                      const c = mapInstanceRef.current.getCenter();
                      setRadiusCenter([c.lat, c.lng]);
                    }
                    return next;
                  });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold transition-colors cursor-pointer ${
                  showNearby ? 'bg-[#154E33] text-white' : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
                }`}
              >
                <span>Show nearby areas</span>
                {showNearby && <X className="w-3.5 h-3.5" />}
              </button>
            </div>
            {showNearby && (
              <div className="px-2.5 py-1 rounded-md bg-white/95 border border-[#E2E8F0] shadow-xs text-[11px] font-medium text-[#334155]">
                Tap on map to change
              </div>
            )}
          </div>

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

        {/* Bottom-left Info Button */}
        <div className="absolute bottom-4 left-3.5 z-[500]">
          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            className="w-7 h-7 rounded-full bg-white hover:bg-[#FAF6F2] border border-[#CBD5E1] shadow-md flex items-center justify-center text-[#051320] cursor-pointer"
            aria-label="Map info"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          {infoOpen && (
            <div className="mt-2 w-64 rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-lg p-3 text-[11px] text-[#334155] space-y-1">
              <div className="font-semibold text-[#051320]">FlatX Interactive Map</div>
              <p>
                Click any green cluster to zoom into an area, click any price pill to view the listing, or enable &ldquo;Show nearby areas&rdquo; and tap on the map.
              </p>
            </div>
          )}
        </div>

        {/* Bottom-right Zoom & Locate Controls */}
        <div className="absolute bottom-4 right-3.5 z-[500] flex flex-col bg-white rounded-lg border border-[#CBD5E1] shadow-md overflow-hidden">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.setView(defaultCenter, 12, { animate: true })}
            className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC] border-b border-[#E2E8F0] cursor-pointer"
            aria-label="Reset map center"
          >
            <Crosshair className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC] border-b border-[#E2E8F0] cursor-pointer"
            aria-label="Zoom in"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomOut()}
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
