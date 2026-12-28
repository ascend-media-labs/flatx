import { useState } from 'react';
import { Activity, MessageSquare } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { PageTransition } from '../components/MotionPrimitives';
import { useUserAuth } from '../hooks/useUserAuth';

export function MessagesPage() {
  const { user } = useUserAuth();
  const [activeTab, setActiveTab] = useState<'dm' | 'activities'>('dm');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <PageTransition className="min-h-[calc(100vh-76px)] bg-[#FAF6F2] py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto bg-white rounded-2xl border border-[#E6DDD3] shadow-xs p-6 sm:p-10 space-y-6">
        {/* Heading */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E5B3A] text-white flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#051320]">
            Messages
          </h1>
        </div>

        {/* 2-Tab Bar: DM on FlatX | Activities */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-white border border-[#E6DDD3]">
          <button
            type="button"
            onClick={() => setActiveTab('dm')}
            className={`py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'dm'
                ? 'bg-[#1E5B3A] text-white shadow-xs'
                : 'text-[#344054] hover:bg-[#FAF6F2]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>DM on FlatX</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activities')}
            className={`py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'activities'
                ? 'bg-[#1E5B3A] text-white shadow-xs'
                : 'text-[#344054] hover:bg-[#FAF6F2]'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Activities</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'dm' ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E6DDD3] py-16 px-4 text-center space-y-2">
              <MessageSquare className="w-10 h-10 text-[#98A2B3] mx-auto mb-2" strokeWidth={1.6} />
              <div className="text-base font-semibold text-[#344054]">No messages yet</div>
              <p className="text-xs sm:text-sm text-[#667085]">
                Start messaging listers to see your conversations here
              </p>
            </div>
            <p className="text-center text-xs text-[#667085]">
              Note: Messages sent prior to 15th Dec 2025 are not visible here.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E6DDD3] py-16 px-4 text-center space-y-2">
            <Activity className="w-10 h-10 text-[#98A2B3] mx-auto mb-2" strokeWidth={1.6} />
            <div className="text-base font-semibold text-[#344054]">No activities yet</div>
            <p className="text-xs sm:text-sm text-[#667085]">
              Your contacts, favorites, and messages will appear here
            </p>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
