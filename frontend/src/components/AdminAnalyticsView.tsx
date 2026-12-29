import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  CreditCard,
  Heart,
  IndianRupee,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';

export interface AdminAnalyticsData {
  summary: {
    totalListings: number;
    activeListings: number;
    avgRent: number;
    minRent: number;
    maxRent: number;
    totalUsersLeads: number;
    totalProfiles: number;
    verifiedProfiles: number;
    totalSaved: number;
    totalSubscriptions: number;
    totalRevenueInr: number;
    totalMessages: number;
    unreadMessages: number;
    totalReferrals: number;
    referralRewardsInr: number;
    openReports: number;
    totalReviews: number;
    totalFaqs: number;
  };
  byCity: { name: string; count: number; avgRent: number }[];
  byPropertyType: { name: string; count: number }[];
  byFurnishing: { name: string; count: number }[];
  rentBuckets: { label: string; count: number }[];
}

interface AdminAnalyticsViewProps {
  analytics: AdminAnalyticsData | null;
  loading: boolean;
  onRefresh: () => void;
  onSelectTable: (tableName: string) => void;
}

const DONUT_COLORS = ['#154E33', '#22C55E', '#D49A59', '#0EA5E9', '#8B5CF6', '#F59E0B'];

export function AdminAnalyticsView({
  analytics,
  loading,
  onRefresh,
  onSelectTable,
}: AdminAnalyticsViewProps) {
  if (!analytics && loading) {
    return (
      <div className="bg-white border border-[#E6DDD3] rounded-2xl p-12 text-center text-sm text-[#667085]">
        Loading live MySQL analytics...
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="bg-white border border-[#E6DDD3] rounded-2xl p-12 text-center space-y-3">
        <p className="text-sm font-semibold text-[#051320]">Analytics unavailable</p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#154E33] text-white text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const { summary, byCity, byPropertyType, byFurnishing, rentBuckets } = analytics;
  const maxCityCount = Math.max(1, ...byCity.map((c) => c.count));
  const maxBucketCount = Math.max(1, ...rentBuckets.map((b) => b.count));
  const totalTypeCount = Math.max(
    1,
    byPropertyType.reduce((acc, item) => acc + item.count, 0)
  );
  const totalFurnishCount = Math.max(
    1,
    byFurnishing.reduce((acc, item) => acc + item.count, 0)
  );

  // Build SVG Donut segments
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;
  const donutSegments = byPropertyType.map((item, idx) => {
    const pct = item.count / totalTypeCount;
    const strokeDasharray = `${pct * circumference} ${circumference}`;
    const strokeDashoffset = -cumulativePct * circumference;
    cumulativePct += pct;
    return {
      ...item,
      pct: Math.round(pct * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6DDD3] rounded-2xl px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154E33] text-white flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#051320]">
              FlatX Admin Analytics Dashboard
            </h1>
            <p className="text-xs text-[#667085]">
              Real-time metrics, revenue, inventory &amp; user insights from Laragon MySQL
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF6F2] hover:bg-[#F3DFC8]/70 border border-[#E6DDD3] text-xs font-semibold text-[#051320] cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onSelectTable('listings')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Total Properties</span>
            <span className="w-9 h-9 rounded-xl bg-[#ECFDF1] text-[#046A28] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            {summary.totalListings}
          </div>
          <div className="mt-1 text-xs text-[#046A28] font-medium">
            {summary.activeListings} active listings live
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTable('listings')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Average Monthly Rent</span>
            <span className="w-9 h-9 rounded-xl bg-[#FAF6F2] text-[#154E33] flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            ₹{summary.avgRent.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-xs text-[#667085] tabular-nums">
            Range: ₹{summary.minRent.toLocaleString('en-IN')} – ₹{summary.maxRent.toLocaleString('en-IN')}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTable('pro_subscriptions')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Pro Plan Revenue</span>
            <span className="w-9 h-9 rounded-xl bg-[#ECFDF1] text-[#046A28] flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            ₹{summary.totalRevenueInr.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-xs text-[#046A28] font-medium">
            {summary.totalSubscriptions} active Pro subscriptions
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTable('user_profiles')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Users &amp; KYC Profiles</span>
            <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            {summary.totalUsersLeads + summary.totalProfiles}
          </div>
          <div className="mt-1 text-xs text-[#1D4ED8] font-medium inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{summary.verifiedProfiles} KYC verified profiles</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTable('messages')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Messages &amp; Saved Flats</span>
            <span className="w-9 h-9 rounded-xl bg-[#FAF6F2] text-[#154E33] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            {summary.totalMessages} msgs · {summary.totalSaved} saved
          </div>
          <div className="mt-1 text-xs text-[#667085]">
            {summary.unreadMessages} unread conversations
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTable('listing_reports')}
          className="text-left bg-white border border-[#E6DDD3] hover:border-[#154E33] rounded-2xl p-4 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Reports &amp; Referrals</span>
            <span className="w-9 h-9 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#051320] tabular-nums">
            {summary.openReports} open reports
          </div>
          <div className="mt-1 text-xs text-[#046A28] font-medium">
            {summary.totalReferrals} referrals · ₹{summary.referralRewardsInr.toLocaleString('en-IN')} rewards
          </div>
        </button>
      </div>

      {/* Row 2: City Bar Chart + Property Type Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* City Inventory & Avg Rent Bar Chart */}
        <div className="xl:col-span-7 bg-white border border-[#E6DDD3] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#051320]">
                Listings &amp; Average Rent by City
              </h2>
              <p className="text-xs text-[#667085]">
                Inventory distribution across active Indian cities
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#046A28]" />
          </div>

          <div className="space-y-3.5 pt-1">
            {byCity.map((city) => {
              const widthPct = Math.round((city.count / maxCityCount) * 100);
              return (
                <div key={city.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#051320]">{city.name}</span>
                    <span className="text-[#475467] tabular-nums">
                      <strong className="text-[#046A28]">{city.count}</strong> flats · avg ₹
                      {city.avgRent.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#FAF6F2] overflow-hidden border border-[#EDE3D6]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#154E33] to-[#22C55E] transition-all duration-500"
                      style={{ width: `${Math.max(widthPct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Property Type Donut Chart */}
        <div className="xl:col-span-5 bg-white border border-[#E6DDD3] rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#051320]">
              Property Type Breakdown
            </h2>
            <p className="text-xs text-[#667085]">Share of rooms, entire flats &amp; apartments</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 pt-1">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#FAF6F2"
                  strokeWidth="18"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.name}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                    strokeLinecap="butt"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-xl font-extrabold text-[#051320] tabular-nums">
                  {summary.totalListings}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                  Total
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {donutSegments.map((seg) => (
                <div key={seg.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="truncate font-medium text-[#344054]">{seg.name}</span>
                  </span>
                  <span className="font-bold text-[#051320] tabular-nums shrink-0">
                    {seg.count} ({seg.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Rent Distribution Column Graph + Furnishing & Platform Health */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Monthly Rent Distribution Column Chart */}
        <div className="xl:col-span-6 bg-white border border-[#E6DDD3] rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#051320]">
              Monthly Rent Distribution
            </h2>
            <p className="text-xs text-[#667085]">Number of listings per monthly budget bracket</p>
          </div>

          <div className="h-44 flex items-end justify-between gap-4 pt-4 px-2 border-b border-[#E6DDD3]">
            {rentBuckets.map((bucket) => {
              const heightPct = Math.round((bucket.count / maxBucketCount) * 100);
              return (
                <div key={bucket.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-[#051320] tabular-nums">
                    {bucket.count}
                  </span>
                  <div className="w-full max-w-[56px] h-28 bg-[#FAF6F2] rounded-t-xl flex items-end overflow-hidden border border-b-0 border-[#EDE3D6]">
                    <div
                      className="w-full bg-gradient-to-t from-[#154E33] to-[#22C55E] rounded-t-xl transition-all duration-500"
                      style={{ height: `${Math.max(heightPct, bucket.count > 0 ? 14 : 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-4 px-2">
            {rentBuckets.map((bucket) => (
              <div key={bucket.label} className="flex-1 text-center text-xs font-semibold text-[#475467]">
                {bucket.label}
              </div>
            ))}
          </div>
        </div>

        {/* Furnishing Mix + Website Content & Engagement Summary */}
        <div className="xl:col-span-6 bg-white border border-[#E6DDD3] rounded-2xl p-5 shadow-xs space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#051320]">
              Furnishing Mix &amp; Website Health
            </h2>
            <p className="text-xs text-[#667085]">
              Furnishing split, reviews, FAQs &amp; user engagement
            </p>
          </div>

          <div className="space-y-3">
            {byFurnishing.map((item) => {
              const pct = Math.round((item.count / totalFurnishCount) * 100);
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#051320]">{item.name}</span>
                    <span className="text-[#475467] tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#FAF6F2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D49A59]"
                      style={{ width: `${Math.max(pct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onSelectTable('saved_listings')}
              className="p-3 rounded-xl bg-[#FAF6F2] hover:bg-[#F3DFC8]/60 border border-[#E6DDD3] text-left cursor-pointer transition-colors"
            >
              <Heart className="w-4 h-4 text-[#046A28] mb-1" />
              <div className="text-base font-bold text-[#051320] tabular-nums">{summary.totalSaved}</div>
              <div className="text-[11px] text-[#667085]">Saved Flats</div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTable('reviews')}
              className="p-3 rounded-xl bg-[#FAF6F2] hover:bg-[#F3DFC8]/60 border border-[#E6DDD3] text-left cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-[#046A28] mb-1" />
              <div className="text-base font-bold text-[#051320] tabular-nums">{summary.totalReviews}</div>
              <div className="text-[11px] text-[#667085]">Reviews</div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTable('faqs')}
              className="p-3 rounded-xl bg-[#FAF6F2] hover:bg-[#F3DFC8]/60 border border-[#E6DDD3] text-left cursor-pointer transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-[#046A28] mb-1" />
              <div className="text-base font-bold text-[#051320] tabular-nums">{summary.totalFaqs}</div>
              <div className="text-[11px] text-[#667085]">FAQs</div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTable('referrals')}
              className="p-3 rounded-xl bg-[#FAF6F2] hover:bg-[#F3DFC8]/60 border border-[#E6DDD3] text-left cursor-pointer transition-colors"
            >
              <Users className="w-4 h-4 text-[#046A28] mb-1" />
              <div className="text-base font-bold text-[#051320] tabular-nums">{summary.totalReferrals}</div>
              <div className="text-[11px] text-[#667085]">Referrals</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
