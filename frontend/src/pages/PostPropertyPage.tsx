import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, Calendar, Check, CheckCircle2, Info, UploadCloud, X } from 'lucide-react';
import { CITIES } from '../data/listings';
import { PageTransition } from '../components/MotionPrimitives';
import { useUserAuth } from '../hooks/useUserAuth';

const PRESET_PHOTOS = [
  {
    label: 'Indiranagar 2BHK',
    url: '/src/assets/images/listing_indiranagar_2bhk_1798266294624.jpg',
  },
  {
    label: 'Koramangala Room',
    url: '/src/assets/images/listing_koramangala_studio_1798266297772.jpg',
  },
  {
    label: 'HSR Gated Flat',
    url: '/src/assets/images/listing_hsr_gated_flat_1798266294652.jpg',
  },
  {
    label: 'Whitefield Modern',
    url: '/src/assets/images/listing_whitefield_modern_1798266297302.jpg',
  },
];

const FLAT_SIZES = ['1 BHK', '2 BHK', '3 BHK', '4+ BHK'] as const;
const FURNISHING_PILLS = [
  { label: 'Furnished', value: 'Fully Furnished', icon: '🛋️' },
  { label: 'Semi-Furnished', value: 'Semi-Furnished', icon: '🏠' },
  { label: 'Unfurnished', value: 'Unfurnished', icon: '📦' },
] as const;
const FLAT_AMENITIES = [
  { label: 'WiFi', icon: '📶' },
  { label: 'Parking', icon: '🚗' },
  { label: 'Lift', icon: '🏢' },
  { label: 'Power Backup', icon: '⚡' },
  { label: 'AC', icon: '❄️' },
  { label: 'Water Heater', icon: '🚿' },
  { label: 'Balcony', icon: '🏡' },
  { label: 'TV', icon: '📺' },
  { label: 'Sofa', icon: '🛋️' },
  { label: 'Refrigerator', icon: '🧊' },
  { label: 'Microwave', icon: '🍳' },
  { label: 'Washing Machine', icon: '🧺' },
] as const;
const GENDER_PILLS = [
  { label: 'Any', icon: '👥' },
  { label: 'Male', icon: '👨' },
  { label: 'Female', icon: '👩' },
] as const;
const HOUSE_RULES = [
  { label: 'Veg Only', icon: '🌿' },
  { label: 'No Alcohol', icon: '🚫🍷' },
  { label: 'No Smoking', icon: '🚭' },
  { label: 'Pet Friendly', icon: '🐾' },
  { label: 'Guests Allowed', icon: '👥' },
  { label: 'Party Allowed', icon: '🎉' },
] as const;

