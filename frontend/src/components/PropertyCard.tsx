import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Camera, ChevronLeft, ChevronRight, Eye, Heart, Home, MapPin, Snowflake, Users } from 'lucide-react';
import { Listing } from '../data/listings';
import { EASE_OUT_EXPO, formatINR, SafeImage } from './MotionPrimitives';
import { useSavedListings } from '../hooks/useSavedListings';
import { useUserAuth } from '../hooks/useUserAuth';

interface PropertyCardProps {
  listing: Listing;
  onSelect: (listing: Listing) => void;
  index?: number;
  compact?: boolean;
  mapCard?: boolean;
}

export function PropertyCard({
  listing,
  onSelect,
  index = 0,
  compact = false,
  mapCard = false,
}: PropertyCardProps) {
  const navigate = useNavigate();
  const { user } = useUserAuth();
  const { isSaved, toggleSave } = useSavedListings();
  const saved = isSaved(listing.id);
  const [photoIdx, setPhotoIdx] = useState(0);
  const photos = listing.gallery?.length ? listing.gallery : [listing.image];
  const posterInitial = (listing.postedBy || 'F').charAt(0).toUpperCase();

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSave(listing.id);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev + 1) % photos.length);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25), ease: EASE_OUT_EXPO }}
      onClick={() => onSelect(listing)}
      className="group flex flex-col bg-white border border-[#E6DDD3] rounded-2xl overflow-hidden cursor-pointer shadow-[0_6px_22px_rgba(5,19,32,0.05)] hover:border-[#046A28]/45 hover:shadow-[0_16px_36px_rgba(5,19,32,0.1)] hover:-translate-y-1 transition-all duration-300 focus-within:ring-2 focus-within:ring-[#046A28]"
    >
      {/* Image Container with Interactive Carousel */}
      <div
        className={`relative w-full overflow-hidden bg-[#F2F4F7] ${
          mapCard ? 'h-32 sm:h-36' : compact ? 'h-52 sm:h-56 lg:h-60' : 'aspect-[16/10]'
        }`}
      >
        <SafeImage
          src={
            listing.photosCount === 0
              ? '/no-photos-placeholder.jpg'
              : photos[photoIdx] || listing.image
          }
          alt={`${listing.title} in ${listing.locality}, ${listing.city}`}
          fallbackTitle={`${listing.locality} · ${listing.bhk}`}
          className="block w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        {listing.photosCount > 0 && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#051320]/60 via-transparent to-[#051320]/20 pointer-events-none" />
        )}

        {/* Left & Right Carousel Arrows */}
        {listing.photosCount > 0 && photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-[#051320] flex items-center justify-center shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-[#051320] flex items-center justify-center shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Top Pills: Property Type + Save Heart */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold uppercase tracking-wide text-[#051320] shadow-xs">
            {listing.propertyType}
          </span>

          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={saved ? 'Remove from saved' : 'Save listing'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-[#051320] shadow-xs transition-transform active:scale-90 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                saved ? 'fill-[#046A28] text-[#046A28]' : 'text-[#475467]'
              }`}
            />
          </button>
        </div>

        {/* Bottom-Center Carousel Dots + Photo Count */}
        {listing.photosCount > 0 && (
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[11px] font-medium text-white">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#051320]/55 backdrop-blur-md">
              <Camera className="w-3 h-3" strokeWidth={1.8} />
              <span className="tabular-nums">{listing.photosCount} photos</span>
            </span>

            {photos.length > 1 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/45 backdrop-blur-xs">
                {photos.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoIdx(idx);
                    }}
                    aria-label={`View photo ${idx + 1}`}
                    className={`rounded-full transition-all cursor-pointer ${
                      idx === photoIdx ? 'w-2 h-2 bg-white' : 'w-1.5 h-1.5 bg-white/55 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            )}

            <span className="w-12" />
          </div>
        )}
      </div>

      {/* Compact Structured Content */}
      <div className={`flex flex-col flex-1 ${mapCard ? 'p-2.5' : compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#046A28] mb-1">
          <span className="px-2 py-0.5 rounded-md bg-[#FAF1E6] text-[#051320]">
            {listing.bhk}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#ECFDF1] text-[#046A28]">
            {listing.furnishing}
          </span>
        </div>

        <h3
          className={`font-display font-bold leading-snug text-[#051320] group-hover:text-[#046A28] transition-colors mb-1 line-clamp-1 ${
            compact ? 'text-sm sm:text-[15px]' : 'text-base sm:text-[17px]'
          }`}
        >
          {listing.title}
        </h3>

        <div
          className={`flex items-center justify-between gap-2 text-xs text-[#475467] ${
            compact ? 'mb-2' : 'mb-3'
          }`}
        >
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#046A28] shrink-0" strokeWidth={1.8} />
            <span className="truncate">
              {listing.locality}, {listing.city}
            </span>
          </span>
          <span className="text-[11px] text-[#667085] truncate shrink-0 max-w-[45%]">
            {listing.roomInfo.split('·')[0].trim()}
          </span>
        </div>

        {/* Bottom Pricing + Pill CTA Row */}
        <div className={`mt-auto border-t border-[#F0EAE2] flex items-center justify-between ${mapCard ? 'pt-2 gap-2' : 'pt-3 gap-3'}`}>
          <div className="min-w-0">
            <div className={`font-display font-extrabold text-[#051320] tabular-nums leading-none whitespace-nowrap ${mapCard ? 'text-base' : 'text-lg sm:text-xl'}`}>
              {formatINR(listing.rent)}
              <span className="text-[11px] font-medium text-[#667085] ml-1">/mo</span>
            </div>
            <div className="text-[11px] text-[#667085] mt-1 tabular-nums whitespace-nowrap">
              Deposit {formatINR(listing.deposit)}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(listing);
            }}
            className={`inline-flex items-center gap-1 rounded-full font-semibold bg-[#ECFDF1] text-[#046A28] group-hover:bg-[#046A28] group-hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              mapCard ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
            }`}
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
        {/* Feature Pills Row (Gender, Furnishing, Spot/BHK, Amenity +N) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {listing.flatmatePreference && listing.flatmatePreference !== 'Any' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[11px] font-medium text-[#344054]">
              <Eye className="w-3 h-3 text-[#475467]" />
              <span>{listing.flatmatePreference}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[11px] font-medium text-[#344054]">
            <Home className="w-3 h-3 text-[#475467]" />
            <span>{listing.furnishing}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[11px] font-medium text-[#344054]">
            <Users className="w-3 h-3 text-[#475467]" />
            <span>{listing.roomInfo.split('·')[0].trim()}</span>
          </span>
          {listing.amenities.includes('AC') && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[11px] font-medium text-[#344054]">
              <Snowflake className="w-3 h-3 text-[#475467]" />
              <span>AC</span>
            </span>
          )}
          {listing.amenities.length > 1 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[11px] font-semibold text-[#344054]">
              +{listing.amenities.length}
            </span>
          )}
        </div>

        {/* Bottom Poster + Posted Time Row */}
        <div className="mt-2 pt-2 border-t border-[#F5F0EA] flex items-center justify-between gap-2 text-[11px] text-[#667085]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <span className="w-5 h-5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[#154E33] font-bold text-[10px] flex items-center justify-center shrink-0">
              {posterInitial}
            </span>
            <span className="font-medium text-[#344054] truncate">{listing.postedBy}</span>
          </span>
          <span className="shrink-0">{listing.postedAgo}</span>
        </div>
      </div>
    </motion.article>
  );
}
