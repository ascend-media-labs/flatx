import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus, Search } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';
import { EASE_OUT_EXPO, PageTransition, ScrollReveal } from '../components/MotionPrimitives';

const CATEGORIES = ['All', 'Getting Started', 'Pricing & Brokerage', 'Trust & Brokers', 'About the Platform'];

export function FaqPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (q && !`${item.question} ${item.answer}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeCategory, searchQuery]);

  return (
    <PageTransition className="bg-[#F7EEE5]/55 pb-24 min-h-screen">
      <section className="bg-white border-b border-[#E6DDD3]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 lg:py-20 text-center">
          <p className="text-sm font-medium text-[#046A28] mb-3">Support</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#051320]">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-base text-[#475467]">
            Straightforward answers about zero brokerage, flatmate matching, verification, pricing, and broker moderation on FlatX.
          </p>

          <div className="mt-8 relative max-w-md mx-auto">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOpenIndex(0);
              }}
              placeholder="Search questions..."
              aria-label="Search frequently asked questions"
              className="w-full h-11 pl-10 pr-4 text-sm bg-[#F7EEE5]/55 border border-[#E6DDD3] rounded-lg text-[#051320] placeholder:text-[#667085] focus:outline-none focus:bg-white focus:border-[#046A28] focus:ring-2 focus:ring-[#046A28]/15"
            />
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-10">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setOpenIndex(0);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-white text-[#051320] shadow-xs'
                    : 'text-[#475467] hover:text-[#051320]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        <ScrollReveal className="bg-white border border-[#E6DDD3] rounded-2xl divide-y divide-[#E4E7EC]">
          {visibleItems.length > 0 ? (
            visibleItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="px-6 sm:px-7">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-start justify-between gap-6 text-left cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#667085] mb-1">
                        {item.category}
                      </div>
                      <h2 className="font-display text-base sm:text-lg font-semibold text-[#051320] group-hover:text-[#046A28] transition-colors">
                        {item.question}
                      </h2>
                    </div>
                    <span className="mt-2 inline-flex w-7 h-7 shrink-0 items-center justify-center rounded-full border border-[#E6DDD3] text-[#475467] group-hover:border-[#046A28] group-hover:text-[#046A28] transition-colors">
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm sm:text-base text-[#475467] leading-relaxed max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="p-10 text-center text-sm text-[#667085]">
              No matching questions found. Try a different search term.
            </div>
          )}
        </ScrollReveal>

        <div className="mt-10 text-center text-sm text-[#475467]">
          Ready to explore?{' '}
          <Link to="/listings" className="font-semibold text-[#046A28] hover:underline">
            Browse demo listings
          </Link>{' '}
          or review{' '}
          <Link to="/pricing" className="font-semibold text-[#046A28] hover:underline">
            plan details
          </Link>
          .
        </div>
      </div>
    </PageTransition>
  );
}