export function PostPropertyPage() {
  const navigate = useNavigate();
  const { user } = useUserAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: The Essentials
  const [listingType, setListingType] = useState<'Room for Rent' | 'Entire Flat'>('Entire Flat');
  const [city, setCity] = useState('Bengaluru');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [rent, setRent] = useState('');
  const [deposit, setDeposit] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');
  const [isBroker, setIsBroker] = useState<boolean>(false);
  const [flatSize, setFlatSize] = useState<string>('2 BHK');

  // Step 2: Describe Your Space
  const [title, setTitle] = useState('');
  const [furnishing, setFurnishing] = useState<string>('Fully Furnished');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [flatmatePref, setFlatmatePref] = useState<string>('Any');
  const [selectedRules, setSelectedRules] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  // Step 3: Photos & Publish
  const [imageUrl, setImageUrl] = useState(PRESET_PHOTOS[0].url);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoFiles = (files: FileList | null) => {
    if (!files) return;
    const urls = Array.from(files)
      .slice(0, 20 - uploadedPhotos.length)
      .map((file) => URL.createObjectURL(file));
    if (urls.length > 0) {
      setUploadedPhotos((prev) => [...prev, ...urls]);
    }
  };

  const progressPct = step === 1 ? 33 : step === 2 ? 67 : 100;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const clearAll = () => {
    setStep(1);
    setListingType('Entire Flat');
    setCity('Bengaluru');
    setArea('');
    setAddress('');
    setRent('');
    setDeposit('');
    setAvailableFrom('');
    setIsBroker(false);
    setFlatSize('2 BHK');
    setTitle('');
    setFurnishing('Fully Furnished');
    setSelectedAmenities([]);
    setFlatmatePref('Any');
    setSelectedRules([]);
    setDescription('');
    setImageUrl(PRESET_PHOTOS[0].url);
    setUploadedPhotos([]);
    setAcceptedTerms(false);
    setError('');
    setPublished(false);
  };

  const handleStep1Proceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !area.trim() || !rent.trim()) {
      setError('Please fill in City, Area, and Monthly Rent to proceed.');
      return;
    }
    setError('');
    if (!title.trim()) {
      setTitle(
        `${flatSize} ${listingType === 'Entire Flat' ? 'Flat' : 'Room'} in ${area.trim()}`
      );
    }
    setStep(2);
  };

  const handleStep2Proceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a property title.');
      return;
    }
    setError('');
    setStep(3);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || `${flatSize} in ${area.trim()}`,
          locality: area.trim(),
          city: city.trim(),
          address: address.trim() || `${area.trim()}, ${city.trim()}`,
          rent: Number(rent.replace(/\D/g, '') || 25000),
          deposit: Number(deposit.replace(/\D/g, '') || 50000),
          bhk: flatSize === '4+ BHK' ? '4 BHK' : flatSize,
          furnishing,
          propertyType: listingType,
          postedBy: isBroker ? 'Property Owner' : 'Existing Flatmate',
          flatmatePreference: flatmatePref,
          availabilityNote: availableFrom ? `From ${availableFrom}` : 'Available now',
          description:
            description.trim() ||
            `Direct ${listingType.toLowerCase()} in ${area.trim()}, ${city.trim()} with zero brokerage.`,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish property');

      setPublished(true);
      window.setTimeout(() => {
        navigate('/listings');
      }, 1300);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition className="min-h-[calc(100vh-76px)] bg-[#FAF6F2]">
      {/* Top Beige Header Band with Progress Card (aligned with Navbar) */}
      <div className="bg-[#F3DFC8]/75 border-b border-[#E6DDD3] px-3 sm:px-5 lg:px-8 py-5">
        <div className="w-full bg-white rounded-2xl border border-[#E6DDD3] shadow-xs px-5 sm:px-7 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
              Post your Property
            </h1>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearAll}
                className="px-3 py-1 rounded-lg border border-[#FCA5A5] text-[#DC2626] hover:bg-[#FEF2F2] text-xs font-semibold transition-colors cursor-pointer"
              >
                Clear All
              </button>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#046A28]">
                <Check className="w-3.5 h-3.5" />
                <span>Saved just now</span>
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#475467]">
              Progress: {progressPct}%
            </div>
            <div className="w-full h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1E5B3A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content (aligned 100% equal to Navbar) */}
      <div className="w-full px-3 sm:px-5 lg:px-8 py-5 space-y-5">
        {/* 3-Step Tab Pill Bar matching Reference */}
        <div className="rounded-full bg-[#F3DFC8] border-2 border-[#051320] shadow-[3px_3px_0px_#051320] p-1.5 grid grid-cols-3 gap-1.5">
          {[
            { num: 1 as const, label: 'The Essentials' },
            { num: 2 as const, label: 'Describe Your Space' },
            { num: 3 as const, label: 'Photos & Publish' },
          ].map((tab) => {
            const active = step === tab.num;
            return (
              <button
                key={tab.num}
                type="button"
                onClick={() => setStep(tab.num)}
                className={`py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer truncate ${
                  active
                    ? 'bg-white text-[#051320] shadow-xs'
                    : 'text-[#475467] hover:text-[#051320]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl border-2 border-[#051320] shadow-[4px_4px_0px_#051320] p-6 sm:p-10">
          {published ? (
            <div className="py-12 text-center space-y-3">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#ECFDF3] border border-[#A6F4C5] text-[#046A28] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#051320]">
                Property Published to Laragon MySQL!
              </h2>
              <p className="text-sm text-[#475467]">
                Redirecting you to Flats &amp; Flatmates...
              </p>
            </div>
          ) : step === 1 ? (
            <form onSubmit={handleStep1Proceed} className="w-full space-y-6">
              {/* What are you listing? */}
              <div className="space-y-2.5">
                <label className="block text-xs sm:text-sm font-semibold text-[#051320]">
                  What are you listing?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setListingType('Room for Rent')}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      listingType === 'Room for Rent'
                        ? 'bg-[#F3DFC8]/60 border-[#1E5B3A] ring-1 ring-[#1E5B3A]'
                        : 'bg-white border-[#D0D5DD] hover:border-[#051320]/40'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        listingType === 'Room for Rent'
                          ? 'border-[#1E5B3A]'
                          : 'border-[#D0D5DD]'
                      }`}
                    >
                      {listingType === 'Room for Rent' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#1E5B3A]" />
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#051320]">🚪 Vacant Room</div>
                      <div className="text-xs text-[#667085]">Looking for a flatmate</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setListingType('Entire Flat')}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      listingType === 'Entire Flat'
                        ? 'bg-[#F3DFC8]/60 border-[#1E5B3A] ring-1 ring-[#1E5B3A]'
                        : 'bg-white border-[#D0D5DD] hover:border-[#051320]/40'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        listingType === 'Entire Flat'
                          ? 'border-[#1E5B3A]'
                          : 'border-[#D0D5DD]'
                      }`}
                    >
                      {listingType === 'Entire Flat' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#1E5B3A]" />
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#051320]">🏠 Entire Flat</div>
                      <div className="text-xs text-[#667085]">Rent out the whole property</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* City & Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    City <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] focus:outline-none focus:border-[#1E5B3A]"
                  >
                    {CITIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Area <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Koramangala, BTM Layout"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>
              </div>

              {/* Precise Address & Monthly Rent */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Precise / Nearby Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g., Near Forum Mall, 100 Feet Road"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    <span>
                      Monthly Rent (₹) <span className="text-[#DC2626]">*</span>
                    </span>
                    <Info className="w-3.5 h-3.5 text-[#98A2B3]" />
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rent}
                    onChange={(e) => setRent(e.target.value.replace(/\D/g, ''))}
                    placeholder="25,000"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>
              </div>

              {/* Security Deposit & Available From */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    <span>Security Deposit</span>
                    <Info className="w-3.5 h-3.5 text-[#98A2B3]" />
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ''))}
                    placeholder="50,000"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Available From <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#1E5B3A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={availableFrom}
                      onChange={(e) => setAvailableFrom(e.target.value)}
                      className="w-full h-11 pl-10 pr-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#344054] focus:outline-none focus:border-[#1E5B3A]"
                    />
                  </div>
                </div>
              </div>

              {/* Are you an Agent/Broker? */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 space-y-3">
                <div className="text-sm font-semibold text-[#051320]">
                  💼 Are you an Agent/Broker?
                </div>

                <label className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E6DDD3] cursor-pointer hover:border-[#1E5B3A] transition-colors">
                  <input
                    type="radio"
                    name="broker"
                    checked={!isBroker}
                    onChange={() => setIsBroker(false)}
                    className="accent-[#1E5B3A] w-4 h-4"
                  />
                  <span className="text-xs sm:text-sm text-[#051320]">
                    No, I&apos;m the owner/existing tenant
                  </span>
                </label>

                <label className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E6DDD3] cursor-pointer hover:border-[#1E5B3A] transition-colors">
                  <input
                    type="radio"
                    name="broker"
                    checked={isBroker}
                    onChange={() => setIsBroker(true)}
                    className="accent-[#1E5B3A] w-4 h-4"
                  />
                  <span className="text-xs sm:text-sm text-[#051320]">
                    Yes, I&apos;m an agent/broker
                  </span>
                </label>

                <p className="text-[11px] text-[#667085] pt-0.5">
                  💡 Being transparent builds trust with renters
                </p>
              </div>

              {/* Your flat size */}
              <div className="space-y-2.5">
                <label className="block text-xs sm:text-sm font-semibold text-[#051320]">
                  Your flat size <span className="text-[#DC2626]">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {FLAT_SIZES.map((size) => {
                    const active = flatSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setFlatSize(size)}
                        className={`py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1E5B3A] border-[#1E5B3A] text-white shadow-xs'
                            : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#051320]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/listings')}
                  className="px-5 py-2.5 rounded-xl bg-white border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-[#051320] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-white cursor-pointer"
                >
                  Proceed
                </button>
              </div>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleStep2Proceed} className="w-full space-y-6">
              {/* Card 1: Amenities */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-5">
                <h2 className="font-display text-base font-bold text-[#051320]">Amenities</h2>

                {/* Furnishing Status */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#344054]">Furnishing Status</div>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F2F4F7]">
                    {FURNISHING_PILLS.map((opt) => {
                      const active = furnishing === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFurnishing(opt.value)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#1E5B3A] text-white shadow-xs'
                              : 'text-[#344054] hover:bg-white/70'
                          }`}
                        >
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Flat Amenities */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#344054]">Flat Amenities</div>
                  <div className="flex flex-wrap gap-2">
                    {FLAT_AMENITIES.map((item) => {
                      const checked = selectedAmenities.includes(item.label);
                      return (
                        <label
                          key={item.label}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                            checked
                              ? 'bg-[#ECFDF1] border-[#1E5B3A] text-[#046A28] font-semibold'
                              : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#051320]/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleItem(setSelectedAmenities, item.label)}
                            className="accent-[#1E5B3A] w-3.5 h-3.5 rounded"
                          />
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card 2: House Rules & Preferences */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-5">
                <h2 className="font-display text-base font-bold text-[#051320]">
                  House Rules &amp; Preferences
                </h2>

                {/* Gender Preference */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#344054]">Gender Preference</div>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F2F4F7]">
                    {GENDER_PILLS.map((opt) => {
                      const active = flatmatePref === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setFlatmatePref(opt.label)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#1E5B3A] text-white shadow-xs'
                              : 'text-[#344054] hover:bg-white/70'
                          }`}
                        >
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* House Rules */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#344054]">House Rules</div>
                  <div className="flex flex-wrap gap-2">
                    {HOUSE_RULES.map((rule) => {
                      const checked = selectedRules.includes(rule.label);
                      return (
                        <label
                          key={rule.label}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                            checked
                              ? 'bg-[#ECFDF1] border-[#1E5B3A] text-[#046A28] font-semibold'
                              : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#051320]/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleItem(setSelectedRules, rule.label)}
                            className="accent-[#1E5B3A] w-3.5 h-3.5 rounded"
                          />
                          <span>{rule.icon}</span>
                          <span>{rule.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card 3: Listing Details */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#051320]">
                  Listing Details
                </h2>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Property Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your property a fun name"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                  <div className="mt-2 space-y-1.5">
                    <div className="text-[11px] text-[#667085]">Suggestions:</div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        `${area.trim() || 'Your Area'} Flat for Rent`,
                        `Renting ${area.trim() || 'Your Area'} Flat`,
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setTitle(suggestion)}
                          className="px-3 py-1 rounded-full bg-[#F3DFC8] hover:bg-[#EAD0B3] text-[11px] font-medium text-[#051320] transition-colors cursor-pointer"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell us about your space, the neighborhood, or what makes it special..."
                    className="w-full p-3.5 text-sm bg-white border border-[#D0D5DD] rounded-xl placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>
              </div>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl bg-white border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-[#051320] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-white cursor-pointer"
                >
                  Proceed
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePublish} className="w-full space-y-6">
              {/* Card 1: Photos Dropzone */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#051320]">Photos</h2>

                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D0D5DD] hover:border-[#1E5B3A] bg-[#FAFAFA] px-6 py-10 text-center cursor-pointer transition-colors">
                  <UploadCloud className="w-8 h-8 text-[#98A2B3] mb-2" strokeWidth={1.6} />
                  <span className="text-sm font-medium text-[#344054]">
                    Drop photos here or click to browse
                  </span>
                  <span className="text-xs text-[#98A2B3] mt-1">
                    Up to 20 images, 30MB each
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handlePhotoFiles(e.target.files)}
                    className="hidden"
                  />
                </label>

                {uploadedPhotos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                    {uploadedPhotos.map((src, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden border border-[#E6DDD3] h-20">
                        <img src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-center text-[11px] text-[#667085]">
                  💡 Photos are optional but highly recommended
                </p>

                {/* Quick Cover Preset Selector */}
                <div className="pt-2 border-t border-[#F2F4F7]">
                  <div className="text-[11px] font-medium text-[#667085] mb-2">
                    Or pick a sample cover photo:
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {PRESET_PHOTOS.map((photo) => {
                      const active = imageUrl === photo.url;
                      return (
                        <button
                          key={photo.url}
                          type="button"
                          onClick={() => setImageUrl(photo.url)}
                          className={`rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#1E5B3A] ring-2 ring-[#1E5B3A]/20'
                              : 'border-[#E6DDD3]'
                          }`}
                        >
                          <img
                            src={photo.url}
                            alt={photo.label}
                            className="w-full h-16 object-cover"
                          />
                          <div className="px-2 py-1 text-[10px] font-semibold text-[#051320] truncate">
                            {photo.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Heading: Review Your Listing */}
              <h2 className="font-display text-base sm:text-lg font-bold text-[#051320] pt-1">
                Review Your Listing
              </h2>

              {/* Card 2: Review Your Listing Summary */}
              <div className="rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-4">
                <div>
                  <div className="text-sm font-semibold text-[#051320]">
                    Property Title <span className="text-[#DC2626]">*</span>
                  </div>
                  {title.trim() ? (
                    <div className="text-sm font-bold text-[#1E5B3A] mt-0.5">{title}</div>
                  ) : (
                    <div className="text-xs text-[#DC2626] mt-0.5">Please fill</div>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <div className="font-semibold text-[#051320]">
                      📍 Location <span className="text-[#DC2626]">*</span>
                    </div>
                    {area.trim() ? (
                      <div className="text-[#475467] pl-5 mt-0.5">
                        {area}, {city}
                      </div>
                    ) : (
                      <div className="text-[#DC2626] pl-5 mt-0.5">Please select from dropdown</div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <div className="font-semibold text-[#051320]">
                        🏠 BHK <span className="text-[#DC2626]">*</span>
                      </div>
                      {flatSize ? (
                        <div className="text-[#475467] pl-5 mt-0.5">{flatSize}</div>
                      ) : (
                        <div className="text-[#DC2626] pl-5 mt-0.5">Please fill</div>
                      )}
                    </div>
                    <div className="text-[#475467] font-medium">
                      🏠 {listingType === 'Entire Flat' ? 'Entire Flat' : 'Vacant Room'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                  <div className="rounded-xl bg-[#F2F4F7] p-3.5">
                    <div className="text-[11px] font-medium text-[#475467]">
                      Monthly Rent <span className="text-[#DC2626]">*</span>
                    </div>
                    {rent.trim() ? (
                      <div className="text-sm font-bold text-[#051320] mt-1 tabular-nums">
                        ₹{Number(rent).toLocaleString('en-IN')}
                      </div>
                    ) : (
                      <div className="text-xs text-[#DC2626] mt-1">Please fill</div>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#F2F4F7] p-3.5">
                    <div className="text-[11px] font-medium text-[#475467]">
                      Available From <span className="text-[#DC2626]">*</span>
                    </div>
                    {availableFrom ? (
                      <div className="text-sm font-bold text-[#051320] mt-1">
                        {availableFrom}
                      </div>
                    ) : (
                      <div className="text-xs text-[#DC2626] mt-1">Please fill</div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#051320] mb-1.5">Amenities</div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-[#FAF6F2] border border-[#E6DDD3] text-xs font-medium text-[#051320]">
                      🏠 {furnishing === 'Fully Furnished' ? 'Furnished' : furnishing}
                    </span>
                    {selectedAmenities.map((a) => (
                      <span
                        key={a}
                        className="px-2.5 py-1 rounded-full bg-[#ECFDF1] border border-[#A6F4C5] text-xs font-medium text-[#046A28]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF6F2] border-l-4 border-[#1E5B3A] px-4 py-2.5 text-xs text-[#475467]">
                  <strong className="text-[#1E5B3A]">PS:</strong> You can edit or add more details like additional charges, maid, etc after posting the property.
                </div>
              </div>

              {/* Mandatory Fields Warning (if any missing) */}
              {(!title.trim() || !area.trim() || !rent.trim() || !availableFrom || !flatSize) && (
                <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-4 sm:p-5 text-xs text-[#DC2626] space-y-1.5">
                  <div className="font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Please fill the following mandatory fields:</span>
                  </div>
                  <ul className="list-disc pl-8 space-y-0.5">
                    {!title.trim() && <li>Title</li>}
                    {!area.trim() && <li>Area (select from dropdown)</li>}
                    {!rent.trim() && <li>Monthly Rent</li>}
                    {!availableFrom && <li>Available From</li>}
                    {!flatSize && <li>Your flat size</li>}
                  </ul>
                </div>
              )}

              {/* Terms & Conditions Card */}
              <label className="flex items-start gap-3 rounded-2xl border border-[#E6DDD3] bg-white p-4 sm:p-5 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 accent-[#1E5B3A] w-4 h-4 rounded"
                />
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-[#051320]">
                    I accept the terms and conditions
                  </div>
                  <div className="text-[11px] text-[#667085] mt-0.5">
                    By posting this listing, you agree to our terms of service and privacy policy.
                  </div>
                </div>
              </label>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-white border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-[#051320] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !acceptedTerms ||
                    !title.trim() ||
                    !area.trim() ||
                    !rent.trim() ||
                    !availableFrom
                  }
                  className="px-6 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] disabled:bg-[#8FB39E] disabled:border-[#8FB39E] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-white cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? 'Posting...' : 'Post Property'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
