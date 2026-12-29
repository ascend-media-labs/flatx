import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid,
  Heart,
  Mail,
  MapPin,
  Megaphone,
  Search,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { Listing } from '../data/listings';
import { EASE_OUT_EXPO, formatINR, SafeImage } from './MotionPrimitives';
import { useSavedListings } from '../hooks/useSavedListings';
import { useUserAuth } from '../hooks/useUserAuth';
import { useListings } from '../hooks/useListings';
import { PropertyCard } from './PropertyCard';

interface ListingModalProps {
  listing: Listing | null;
  onClose: () => void;
}

export function ListingModal({ listing, onClose }: ListingModalProps) {
  const navigate = useNavigate();
  const { user } = useUserAuth();
  const { isSaved, toggleSave } = useSavedListings();
  const allListings = useListings();

  const [activeListing, setActiveListing] = useState<Listing | null>(listing);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [reported, setReported] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [landmarkQuery, setLandmarkQuery] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileListingIdx, setProfileListingIdx] = useState(0);
  const [profileContactOpen, setProfileContactOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [savePopup, setSavePopup] = useState<{ open: boolean; saved: boolean }>({
    open: false,
    saved: false,
  });
  const savePopupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveListing(listing);
    setPhotoIdx(0);
    setLightboxOpen(false);
    setReported(false);
    setReportModalOpen(false);
    setShareModalOpen(false);
    setProfileModalOpen(false);
    setProfileListingIdx(0);
    setProfileContactOpen(false);
    setReportReason('');
    setReportDetails('');
    setContactOpen(false);
    setLandmarkQuery('');
    setSavePopup({ open: false, saved: false });
  }, [listing]);

  useEffect(() => {
    return () => {
      if (savePopupTimerRef.current) {
        window.clearTimeout(savePopupTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!activeListing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (shareModalOpen) setShareModalOpen(false);
        else if (reportModalOpen) setReportModalOpen(false);
        else if (profileModalOpen) setProfileModalOpen(false);
        else if (lightboxOpen) setLightboxOpen(false);
        else onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeListing, lightboxOpen, onClose]);

  const photos = useMemo(() => {
    if (!activeListing) return [];
    const base = activeListing.gallery?.length ? activeListing.gallery : [activeListing.image];
    // Pad up to 5 slots cleanly for the 5-photo bento grid
    const padded = [...base];
    while (padded.length < 5) {
      padded.push(base[padded.length % base.length]);
    }
    return padded;
  }, [activeListing]);

  const similarListings = useMemo(() => {
    if (!activeListing) return [];
    return allListings
      .filter((item) => item.id !== activeListing.id)
      .sort((a, b) => {
        const aSame = a.locality === activeListing.locality ? 0 : 1;
        const bSame = b.locality === activeListing.locality ? 0 : 1;
        return aSame - bSame;
      })
      .slice(0, 4);
  }, [allListings, activeListing]);

  const listerListings = useMemo(() => {
    if (!activeListing) return [];
    const bySameLister = allListings.filter(
      (item) => item.postedBy === activeListing.postedBy
    );
    return bySameLister.length > 0 ? bySameLister : [activeListing];
  }, [allListings, activeListing]);

  const handleSaveClick = () => {
    if (!activeListing) return;
    const willSave = !isSaved(activeListing.id);
    toggleSave(activeListing.id);
    setSavePopup({ open: true, saved: willSave });
    if (savePopupTimerRef.current) {
      window.clearTimeout(savePopupTimerRef.current);
    }
    savePopupTimerRef.current = window.setTimeout(() => {
      setSavePopup((prev) => ({ ...prev, open: false }));
      savePopupTimerRef.current = null;
    }, 4500);
  };

  const shareUrl = activeListing
    ? `${window.location.origin}/listings?listing=${encodeURIComponent(activeListing.id)}&source=mutual_shared`
    : window.location.href;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setSharedCopied(true);
      window.setTimeout(() => setSharedCopied(false), 1800);
    } catch {
      setSharedCopied(true);
    }
  };

  const handleChatOnFlatX = () => {
    setContactOpen(false);
    setProfileContactOpen(false);
    setProfileModalOpen(false);
    onClose();
    if (user) {
      navigate('/messages');
    } else {
      sessionStorage.setItem('flatx_post_login_redirect', '/messages');
      navigate('/login?redirect=%2Fmessages');
    }
  };

  const renderContactDropdown = (alignRight = false) => (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
      className={`absolute ${alignRight ? 'right-0' : 'left-0'} mt-2 w-72 rounded-xl bg-white border border-[#E2E8F0] shadow-[0_14px_36px_rgba(5,19,32,0.14)] overflow-hidden z-30`}
    >
      <div className="px-4 py-2.5 border-b border-[#E2E8F0]">
        <p className="text-xs font-semibold text-[#051320]">Choose contact method</p>
      </div>
      <button
        type="button"
        onClick={handleChatOnFlatX}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF6F2] transition-colors text-left cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <svg className="w-4 h-4 shrink-0 text-[#154E33]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 4L19 20M19 4L5 20"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className="text-sm font-medium text-[#051320] leading-tight">
              Chat on FlatX
            </div>
            <div className="text-xs text-[#64748B] mt-0.5">
              Message directly
            </div>
          </div>
        </div>
        <Mail className="w-4 h-4 text-[#475467] shrink-0" />
      </button>
    </motion.div>
  );

  const saved = Boolean(activeListing && isSaved(activeListing.id));
  const mapQuery = activeListing
    ? encodeURIComponent(
      landmarkQuery.trim()
        ? `${activeListing.locality}, ${activeListing.city} near ${landmarkQuery.trim()}`
        : `${activeListing.address || activeListing.locality}, ${activeListing.city}`
    )
    : '';

  return (
    <AnimatePresence>
      {activeListing && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-50 bg-white overflow-y-auto flatx-scrollbar"
          role="dialog"
          aria-modal="true"
          aria-labelledby="listing-modal-title"
        >
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#E6DDD3] px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF6F2] hover:bg-[#F3DFC8] border border-[#E6DDD3] text-xs font-semibold text-[#051320] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Listings</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-[#D0D5DD] text-[#475467] hover:text-[#051320] cursor-pointer"
              aria-label="Close property details"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          {/* 1. Top Beige Band with 5-Photo Bento Gallery */}
          <section className="bg-[#FAF1E6]/80 border-b border-[#E6DDD3] px-4 sm:px-8 lg:px-12 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Large Main Photo */}
              <button
                type="button"
                onClick={() => {
                  setPhotoIdx(0);
                  setLightboxOpen(true);
                }}
                className="lg:col-span-6 h-[260px] sm:h-[340px] lg:h-[372px] rounded-2xl overflow-hidden bg-[#E6DDD3] cursor-pointer group"
              >
                <SafeImage
                  src={photos[0]}
                  alt={activeListing.title}
                  fallbackTitle={activeListing.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </button>

              {/* Right 2x2 Sub-Gallery */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                {photos.slice(1, 5).map((src, idx) => {
                  const isLast = idx === 3;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setPhotoIdx(idx + 1);
                        setLightboxOpen(true);
                      }}
                      className="relative h-[124px] sm:h-[164px] lg:h-[180px] rounded-2xl overflow-hidden bg-[#E6DDD3] cursor-pointer group"
                    >
                      <SafeImage
                        src={src}
                        alt={`${activeListing.title} photo ${idx + 2}`}
                        fallbackTitle={activeListing.locality}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      {isLast && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPhotoIdx(0);
                            setLightboxOpen(true);
                          }}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-[#051320]/20 shadow-md text-xs font-semibold text-[#051320] cursor-pointer"
                        >
                          <Grid className="w-3.5 h-3.5" />
                          <span>Show all {activeListing.photosCount} photos</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. Property Details + Right Posted By Card */}
          <section className="px-4 sm:px-8 lg:px-12 py-8 space-y-6">
            {/* Title & Action Pills */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2">
                <h1
                  id="listing-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#051320] tracking-tight"
                >
                  {activeListing.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#475467]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#667085]" />
                    <span>{activeListing.locality}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-4 h-4 text-[#667085]" />
                    <span>{activeListing.bhk}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#667085]" />
                    <span>{activeListing.roomInfo.split('·')[0].trim()}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <motion.button
                  type="button"
                  onClick={handleSaveClick}
                  whileTap={{ scale: 0.93 }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold cursor-pointer transition-colors ${saved ? 'bg-[#ECFDF1] text-[#046A28]' : 'bg-white text-[#051320] hover:bg-[#FAF6F2]'
                    }`}
                >
                  <motion.span
                    key={saved ? 'saved' : 'unsaved'}
                    initial={{ scale: 0.7 }}
                    animate={{ scale: saved ? [1, 1.35, 1] : 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                    className="inline-flex items-center"
                  >
                    <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#046A28] text-[#046A28]' : ''}`} />
                  </motion.span>
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </motion.button>
                <button
                  type="button"
                  onClick={() => {
                    setSharedCopied(false);
                    setShareModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6F2] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold text-[#051320] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReportReason('');
                    setReportDetails('');
                    setReportModalOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold cursor-pointer transition-colors ${reported
                    ? 'bg-[#FEF2F2] text-[#B91C1C]'
                    : 'bg-white hover:bg-[#FEF2F2] text-[#051320]'
                    }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{reported ? 'Reported' : 'Report'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 8 Cols: Rent/Deposit, Availability, Amenities, Description */}
              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-10 sm:gap-16 py-2">
                  <div>
                    <div className="text-xs text-[#667085] font-medium">Room Rent</div>
                    <div className="font-display text-2xl font-extrabold text-[#051320] tabular-nums mt-0.5">
                      {formatINR(activeListing.rent)}
                    </div>
                  </div>
                  <div className="h-10 w-px bg-[#E6DDD3] hidden sm:block" />
                  <div>
                    <div className="text-xs text-[#667085] font-medium">Room Deposit</div>
                    <div className="font-display text-2xl font-extrabold text-[#051320] tabular-nums mt-0.5">
                      {formatINR(activeListing.deposit)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#475467]">
                  <Calendar className="w-4 h-4 text-[#667085]" />
                  <span>Available from: {activeListing.availabilityNote}</span>
                </div>

                {/* Amenity & Preference Pills */}
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-[#FAF1E6] text-[#051320] text-xs font-medium">
                    🏠 {activeListing.furnishing === 'Fully Furnished' ? 'Furnished' : activeListing.furnishing}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[#FAF1E6] text-[#051320] text-xs font-medium">
                    👥 {activeListing.flatmatePreference}
                  </span>
                  {activeListing.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="px-3 py-1.5 rounded-full bg-[#FAF1E6] text-[#051320] text-xs font-medium"
                    >
                      ⚡ {amenity}
                    </span>
                  ))}
                  {activeListing.lifestyleTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 rounded-full bg-[#FAF1E6] text-[#051320] text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Description */}
                <p className="text-sm leading-relaxed text-[#344054]">
                  {activeListing.description}
                </p>

                <div className="pt-2 flex items-center gap-2 text-xs text-[#667085]">
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>{activeListing.postedAgo}</span>
                  <span>|</span>
                  <span>Posted by {activeListing.postedBy}</span>
                </div>
              </div>

              {/* Right 4 Cols: Posted by Card */}
              <div className="lg:col-span-4">
                <div className="rounded-2xl bg-[#FAF1E6]/90 border border-[#E6DDD3] p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#154E33] text-white font-bold flex items-center justify-center text-sm shrink-0">
                      {(activeListing.postedBy || 'F').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#051320]">
                        Posted by {activeListing.postedBy}
                      </div>
                      <div className="text-xs text-[#667085]">{activeListing.locality}, {activeListing.city}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileListingIdx(0);
                      setProfileContactOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#046A28] hover:underline cursor-pointer"
                  >
                    <span>See profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setContactOpen((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D1117] hover:bg-[#1E5B3A] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                    >
                      <span>Contact Lister</span>
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {contactOpen && renderContactDropdown(false)}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Find on Map Section */}
          <section className="bg-[#FAF1E6]/70 border-y border-[#E6DDD3] px-4 sm:px-8 lg:px-12 py-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#051320]">Find on map</h2>

            <div className="relative max-w-xs">
              <Search className="w-4 h-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={landmarkQuery}
                onChange={(e) => setLandmarkQuery(e.target.value)}
                placeholder="Check Distance from office/landmark"
                className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#1E5B3A]"
              />
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-[#051320] bg-white h-[280px] sm:h-[340px]">
              <iframe
                title={`Map of ${activeListing.locality}`}
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="text-[11px] text-[#667085] space-y-0.5">
              <div className="font-medium text-[#475467]">
                Location in {activeListing.locality}, {activeListing.city}
              </div>
              <p>
                Heads-up: This location is close to the flat but might not be spot-on. Feel free to double-check with the lister!
              </p>
            </div>
          </section>

          {/* 4. Similar Listings Section */}
          {similarListings.length > 0 && (
            <section className="px-4 sm:px-8 lg:px-12 py-8 space-y-5 bg-white">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                  Similar listings in {activeListing.locality}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/listings');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6F2] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold text-[#051320] cursor-pointer"
                >
                  <span>View all listings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {similarListings.map((item, idx) => (
                  <PropertyCard
                    key={item.id}
                    listing={item}
                    compact
                    index={idx}
                    onSelect={(selected) => {
                      setActiveListing(selected);
                      setPhotoIdx(0);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Fullscreen Lightbox Viewer */}
          {lightboxOpen && (
            <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setPhotoIdx((p) => (p - 1 + photos.length) % photos.length)}
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer mr-4"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <img
                src={photos[photoIdx]}
                alt={`${activeListing.title} full view`}
                className="max-h-[82vh] max-w-[82vw] rounded-2xl object-contain"
              />
              <button
                type="button"
                onClick={() => setPhotoIdx((p) => (p + 1) % photos.length)}
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer ml-4"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}

          {/* Lister Profile View */}
          <AnimatePresence>
            {profileModalOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="fixed inset-0 z-[72] bg-white overflow-y-auto flatx-scrollbar"
                role="dialog"
                aria-modal="true"
                aria-labelledby="lister-profile-name"
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Column: Lister Profile Card */}
                    <div className="lg:col-span-7 rounded-2xl bg-[#FAF2E8] border border-[#EDE3D6] p-6 sm:p-8 space-y-6">
                      {/* Banner + Avatar */}
                      <div className="relative">
                        <div className="relative h-48 sm:h-56 w-full rounded-xl overflow-hidden bg-[#FAF3E8] border border-[#E8DFD3]">
                          <img
                            src="/lister-profile-banner.jpg"
                            alt="Your future flatmate is here – chat with me on FlatX."
                            className="w-full h-full object-cover object-center"
                          />
                        </div>

                        {/* Overlapping Initials Avatar */}
                        <div className="absolute -bottom-9 left-6 w-20 h-20 rounded-full bg-[#EDF2F7] border-4 border-white shadow-md flex items-center justify-center text-xl font-semibold text-[#051320]">
                          {(activeListing.postedBy || 'FX').slice(0, 2).toUpperCase()}
                        </div>
                      </div>

                      {/* Name + Pro Badge + Contact Lister */}
                      <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2
                            id="lister-profile-name"
                            className="text-2xl font-bold text-[#051320] tracking-tight"
                          >
                            {activeListing.postedBy}
                          </h2>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#1F2421] to-[#3A3528] text-[#F5C563] text-xs font-semibold shadow-xs">
                            <span>Pro</span>
                          </span>
                        </div>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setProfileContactOpen((prev) => !prev)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1F2421] to-[#3A3528] border-2 border-[#051320] shadow-[2px_2px_0px_#D49A59] text-xs font-semibold text-[#F5C563] cursor-pointer hover:opacity-95 transition-opacity"
                          >
                            <span>Contact Lister</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>

                          <AnimatePresence>
                            {profileContactOpen && renderContactDropdown(true)}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Profile Overview */}
                      <div className="space-y-3 pt-1">
                        <h3 className="text-base font-bold text-[#051320]">
                          Profile Overview
                        </h3>
                        <p className="text-sm text-[#475467] leading-relaxed">
                          {activeListing.postedBy} is a lister. You can contact them to discuss about the listing.
                        </p>
                        <p className="text-sm text-[#475467] leading-relaxed">
                          FlatX tip: It&apos;s always suggested to verify the flats through visits before transferring any token amount.
                        </p>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setProfileModalOpen(false)}
                          className="px-6 py-2 rounded-xl bg-white hover:bg-[#FAF6F2] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-sm font-semibold text-[#051320] cursor-pointer transition-colors"
                        >
                          Back
                        </button>
                      </div>
                    </div>

                    {/* Right Column: Active Listing */}
                    <div className="lg:col-span-5 space-y-4">
                      <h3 className="text-xl font-semibold text-[#051320] tracking-tight">
                        {activeListing.postedBy}&apos;s Active Listing
                      </h3>

                      <PropertyCard
                        listing={listerListings[profileListingIdx] || activeListing}
                        onSelect={(selected) => {
                          setActiveListing(selected);
                          setPhotoIdx(0);
                          setProfileModalOpen(false);
                        }}
                      />

                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setProfileListingIdx((prev) =>
                              (prev - 1 + listerListings.length) % listerListings.length
                            )
                          }
                          disabled={listerListings.length <= 1}
                          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${listerListings.length <= 1
                            ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                            : 'border-[#051320] bg-white hover:bg-[#FAF6F2] text-[#051320] cursor-pointer shadow-[2px_2px_0px_#051320]'
                            }`}
                          aria-label="Previous active listing"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProfileListingIdx((prev) => (prev + 1) % listerListings.length)
                          }
                          disabled={listerListings.length <= 1}
                          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${listerListings.length <= 1
                            ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                            : 'border-[#051320] bg-[#F3DFC8] hover:bg-[#EBD0B0] text-[#051320] cursor-pointer shadow-[2px_2px_0px_#051320]'
                            }`}
                          aria-label="Next active listing"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Share Listing Modal */}
          <AnimatePresence>
            {shareModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setShareModalOpen(false)}
                className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="share-listing-title"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[540px] bg-white rounded-2xl shadow-[0_24px_60px_rgba(5,19,32,0.22)] p-6 sm:p-7 space-y-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-center gap-2.5">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F3DFC8]/75 text-[#051320]">
                        <Share2 className="w-4 h-4" />
                      </span>
                      <h2
                        id="share-listing-title"
                        className="text-xl font-bold text-[#051320] tracking-tight"
                      >
                        Share this listing
                      </h2>
                    </div>
                    <p className="text-sm text-[#4B5563]">
                      Share this amazing place with your friends and family
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
                      Share on social media
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold transition-colors"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                        </svg>
                        <span>Facebook</span>
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Check out this FlatX listing: ${activeListing.title} - ${shareUrl}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-sm font-semibold transition-colors"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.67-1.4 1.29-1.93 1.37-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.19-4.96-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39.01.56.01.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.69-.17 1.36z" />
                        </svg>
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0A66C2] hover:bg-[#0958A8] text-white text-sm font-semibold transition-colors"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                        </svg>
                        <span>LinkedIn</span>
                      </a>
                      <a
                        href={`mailto:?subject=${encodeURIComponent(`FlatX: ${activeListing.title}`)}&body=${encodeURIComponent(`Check out this listing on FlatX:\n${shareUrl}`)}`}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#6B7280] hover:bg-[#5B6270] text-white text-sm font-semibold transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Email</span>
                      </a>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-4 rounded-full bg-[#F3DFC8]" aria-hidden="true" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
                        Or copy the link
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2 bg-white">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#475467]">
                        <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                        <span>Direct link</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs font-mono text-[#334155] break-all select-all">
                          {shareUrl}
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyShareLink}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3DFC8]/80 hover:bg-[#F3DFC8] text-xs font-semibold text-[#051320] transition-colors shrink-0 cursor-pointer"
                        >
                          {sharedCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#154E33]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Report Listing Modal */}
          <AnimatePresence>
            {reportModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setReportModalOpen(false)}
                className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="report-listing-title"
              >
                <motion.form
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reportReason) return;
                    setReported(true);
                    setReportModalOpen(false);
                    setReportReason('');
                    setReportDetails('');
                  }}
                  className="w-full max-w-[540px] bg-white rounded-2xl shadow-[0_24px_60px_rgba(5,19,32,0.22)] p-6 sm:p-7 space-y-5"
                >
                  <div>
                    <h2
                      id="report-listing-title"
                      className="text-xl font-bold text-[#051320] tracking-tight"
                    >
                      Report Listing
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Help us keep FlatX safe. Please provide details about the issue.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="report-reason"
                      className="block text-sm font-medium text-[#1E293B]"
                    >
                      Reason for reporting
                    </label>
                    <div className="relative">
                      <select
                        id="report-reason"
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        className={`w-full appearance-none rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 pr-10 text-sm focus:border-[#154E33] focus:outline-none focus:ring-2 focus:ring-[#154E33]/15 ${reportReason ? 'text-[#051320]' : 'text-[#64748B]'
                          }`}
                      >
                        <option value="" disabled>
                          Select a reason
                        </option>
                        <option value="Fake or misleading listing">
                          Fake or misleading listing
                        </option>
                        <option value="Property already rented / unavailable">
                          Property already rented / unavailable
                        </option>
                        <option value="Incorrect rent or deposit">
                          Incorrect rent or deposit
                        </option>
                        <option value="Broker / spam listing">
                          Broker / spam listing
                        </option>
                        <option value="Inappropriate photos or content">
                          Inappropriate photos or content
                        </option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="report-details"
                      className="block text-sm font-medium text-[#1E293B]"
                    >
                      Additional Details (Optional)
                    </label>
                    <textarea
                      id="report-details"
                      rows={4}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Provide more information about the issue..."
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#051320] placeholder:text-[#94A3B8] focus:border-[#154E33] focus:outline-none focus:ring-2 focus:ring-[#154E33]/15 resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setReportModalOpen(false)}
                      className="px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm font-medium text-[#051320] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!reportReason}
                      className={`px-5 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${reportReason
                        ? 'bg-[#154E33] hover:bg-[#11402A] cursor-pointer'
                        : 'bg-[#94B4A2] cursor-not-allowed'
                        }`}
                    >
                      Submit Report
                    </button>
                  </div>
                </motion.form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Save Pop-up Animation Toast */}
          <AnimatePresence>
            {savePopup.open && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                role="status"
                aria-live="polite"
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] w-max max-w-[92vw] rounded-full bg-white/25 backdrop-blur-2xl backdrop-saturate-150 border border-white/60 shadow-[0_16px_44px_rgba(5,19,32,0.18),inset_0_1px_1px_rgba(255,255,255,0.8)] px-4 py-2.5 flex items-center gap-3 text-[#051320]"
              >
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${savePopup.saved ? 'bg-[#ECFDF1] text-[#046A28]' : 'bg-[#FAF6F2] text-[#475467]'
                    }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${savePopup.saved ? 'fill-[#046A28] text-[#046A28]' : ''
                      }`}
                  />
                </span>
                <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#051320]">
                  {savePopup.saved
                    ? user
                      ? 'Saved to your flats list!'
                      : 'Saved! Login to view your saved flats & images'
                    : 'Removed from saved flats'}
                </span>
                {savePopup.saved && !user && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavePopup({ open: false, saved: false });
                      onClose();
                      sessionStorage.setItem('flatx_post_login_redirect', '/listings?saved=true');
                      navigate('/login?redirect=%2Flistings%3Fsaved%3Dtrue');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#154E33] text-white text-[12px] font-semibold hover:bg-[#11402A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Login</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
                {savePopup.saved && user && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavePopup({ open: false, saved: false });
                      onClose();
                      navigate('/listings?saved=true');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#154E33] text-white text-[12px] font-semibold hover:bg-[#11402A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>View Saved</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSavePopup((prev) => ({ ...prev, open: false }))}
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#051320]/60 hover:text-[#051320] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
                  aria-label="Close save notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
