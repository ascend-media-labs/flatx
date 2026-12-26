import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Camera, Heart, MapPin } from 'lucide-react';
import { Listing } from '../data/listings';
import { EASE_OUT_EXPO, formatINR, SafeImage } from './MotionPrimitives';

interface PropertyCardProps {
  listing: Listing;
  onSelect: (listing: Listing) => void;
  index?: number;
}

export function PropertyCard({ listing, onSelect, index = 0 }: PropertyCardProps) {
  const [saved, setSaved] = useState(false);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSaved((prev) => !prev);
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
      {/* Compact 16:10 Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2F4F7]">
        <SafeImage
          src={listing.image}
          alt={`${listing.title} in ${listing.locality}, ${listing.city}`}
          fallbackTitle={`${listing.locality} · ${listing.bhk}`}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#051320]/60 via-transparent to-[#051320]/20 pointer-events-none" />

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

        {/* Bottom Image Overlay: Photo Count + Posted Time */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-medium text-white">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#051320]/55 backdrop-blur-md">
            <Camera className="w-3 h-3" strokeWidth={1.8} />
            <span className="tabular-nums">{listing.photosCount} photos</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#051320]/55 backdrop-blur-md">
            {listing.postedAgo}
          </span>
        </div>
      </div>

      {/* Compact Structured Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#046A28] mb-1.5">
          <span className="px-2 py-0.5 rounded-md bg-[#FAF1E6] text-[#051320]">
            {listing.bhk}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#ECFDF1] text-[#046A28]">
            {listing.furnishing}
          </span>
        </div>

        <h3 className="font-display text-base sm:text-[17px] font-bold leading-snug text-[#051320] group-hover:text-[#046A28] transition-colors mb-1 line-clamp-1">
          {listing.title}
        </h3>

        <div className="flex items-center justify-between gap-2 text-xs text-[#475467] mb-3">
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
        <div className="mt-auto pt-3 border-t border-[#F0EAE2] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-display text-lg sm:text-xl font-extrabold text-[#051320] tabular-nums leading-none">
              {formatINR(listing.rent)}
              <span className="text-[11px] font-medium text-[#667085] ml-1">/mo</span>
            </div>
            <div className="text-[11px] text-[#667085] mt-1 tabular-nums">
              Deposit {formatINR(listing.deposit)}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(listing);
            }}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#ECFDF1] text-[#046A28] group-hover:bg-[#046A28] group-hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
