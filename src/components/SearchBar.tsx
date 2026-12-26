import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, MapPin, Search } from 'lucide-react';
import { BENGALURU_LOCALITIES } from '../data/listings';

const LOCATION_PLACEHOLDERS = [
  'Search locality or city (e.g. Indiranagar, HSR Layout)',
  'Search "nearby tech park"',
  'Search "your office address"',
];

interface SearchBarProps {
  initialQuery?: string;
  initialOffice?: string;
  onSearch: (params: { location: string; office: string; mode: 'location' | 'office' }) => void;
  compact?: boolean;
  glassy?: boolean;
}

export function SearchBar({
  initialQuery = '',
  initialOffice = '',
  onSearch,
  compact = false,
  glassy = false,
}: SearchBarProps) {
  const [mode, setMode] = useState<'location' | 'office'>('location');
  const [location, setLocation] = useState(initialQuery);
  const [office, setOffice] = useState(initialOffice);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % LOCATION_PLACEHOLDERS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ location: location.trim(), office: office.trim(), mode });
  };

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] transition-all ${
        glassy
          ? 'bg-white/55 backdrop-blur-xl border border-white/65 shadow-[0_18px_45px_rgba(5,19,32,0.22)]'
          : 'border border-[#E6DDD3]/90 shadow-[0_14px_36px_rgba(5,19,32,0.08)] bg-gradient-to-br from-[#FBF8F3] via-white to-[#EDF7F0]'
      } ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}
    >
      {/* Subtle diagonal soft-green accent wash in top-right corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-64 h-44 bg-gradient-to-bl from-[#046A28]/[0.09] via-[#046A28]/[0.03] to-transparent rounded-full blur-xl"
      />

      {/* Mode selector pill tabs */}
      <div className="relative inline-flex items-center gap-1 p-1 bg-[#F7EEE5]/90 border border-[#E6DDD3]/70 rounded-full mb-2.5">
        <button
          type="button"
          onClick={() => setMode('location')}
          className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'location'
              ? 'bg-white text-[#051320] shadow-[0_2px_8px_rgba(5,19,32,0.08)]'
              : 'text-[#475467] hover:text-[#051320]'
          }`}
        >
          <MapPin className={`w-3.5 h-3.5 ${mode === 'location' ? 'text-[#046A28]' : ''}`} />
          <span>Location</span>
          {mode === 'location' && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full bg-[#046A28]"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMode('office')}
          className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'office'
              ? 'bg-white text-[#051320] shadow-[0_2px_8px_rgba(5,19,32,0.08)]'
              : 'text-[#475467] hover:text-[#051320]'
          }`}
        >
          <Building2 className={`w-3.5 h-3.5 ${mode === 'office' ? 'text-[#046A28]' : ''}`} />
          <span>Office Address</span>
          {mode === 'office' && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full bg-[#046A28]"
            />
          )}
        </button>
      </div>

      {/* Unified Pill Search Input + Integrated Pill Search Button */}
      <form onSubmit={handleSubmit} className="relative">
        {/* Hand-drawn 3-line spark accent at top-right of Search button */}
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute -top-4 -right-2 w-6 h-6 text-[#046A28]"
        >
          <path
            d="M6 18 L9 6 M13 20 L20 10 M17 24 L26 20"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2 bg-white border border-[#E6DDD3] rounded-2xl sm:rounded-full p-1.5 sm:pl-4 shadow-[0_6px_20px_rgba(5,19,32,0.05)] focus-within:border-[#046A28] focus-within:ring-2 focus-within:ring-[#046A28]/15 transition-all">
          <div className="relative flex-1 min-w-0 flex items-center">
            {mode === 'location' ? (
              <>
                <MapPin className="w-4 h-4 text-[#046A28] ml-2.5 sm:ml-0 mr-2.5 shrink-0 pointer-events-none" />
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    list="flatx-locality-suggestions"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Search by locality or city"
                    className="relative z-10 w-full h-11 sm:h-11 pr-3 text-sm text-[#051320] bg-transparent border-0 focus:outline-none"
                  />
                  {!location && (
                    <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden pr-3">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={LOCATION_PLACEHOLDERS[placeholderIndex]}
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.35, ease: 'easeOut' }}
                          className="text-sm text-[#606060] truncate"
                        >
                          {LOCATION_PLACEHOLDERS[placeholderIndex]}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  )}
                </div>
                <datalist id="flatx-locality-suggestions">
                  {BENGALURU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                  <option value="Mumbai" />
                  <option value="Pune" />
                  <option value="Hyderabad" />
                  <option value="Gurugram" />
                  <option value="Delhi" />
                </datalist>
              </>
            ) : (
              <>
                <Building2 className="w-4 h-4 text-[#046A28] ml-2.5 sm:ml-0 mr-2.5 shrink-0 pointer-events-none" />
                <input
                  type="text"
                  value={office}
                  onChange={(e) => setOffice(e.target.value)}
                  placeholder="Enter workplace (e.g. Ecospace, ITPL, Embassy GolfLinks)"
                  aria-label="Search near office address"
                  className="w-full h-11 sm:h-11 pr-3 text-sm text-[#051320] placeholder:text-[#606060] bg-transparent border-0 focus:outline-none"
                />
              </>
            )}
          </div>

          <button
            type="submit"
            className="h-10 sm:h-10 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white rounded-xl sm:rounded-full bg-gradient-to-r from-[#046A28] via-[#065E24] to-[#03441A] hover:from-[#068232] hover:to-[#045821] shadow-[0_6px_16px_rgba(4,106,40,0.3)] ring-2 ring-white/80 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#046A28]"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
            <span aria-hidden="true" className="h-4 w-px bg-white/25 mx-0.5" />
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {!compact && (
        <div className="relative mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-[#606060]">
          <span className="font-medium mr-0.5">Popular:</span>
          {['Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield'].map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => {
                setMode('location');
                setLocation(area);
                onSearch({ location: area, office: '', mode: 'location' });
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 border border-[#E6DDD3] text-[#051320] font-medium hover:border-[#046A28] hover:bg-[#ECFDF1] hover:text-[#046A28] transition-all cursor-pointer shadow-2xs"
            >
              <MapPin className="w-3 h-3 text-[#046A28]" />
              <span>{area}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
