import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut, Pencil, ShieldCheck } from 'lucide-react';
import { PageTransition } from '../components/MotionPrimitives';
import { useUserAuth } from '../hooks/useUserAuth';

const PROFILE_STORAGE_KEY = 'flatx_user_profile_extra';

const LIVING_PREFS = [
  { label: 'Furnished', icon: '🛋️' },
  { label: 'Attached washroom', icon: '🚿' },
  { label: 'Smoker', icon: '🚬' },
  { label: 'Have pets?', icon: '🐾' },
  { label: 'Early riser?', icon: '☀️' },
  { label: 'Night owl?', icon: '🦉' },
] as const;

const LIFESTYLE_TAGS = [
  { label: 'veg only', icon: '🥦' },
  { label: 'no smoking', icon: '🚭' },
  { label: 'no alcohol', icon: '🚫🍷' },
  { label: 'fitness enthusiast', icon: '💪' },
  { label: 'work from home', icon: '🏠' },
  { label: 'studious', icon: '📚' },
  { label: 'party lover', icon: '🎉' },
  { label: 'quiet person', icon: '🤫' },
  { label: 'music lover', icon: '🎵' },
  { label: 'cooking lover', icon: '👨‍🍳' },
  { label: 'travel enthusiast', icon: '✈️' },
] as const;

interface ProfileExtras {
  avatarUrl: string;
  age: string;
  email: string;
  gender: string;
  occupation: string;
  workplace: string;
  bio: string;
  livingPrefs: string[];
  lifestyleTags: string[];
  docType: string;
  docFileName: string;
  verificationStatus: 'Not Verified' | 'Pending Review' | 'Verified';
  whatsappEnabled: boolean;
  newListingsAlerts: boolean;
  messageRequestAlerts: boolean;
}

function loadExtras(): ProfileExtras {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileExtras>;
      return {
        avatarUrl: parsed.avatarUrl || '',
        age: parsed.age || '',
        email: parsed.email || '',
        gender: parsed.gender || '',
        occupation: parsed.occupation || '',
        workplace: parsed.workplace || '',
        bio: parsed.bio || '',
        livingPrefs: Array.isArray(parsed.livingPrefs) ? parsed.livingPrefs : [],
        lifestyleTags: Array.isArray(parsed.lifestyleTags) ? parsed.lifestyleTags : [],
        docType: parsed.docType || '',
        docFileName: parsed.docFileName || '',
        verificationStatus: parsed.verificationStatus || 'Not Verified',
        whatsappEnabled: Boolean(parsed.whatsappEnabled),
        newListingsAlerts: Boolean(parsed.newListingsAlerts),
        messageRequestAlerts: Boolean(parsed.messageRequestAlerts),
      };
    }
  } catch {
    // ignore
  }
  return {
    avatarUrl: '',
    age: '',
    email: '',
    gender: '',
    occupation: '',
    workplace: '',
    bio: '',
    livingPrefs: [],
    lifestyleTags: [],
    docType: '',
    docFileName: '',
    verificationStatus: 'Not Verified',
    whatsappEnabled: false,
    newListingsAlerts: false,
    messageRequestAlerts: false,
  };
}

