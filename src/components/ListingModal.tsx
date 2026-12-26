import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MapPin, ChevronLeft, ChevronRight, ShieldCheck, Info } from 'lucide-react';
import { Listing } from '../data/listings';
import { EASE_OUT_EXPO, formatINR, SafeImage } from './MotionPrimitives';

interface ListingModalProps {
  listing: Listing | null;
  onClose: () => void;
}

export function ListingModal({ listing, onClose }: ListingModalProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [reported, setReported] = useState(false);

  useEffect(() => {
    setPhotoIdx(0);
    setReported(false);
  }, [listing?.id]);

  useEffect(() => {
    if (!listing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [listing, onClose]);

  const photos = listing?.gallery?.length ? listing.gallery : listing ? [listing.image] : [];

  return (
    <AnimatePresence>
      {listing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#051320]/60 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="listing-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-[#E6DDD3]"
          >
            {/* Top close bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-sm border-b border-[#E6DDD3]">
              <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#667085]">
                <span>{listing.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>{listing.city}</span>
                <span aria-hidden="true">·</span>
                <span>{listing.availabilityNote}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#475467] hover:text-[#051320] hover:bg-[#F2F4F7] transition-colors"
                aria-label="Close property details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gallery */}
            <div className="relative aspect-[16/9] w-full bg-[#F2F4F7] overflow-hidden">
              <SafeImage
                src={photos[photoIdx] || listing.image}
                alt={`${listing.title} photo ${photoIdx + 1}`}
                fallbackTitle={listing.title}
                className="w-full h-full object-cover"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#051320] flex items-center justify-center shadow hover:bg-white transition-colors"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoIdx((prev) => (prev + 1) % photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#051320] flex items-center justify-center shadow hover:bg-white transition-colors"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/65 text-white text-xs font-medium tabular-nums">
                    {photoIdx + 1} / {photos.length} (showing preview of {listing.photosCount} photos)
                  </div>
                </>
              )}
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#E6DDD3]">
                <div className="space-y-2 max-w-xl">
                  <h2
                    id="listing-modal-title"
                    className="font-display text-2xl sm:text-3xl font-bold text-[#051320] tracking-tight"
                  >
                    {listing.title}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-sm text-[#475467]">
                    <MapPin className="w-4 h-4 text-[#667085] shrink-0" />
                    <span>{listing.address}</span>
                  </p>
                  <p className="text-xs font-medium text-[#667085] pt-1">
                    {listing.roomInfo} · {listing.bhk} · {listing.furnishing} · Posted by {listing.postedBy}
                  </p>
                </div>

                <div className="shrink-0 bg-[#F2F4F7] rounded-xl px-5 py-4 min-w-[200px]">
                  <div className="text-xs font-medium text-[#667085] mb-1">Monthly Rent</div>
                  <div className="font-display text-2xl font-bold text-[#051320] tabular-nums">
                    {formatINR(listing.rent)}
                    <span className="text-xs font-medium text-[#667085] ml-1">/mo</span>
                  </div>
                  <div className="text-xs text-[#475467] mt-1.5 tabular-nums">
                    Deposit: {formatINR(listing.deposit)} · Zero brokerage
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-7 space-y-6">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#051320] mb-2">
                      About this home
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475467]">{listing.description}</p>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#051320] mb-3">
                      Amenities & setup
                    </h3>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-[#475467]">
                      {listing.amenities.map((amenity) => (
                        <div key={amenity} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#046A28] shrink-0" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#051320] mb-2">
                      Lifestyle & flatmate preference
                    </h3>
                    <p className="text-sm text-[#475467]">
                      Preferred: <span className="font-medium text-[#051320]">{listing.flatmatePreference}</span>
                    </p>
                    <p className="text-xs text-[#667085] mt-1.5">
                      {listing.lifestyleTags.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-6">
                  <div className="border border-[#E6DDD3] rounded-xl p-5 space-y-3">
                    <h3 className="font-display text-base font-semibold text-[#051320]">
                      Sample Commute Distances
                    </h3>
                    <ul className="divide-y divide-[#F2F4F7] text-sm">
                      {listing.commuteHubs.map((hub) => (
                        <li
                          key={hub.name}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <span className="text-[#475467] truncate">{hub.name}</span>
                          <span className="text-[#051320] font-medium tabular-nums shrink-0">
                            {hub.distanceKm} km · {hub.mins} min
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Clear Static Mode notice for backend actions */}
                  <div className="bg-[#ECFDF1] border border-[#A7E8BC] rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <Info className="w-4 h-4 text-[#046A28] shrink-0 mt-0.5" />
                      <div className="text-xs leading-relaxed text-[#034F1E]">
                        <span className="font-semibold block mb-0.5">Static demo listing</span>
                        Direct contact delivery, phone OTP verification, and real-time availability checks require the FlatX backend service and are intentionally disabled in this preview.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1 text-xs text-[#667085]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#475467]" />
                      Broker moderation policy: 24h review
                    </span>
                    <button
                      type="button"
                      onClick={() => setReported(true)}
                      className="font-medium text-[#475467] hover:text-[#051320] underline underline-offset-2"
                    >
                      {reported ? 'Flag noted (demo only)' : 'Report broker'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
