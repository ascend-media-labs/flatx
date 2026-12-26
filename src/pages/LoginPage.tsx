import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, UserPlus } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const STORY_STOPS = [
  {
    step: '01',
    tag: 'FLATX RESIDENCE · EXTERIOR',
    title: 'Welcome to FlatX 402.',
    description:
      'Scroll down to open the front door and walk right inside this sunlit, zero-brokerage Bengaluru flat.',
  },
  {
    step: '02',
    tag: 'ENTERING · LIVING ROOM',
    title: 'Door opens. Sunlight pours in.',
    description:
      'Oak wood flooring, an L-shaped sofa, walnut coffee table, smart TV console, and a breezy green balcony.',
  },
  {
    step: '03',
    tag: 'DINING & OPEN KITCHEN',
    title: 'Built for real flatmates.',
    description:
      'Walnut dining table, pendant lighting, granite breakfast counter, and verified profiles ready to move in.',
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastStopRef = useRef(0);

  const [activeStop, setActiveStop] = useState(0);

  const isSignup = location.pathname === '/signup' || searchParams.get('mode') === 'signup';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'success'>('phone');
  const [error, setError] = useState('');

  useEffect(() => {
    setStep('phone');
    setOtp('');
    setError('');
  }, [isSignup]);

  const switchAuthMode = (nextMode: 'login' | 'signup') => {
    setStep('phone');
    setOtp('');
    setError('');
    if (nextMode === 'signup') {
      setSearchParams({ mode: 'signup' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
      if (location.pathname === '/signup') {
        navigate('/login', { replace: true });
      }
    }
  };

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    if (!wrapper || !video) return;

    video.pause();

    // Initialize Lenis smooth scrolling for silky inertia
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        targetProgressRef.current = self.progress;

        const pct = Math.round(self.progress * 100);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }
        if (pctLabelRef.current) {
          pctLabelRef.current.textContent = `Scroll to walk inside (${pct}%)`;
        }

        let nextStop = 0;
        if (self.progress >= 0.8) nextStop = 3;
        else if (self.progress >= 0.54) nextStop = 2;
        else if (self.progress >= 0.25) nextStop = 1;

        if (nextStop !== lastStopRef.current) {
          lastStopRef.current = nextStop;
          setActiveStop(nextStop);
        }
      },
    });

    // Smoothly scrub all-keyframe video without React re-renders
    let rafId = 0;
    const syncVideoFrame = () => {
      rafId = window.requestAnimationFrame(syncVideoFrame);
      if (document.hidden) return;

      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;

      smoothProgressRef.current +=
        (targetProgressRef.current - smoothProgressRef.current) * 0.18;

      const targetTime = Math.min(
        Math.max(smoothProgressRef.current * duration, 0),
        duration - 0.01
      );

      if (Math.abs(video.currentTime - targetTime) > 0.008) {
        video.currentTime = targetTime;
      }
    };

    rafId = window.requestAnimationFrame(syncVideoFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      trigger.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  const jumpToLogin = () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const targetY = wrapper.offsetTop + wrapper.offsetHeight - window.innerHeight;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, '');
    if (cleanedOtp.length < 4) {
      setError('Please enter the 4–6 digit demo OTP (e.g. 1234).');
      return;
    }
    setError('');
    setStep('success');
    window.setTimeout(() => {
      navigate('/listings');
    }, 1100);
  };

  const showLoginCard = activeStop === 3;

  return (
    <div ref={wrapperRef} className="relative h-[380vh] bg-[#0B0B0C]">
      {/* Sticky Full-Viewport Scroll-Scrubbed Flat Video Stage (sized below Navbar) */}
      <div className="sticky top-[76px] h-[calc(100vh-76px)] w-full overflow-hidden flex items-center">
        <video
          ref={videoRef}
          src="/assets/videos/flatx_view.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none will-change-transform"
        />

        {/* Subtle Readability Gradient */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            showLoginCard
              ? 'bg-[#0B1524]/45 backdrop-blur-[2px]'
              : 'bg-gradient-to-r from-[#0B1524]/55 via-[#0B1524]/15 to-transparent'
          }`}
        />

        {/* Top-Right Wider Glowing "Skip to Login" Pill */}
        {!showLoginCard && (
          <button
            type="button"
            onClick={jumpToLogin}
            className="absolute top-6 right-6 sm:right-10 z-20 min-w-[190px] inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#154E33] via-[#1B6B44] to-[#154E33] hover:from-[#185B3A] hover:to-[#228B57] border border-emerald-300/65 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shadow-[0_0_24px_rgba(34,197,94,0.65),0_0_48px_rgba(21,78,51,0.45)] hover:shadow-[0_0_32px_rgba(34,197,94,0.85),0_0_60px_rgba(21,78,51,0.65)] transition-all cursor-pointer"
          >
            <span>{isSignup ? 'Skip to Sign Up' : 'Skip to Login'}</span>
            <ArrowDown className="w-4 h-4 animate-pulse" />
          </button>
        )}

        {/* Stops 1–3: Compact Story Card tucked cleanly above bottom edge */}
        {!showLoginCard && (
          <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10 self-end pb-8 sm:pb-10">
            <div className="max-w-[270px] sm:max-w-[290px] rounded-xl bg-white/88 backdrop-blur-xl border border-white/90 shadow-[0_14px_34px_rgba(5,19,32,0.16)] p-3.5 sm:p-4">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FAF1E6] border border-[#E6DDD3] text-[9px] font-bold tracking-wider uppercase text-[#154E33] mb-2">
                <span>{STORY_STOPS[activeStop].step}</span>
                <span className="text-[#051320]/30">·</span>
                <span>{STORY_STOPS[activeStop].tag}</span>
              </div>

              <h1 className="font-display text-base sm:text-lg font-extrabold text-[#051320] tracking-[-0.02em] leading-snug">
                {STORY_STOPS[activeStop].title}
              </h1>

              <p className="mt-1.5 text-[11px] sm:text-xs text-[#475467] leading-snug">
                {STORY_STOPS[activeStop].description}
              </p>

              <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#154E33]">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                <span ref={pctLabelRef}>Scroll to walk inside (0%)</span>
              </div>
            </div>
          </div>
        )}

        {/* Stop 4 (End of Scroll): Login / Sign Up Interface */}
        {showLoginCard && (
          <div className="relative z-20 w-full px-4 sm:px-6 lg:px-8 xl:px-10 flex justify-center">
            <div className="w-full max-w-[460px] rounded-[24px] bg-[#141518]/95 border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.55)] p-7 sm:p-9">
              {/* Header */}
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-12 h-12 rounded-xl bg-[#1D5B3C] border border-white/10 text-[#F2F0EB] flex items-center justify-center shrink-0 shadow-sm">
                  {isSignup ? <UserPlus className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#F2F0EB] tracking-[-0.02em]">
                    {isSignup ? 'Create Your Account' : 'Welcome Back!'}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#98A2B3] mt-0.5">
                    {isSignup
                      ? 'Join FlatX today and start your search'
                      : 'Log in to find your Perfect Flat & Flatmate'}
                  </p>
                </div>
              </div>

              {/* Security Banner */}
              <div className="mb-5 py-2.5 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#98A2B3]">
                {isSignup
                  ? '🔒 100% secure. No spam. Pinky promise. 🤞'
                  : '100% secure. No spam. Direct verified access.'}
              </div>

              {step === 'phone' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  {isSignup && (
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs sm:text-sm font-semibold text-[#F2F0EB] mb-2"
                      >
                        Full Name *
                      </label>
                      <input
                        id="signup-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="John Doe"
                        className="w-full px-4 py-3 text-sm text-[#F2F0EB] placeholder:text-[#6B7280] bg-[#0E0F12] border border-white/15 rounded-xl focus:outline-none focus:border-[#1D5B3C] focus:ring-2 focus:ring-[#1D5B3C]/30 transition-all"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="login-phone"
                      className="block text-xs sm:text-sm font-semibold text-[#F2F0EB] mb-2"
                    >
                      Phone Number
                    </label>

                    <div className="flex items-center border border-white/15 rounded-xl overflow-hidden bg-[#0E0F12] focus-within:border-[#1D5B3C] focus-within:ring-2 focus-within:ring-[#1D5B3C]/30 transition-all">
                      <span className="px-4 py-3 text-sm font-semibold text-[#F2F0EB] border-r border-white/10 shrink-0 select-none">
                        +91
                      </span>
                      <input
                        id="login-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                          if (error) setError('');
                        }}
                        placeholder="9876543210"
                        className="w-full px-4 py-3 text-sm text-[#F2F0EB] placeholder:text-[#6B7280] bg-transparent focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {isSignup && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowReferral((prev) => !prev)}
                        className="text-xs sm:text-sm font-semibold text-[#4ADE80] hover:text-[#86EFAC] transition-colors cursor-pointer"
                      >
                        Have a referral code?
                      </button>
                      {showReferral && (
                        <input
                          type="text"
                          value={referralCode}
                          onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                          placeholder="Enter referral code (optional)"
                          className="mt-2 w-full px-4 py-2.5 text-sm text-[#F2F0EB] placeholder:text-[#6B7280] bg-[#0E0F12] border border-white/15 rounded-xl focus:outline-none focus:border-[#1D5B3C] focus:ring-2 focus:ring-[#1D5B3C]/30 transition-all"
                        />
                      )}
                    </div>
                  )}

                  {error && (
                    <p className="text-xs font-medium text-[#FF6B4A]">{error}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#185B3A] hover:bg-[#1E6D46] text-[#F2F0EB] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(24,91,58,0.35)] transition-all cursor-pointer"
                  >
                    <span>{isSignup ? 'Send OTP for Signup' : 'Send OTP for Login'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {step === 'otp' && (
                <form onSubmit={handleVerifyOtp}>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="login-otp"
                      className="text-xs sm:text-sm font-semibold text-[#F2F0EB]"
                    >
                      Enter OTP sent to +91 {phone}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('phone');
                        setOtp('');
                        setError('');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E3A857] hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      Change
                    </button>
                  </div>

                  <input
                    id="login-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (error) setError('');
                    }}
                    placeholder="Enter 4–6 digit OTP (demo: 1234)"
                    className="w-full px-4 py-3.5 text-sm text-[#F2F0EB] placeholder:text-[#6B7280] bg-[#0E0F12] border border-white/15 rounded-xl focus:outline-none focus:border-[#1D5B3C] focus:ring-2 focus:ring-[#1D5B3C]/30 tracking-widest tabular-nums"
                  />

                  {error && (
                    <p className="mt-2 text-xs font-medium text-[#FF6B4A]">{error}</p>
                  )}

                  <button
                    type="submit"
                    className="mt-5 w-full py-3.5 px-5 rounded-xl bg-[#185B3A] hover:bg-[#1E6D46] text-[#F2F0EB] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>{isSignup ? 'Verify & Sign Up' : 'Verify & Log In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {step === 'success' && (
                <div className="py-6 text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[#185B3A]/30 border border-[#228B57]/40 text-[#4ADE80] flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="font-display text-base font-bold text-[#F2F0EB]">
                    {isSignup ? 'Account created successfully' : 'Logged in successfully'}
                  </div>
                  <p className="mt-1 text-xs text-[#98A2B3]">
                    Redirecting you to Flats &amp; Flatmates...
                  </p>
                </div>
              )}

              <p className="mt-5 text-center text-xs sm:text-sm text-[#98A2B3]">
                {isSignup ? (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchAuthMode('login')}
                      className="font-semibold text-[#E3A857] hover:underline cursor-pointer"
                    >
                      Log In
                    </button>
                  </>
                ) : (
                  <>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchAuthMode('signup')}
                      className="font-semibold text-[#E3A857] hover:underline cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Thin Bottom Progress Line */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-black/15 z-30">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-[#185B3A] to-[#E3A857]"
            style={{ width: '0%' }}
          />
        </div>
      </div>
    </div>
  );
}
