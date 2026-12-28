import { useState } from 'react';
import { Check, Gift } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { PageTransition } from '../components/MotionPrimitives';
import { useUserAuth } from '../hooks/useUserAuth';

const REFERRAL_CODE = 'FMWAY62';

export function ReferPage() {
  const { user } = useUserAuth();
  const [copied, setCopied] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(REFERRAL_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hey! Use my FlatX referral code ${REFERRAL_CODE} when signing up on FlatX to get special benefits.`
  );

  return (
    <PageTransition className="min-h-[calc(100vh-76px)] bg-[#FAF6F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl border border-[#E6DDD3] shadow-xs p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#051320] flex items-center gap-2.5">
            <Gift className="w-7 h-7 text-[#1E5B3A]" />
            <span>Refer</span>
          </h1>
          <p className="text-sm text-[#475467]">
            Share your referral link with friends. When they subscribe using your code, both of you get special benefits.
          </p>
        </div>

        {/* Referral Code Card */}
        <div className="rounded-2xl border border-[#E6DDD3] bg-[#FAF6F2]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
              YOUR REFERRAL CODE
            </div>
            <div className="font-display text-xl sm:text-2xl font-extrabold text-[#051320] tracking-wider">
              {REFERRAL_CODE}
            </div>
            <p className="text-xs text-[#667085]">
              New users can enter this code during signup to get referral benefits.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-5 py-2.5 rounded-xl bg-[#1E5B3A] hover:bg-[#154E33] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            {copied && <Check className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy code'}</span>
          </button>
        </div>

        {/* Invite via WhatsApp */}
        <div>
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E5B3A] hover:bg-[#154E33] text-white text-sm font-semibold shadow-md transition-colors"
          >
            <span>Invite via WhatsApp</span>
          </a>
        </div>
      </div>
    </PageTransition>
  );
}