function maskPhone(phone: string): string {
  if (phone.length < 6) return `+91-${phone}`;
  return `+91-${phone.slice(0, 4)}****${phone.slice(-2)}`;
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, loginUser, logoutUser } = useUserAuth();
  const [tab, setTab] = useState<'basic' | 'preferences' | 'verification' | 'notification'>('basic');
  const [extras, setExtras] = useState<ProfileExtras>(() => loadExtras());
  const [fullName, setFullName] = useState(() => user?.name || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [notifEditing, setNotifEditing] = useState(false);

  const togglePref = (field: 'livingPrefs' | 'lifestyleTags', value: string) => {
    setExtras((prev) => {
      const list = prev[field];
      const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      const updated = { ...prev, [field]: next };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const completionPct = useMemo(() => {
    const fields = [
      fullName.trim(),
      user?.phone,
      extras.age.trim(),
      extras.email.trim(),
      extras.gender.trim(),
      extras.occupation.trim(),
      extras.bio.trim(),
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }, [fullName, user?.phone, extras]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initials = (fullName || user.name || 'FX')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(extras));
    if (fullName.trim() && fullName.trim() !== user.name) {
      loginUser({ ...user, name: fullName.trim() });
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setExtras((prev) => {
        const updated = { ...prev, avatarUrl: dataUrl };
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <PageTransition className="min-h-[calc(100vh-76px)] bg-[#FAF6F2]">
      {/* Top Beige Profile Header Card */}
      <div className="bg-[#F3DFC8]/75 border-b border-[#E6DDD3] px-3 sm:px-5 lg:px-8 py-5">
        <div className="w-full bg-white rounded-2xl border border-[#E6DDD3] shadow-xs px-5 sm:px-7 py-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <label
                title="Upload profile photo"
                className="relative w-16 h-16 rounded-full border-2 border-[#051320] bg-[#FAF6F2] flex items-center justify-center font-display text-xl font-bold text-[#051320] shrink-0 cursor-pointer group"
              >
                {extras.avatarUrl ? (
                  <img
                    src={extras.avatarUrl}
                    alt={fullName || user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white group-hover:bg-[#1E5B3A] group-hover:text-white border border-[#051320] flex items-center justify-center transition-colors shadow-xs">
                  <Pencil className="w-3 h-3" />
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                  {fullName || user.name}
                </h1>
                <p className="text-xs sm:text-sm font-medium text-[#475467] tabular-nums">
                  {maskPhone(user.phone)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/post-property"
                className="px-4 py-2 rounded-full bg-[#E5E7EB]/80 hover:bg-[#E5E7EB] text-xs font-semibold text-[#475467] transition-colors"
              >
                No Listings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#D0D5DD] hover:bg-[#FEF2F2] hover:text-[#DC2626] hover:border-[#FECACA] text-xs font-semibold text-[#344054] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#344054]">
              Profile Completion: {completionPct}%
            </div>
            <div className="w-full h-2 rounded-full bg-[#F3DFC8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1E5B3A] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#667085]">Consider adding more details!</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-3 sm:px-5 lg:px-8 py-6 space-y-6">
        {/* 4-Tab Pill Bar */}
        <div className="rounded-full bg-[#F3DFC8] border-2 border-[#051320] shadow-[3px_3px_0px_#051320] p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: 'basic' as const, label: 'Basic info' },
            { id: 'preferences' as const, label: 'Preferences' },
            { id: 'verification' as const, label: 'Verification' },
            { id: 'notification' as const, label: 'Notification' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer truncate ${
                  active
                    ? 'bg-white text-[#051320] shadow-xs'
                    : 'text-[#475467] hover:text-[#051320]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border-2 border-[#051320] shadow-[4px_4px_0px_#051320] p-6 sm:p-10">
          {tab === 'basic' && (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                  Basic Information
                </h2>
                <p className="text-xs sm:text-sm text-[#475467] mt-0.5">
                  Keep your profile up to date.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Age
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={99}
                    value={extras.age}
                    onChange={(e) => setExtras((p) => ({ ...p, age: e.target.value }))}
                    placeholder="Enter your age"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Phone
                  </label>
                  <div className="flex items-center h-11 rounded-xl border border-[#D0D5DD] bg-white overflow-hidden">
                    <span className="px-3.5 text-sm font-medium text-[#475467] bg-[#F2F4F7] h-full flex items-center border-r border-[#D0D5DD]">
                      +91
                    </span>
                    <span className="flex-1 px-3.5 text-sm text-[#344054] tabular-nums">
                      {user.phone}
                    </span>
                    <span className="mr-2 px-2.5 py-1 rounded-full bg-[#1E5B3A] text-white text-[11px] font-semibold shrink-0">
                      ✓ Verified
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Email
                  </label>
                  <div className="flex items-center h-11 rounded-xl border border-[#D0D5DD] bg-white overflow-hidden">
                    <input
                      type="email"
                      value={extras.email}
                      onChange={(e) => setExtras((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Enter your email"
                      className="flex-1 px-3.5 text-sm bg-transparent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setEmailOtpSent(true)}
                      className="h-full px-4 bg-[#8FB39E] hover:bg-[#1E5B3A] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      {emailOtpSent ? 'OTP Sent' : 'Send OTP'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Gender
                  </label>
                  <select
                    value={extras.gender}
                    onChange={(e) => setExtras((p) => ({ ...p, gender: e.target.value }))}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] focus:outline-none focus:border-[#1E5B3A]"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                    Occupation
                  </label>
                  <input
                    type="text"
                    value={extras.occupation}
                    onChange={(e) => setExtras((p) => ({ ...p, occupation: e.target.value }))}
                    placeholder="Enter your occupation"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                  />
                </div>
              </div>

              <div className="sm:w-1/2 sm:pr-2">
                <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                  Current Workplace <span className="text-[#98A2B3] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={extras.workplace}
                  onChange={(e) => setExtras((p) => ({ ...p, workplace: e.target.value }))}
                  placeholder="e.g., Google, Freelance, etc."
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                  Bio
                </label>
                <textarea
                  rows={4}
                  value={extras.bio}
                  onChange={(e) => setExtras((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Write a short bio about yourself to help potential flatmates understand you better."
                  className="w-full p-3.5 text-sm bg-white border border-[#1E5B3A]/50 rounded-xl text-[#051320] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#1E5B3A]"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs sm:text-sm font-semibold text-white cursor-pointer"
                >
                  Save Profile
                </button>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#046A28]">
                    <CheckCircle2 className="w-4 h-4" />
                    Profile saved!
                  </span>
                )}
              </div>
            </form>
          )}

          {tab === 'preferences' && (
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                  Living Preferences
                </h2>
                <p className="text-xs sm:text-sm text-[#475467] mt-0.5">
                  Help potential flatmates understand your lifestyle.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {LIVING_PREFS.map((item) => {
                  const checked = extras.livingPrefs.includes(item.label);
                  return (
                    <label
                      key={item.label}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-all ${
                        checked
                          ? 'bg-[#ECFDF1] border-[#1E5B3A] text-[#046A28] font-semibold'
                          : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#051320]/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePref('livingPrefs', item.label)}
                        className="accent-[#1E5B3A] w-4 h-4 rounded"
                      />
                      <span>{item.label}</span>
                      <span>{item.icon}</span>
                    </label>
                  );
                })}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#051320]">Lifestyle Tags</h3>
                <div className="flex flex-wrap gap-2.5">
                  {LIFESTYLE_TAGS.map((tag) => {
                    const checked = extras.lifestyleTags.includes(tag.label);
                    return (
                      <label
                        key={tag.label}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-all ${
                          checked
                            ? 'bg-[#ECFDF1] border-[#1E5B3A] text-[#046A28] font-semibold'
                            : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#051320]/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePref('lifestyleTags', tag.label)}
                          className="accent-[#1E5B3A] w-4 h-4 rounded"
                        />
                        <span>{tag.label}</span>
                        <span>{tag.icon}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] text-white text-xs sm:text-sm font-semibold border-2 border-[#051320] shadow-[2px_2px_0px_#051320] cursor-pointer"
                >
                  Save Preferences
                </button>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#046A28]">
                    <CheckCircle2 className="w-4 h-4" />
                    Saved!
                  </span>
                )}
              </div>
            </form>
          )}

          {tab === 'verification' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!extras.docType) return;
                const updated: ProfileExtras = {
                  ...extras,
                  verificationStatus: 'Pending Review',
                };
                setExtras(updated);
                localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
              }}
              className="space-y-5"
            >
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                  Identity Verification
                </h2>
                <p className="text-xs sm:text-sm text-[#475467] mt-0.5">
                  Verify your identity to build trust and increase your chances of finding a match. Your documents are handled securely.
                </p>
              </div>

              {/* Status Banner */}
              <div className="rounded-xl bg-[#FAF1E6] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#051320]" />
                <span className="text-[#051320]">Status:</span>
                <span
                  className={
                    extras.verificationStatus === 'Not Verified'
                      ? 'text-[#DC2626]'
                      : 'text-[#046A28]'
                  }
                >
                  {extras.verificationStatus}
                </span>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                  Document Type
                </label>
                <select
                  value={extras.docType}
                  onChange={(e) => setExtras((p) => ({ ...p, docType: e.target.value }))}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#1E5B3A]/60 rounded-xl text-[#051320] focus:outline-none focus:border-[#1E5B3A]"
                >
                  <option value="">Select document type</option>
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#051320] mb-1.5">
                  Upload Document
                </label>
                <label className="flex items-center gap-3 h-11 px-3.5 rounded-xl border border-[#1E5B3A]/60 bg-white cursor-pointer text-sm">
                  <span className="font-semibold text-[#051320]">Choose File</span>
                  <span className="text-[#667085] truncate">
                    {extras.docFileName || 'No file chosen'}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setExtras((p) => ({ ...p, docFileName: file.name }));
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-[#475467] mt-1.5">
                  Accepted formats: JPG, PNG, PDF. Max size: 5MB.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-sm font-semibold text-white cursor-pointer transition-colors"
              >
                Submit for Verification
              </button>
            </form>
          )}

          {tab === 'notification' && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#051320]">
                    Notification Settings
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475467] mt-0.5">
                    Manage your WhatsApp notification preferences.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (notifEditing) {
                      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(extras));
                    }
                    setNotifEditing((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border-2 border-[#051320] shadow-[2px_2px_0px_#051320] text-xs font-semibold text-[#051320] hover:bg-[#FAF6F2] cursor-pointer shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{notifEditing ? 'Save' : 'Edit'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'whatsappEnabled' as const,
                    title: 'Enable WhatsApp Notifications',
                    subtitle: '',
                    isWhatsapp: true,
                  },
                  {
                    key: 'newListingsAlerts' as const,
                    title: 'New Listings Alerts',
                    subtitle: 'Get notified about new listings matching your preferences.',
                  },
                  {
                    key: 'messageRequestAlerts' as const,
                    title: 'Message Request Alerts',
                    subtitle: 'Get notified when you receive a new message request.',
                  },
                ].map((item) => {
                  const enabled = extras[item.key];
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[#D0D5DD] bg-white"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#051320] flex items-center gap-2">
                          <span>{item.title}</span>
                          {item.isWhatsapp && (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#25D366]/15 text-[#25D366] text-xs font-bold">
                              ●
                            </span>
                          )}
                        </div>
                        {item.subtitle && (
                          <p className="text-xs text-[#667085] mt-0.5">{item.subtitle}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...extras, [item.key]: !enabled };
                          setExtras(updated);
                          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
                        }}
                        aria-pressed={enabled}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                          enabled ? 'bg-[#1E5B3A]' : 'bg-[#E5E7EB]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
