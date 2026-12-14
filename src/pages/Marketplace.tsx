import { AlertCircle, BookOpen, Compass, RefreshCw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import BookingModal from '../components/BookingModal.tsx';
import FilterPanel from '../components/FilterPanel.tsx';
import LoadingSpinner from '../components/LoadingSpinner.tsx';
import SearchBar from '../components/SearchBar.tsx';
import Sidebar from '../components/Sidebar.tsx';
import SkillCard from '../components/SkillCard.tsx';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { fetchOffers } from '../services/offerService.ts';
import type { SkillOffer } from '../types/skillswap.ts';

export default function Marketplace() {
  const { activeMember } = useMember();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [sort, setSort] = useState('newest');

  const [offers, setOffers] = useState<SkillOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadOffers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await fetchOffers({
        search: debouncedSearch || undefined,
        category: category !== 'All' ? category : undefined,
        difficulty: difficulty !== 'All' ? difficulty : undefined,
        sort,
      });
      setOffers(list);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load marketplace offers.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, difficulty, sort]);

  useEffect(() => {
    void loadOffers();
  }, [loadOffers]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== 'All' ||
    difficulty !== 'All' ||
    sort !== 'newest';

  const handleReset = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setDifficulty('All');
    setSort('newest');
  };

  const firstName = activeMember?.name.split(' ')[0] || 'Student';
  const totalOpenSlots = offers.reduce((sum, o) => sum + o.openSlotCount, 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#0E0A26] via-[#1C1447] to-[#11224D] text-white relative overflow-hidden">
      {/* Subtle radial cyan-violet glow matching the Query Study Companion reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#0891B2]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-[#7C3AED]/25 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto flex min-h-[calc(100vh-4rem)]">
        <Sidebar />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8">
          {/* Greeting + Frosted Action Cards + Search Header inspired by Query AI Study Companion */}
          <section className="bg-white/[0.06] backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9]">
                  <Sparkles className="w-3.5 h-3.5" />
                  SkillSwap Peer Exchange
                </p>
                <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Hey {firstName}, Explore Skills
                </h1>
                <p className="mt-1.5 text-sm text-indigo-100/80 max-w-xl">
                  Discover student-led sessions, compare credit costs, and book open slots across the next 7 days.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 shrink-0">
                <div className="bg-white/[0.08] border border-white/15 rounded-2xl px-4 py-3.5 min-w-[140px]">
                  <div className="flex items-center justify-between text-indigo-200/80">
                    <Compass className="w-4 h-4 text-[#67E8F9]" />
                    <span className="text-[11px] font-medium">Offers</span>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-white">
                    {loading ? '—' : offers.length}
                  </p>
                </div>

                <div className="bg-white/[0.08] border border-white/15 rounded-2xl px-4 py-3.5 min-w-[140px]">
                  <div className="flex items-center justify-between text-indigo-200/80">
                    <BookOpen className="w-4 h-4 text-[#C4B5FD]" />
                    <span className="text-[11px] font-medium">Open Slots</span>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-white">
                    {loading ? '—' : totalOpenSlots}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <SearchBar value={search} onChange={setSearch} />
              <button
                type="button"
                onClick={() => void loadOffers()}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 bg-white/[0.08] border border-white/15 rounded-xl text-xs font-semibold text-white hover:bg-white/[0.15] transition-colors shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#67E8F9]" />
                Refresh
              </button>
            </div>

            <FilterPanel
              category={category}
              difficulty={difficulty}
              sort={sort}
              onCategoryChange={setCategory}
              onDifficultyChange={setDifficulty}
              onSortChange={setSort}
              onReset={handleReset}
              hasActiveFilters={hasActiveFilters}
            />
          </section>

          <section className="mt-6">
            {loading ? (
              <LoadingSpinner dark label="Loading skill marketplace..." />
            ) : error ? (
              <div
                role="alert"
                className="bg-white/[0.08] backdrop-blur-md border border-rose-400/40 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">Could not load offers</p>
                    <p className="text-sm text-indigo-100/75 mt-0.5">{error}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadOffers()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#7C3AED] rounded-xl hover:bg-[#8B5CF6] shrink-0"
                >
                  Try Again
                </button>
              </div>
            ) : offers.length === 0 ? (
              <div className="bg-white/[0.07] backdrop-blur-md border border-white/15 rounded-2xl p-10 text-center">
                <h2 className="text-base font-semibold text-white">No Matching Skill Offers</h2>
                <p className="mt-1.5 text-sm text-indigo-100/75 max-w-md mx-auto">
                  No offers matched your current search or filters. Clear your filters to view all available peer workshops.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#7C3AED] rounded-xl hover:bg-[#8B5CF6]"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {offers.map((offer) => (
                  <SkillCard
                    key={offer.id}
                    offer={offer}
                    activeMemberId={activeMember?.id ?? ''}
                    onBook={(o) => setSelectedOffer(o)}
                    variant="aurora"
                  />
                ))}
              </div>
            )}
          </section>
        </main>

        <BookingModal
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
          onBooked={loadOffers}
        />
      </div>
    </div>
  );
}
