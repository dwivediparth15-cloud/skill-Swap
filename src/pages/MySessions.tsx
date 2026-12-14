import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.tsx';
import RatingModal from '../components/RatingModal.tsx';
import SessionCard from '../components/SessionCard.tsx';
import Sidebar from '../components/Sidebar.tsx';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { cancelSessionBooking, fetchMemberBookings } from '../services/bookingService.ts';
import type { Booking, BookingStatus } from '../types/skillswap.ts';

type StatusFilter = 'ALL' | BookingStatus;

const SUITE_TILES: {
  id: StatusFilter;
  title: string;
  description: string;
  icon: typeof CalendarCheck2;
}[] = [
  {
    id: 'ALL',
    title: 'All Sessions',
    description: 'Complete schedule & ledger history.',
    icon: CalendarCheck2,
  },
  {
    id: 'BOOKED',
    title: 'Booked Slots',
    description: 'Active upcoming peer reservations.',
    icon: Clock,
  },
  {
    id: 'COMPLETED',
    title: 'Completed',
    description: 'Ready for 1–5 star mentor rating.',
    icon: CheckCircle2,
  },
  {
    id: 'CANCELLED',
    title: 'Cancelled',
    description: 'Released slots & credited refunds.',
    icon: XCircle,
  },
];

export default function MySessions() {
  const { activeMember, refreshActiveMember, notify } = useMember();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null);

  const loadBookings = useCallback(async () => {
    if (!activeMember) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMemberBookings(activeMember.id);
      setBookings(data.learnerBookings);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load your sessions.'));
    } finally {
      setLoading(false);
    }
  }, [activeMember]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!activeMember) return;
    try {
      const res = await cancelSessionBooking(bookingId, activeMember.id);
      await Promise.all([loadBookings(), refreshActiveMember()]);
      notify(
        'info',
        'Session Cancelled',
        `Booking ${bookingId} cancelled. ${res.refundAmount} credit${res.refundAmount === 1 ? '' : 's'} refunded (${res.fullRefund ? '100%' : '50% floored'} policy).`,
      );
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Could not cancel this session.');
      notify('error', 'Cancellation Failed', msg);
    }
  };

  const activeCount = bookings.filter((b) => b.status === 'BOOKED').length;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;
  const counts: Record<StatusFilter, number> = {
    ALL: bookings.length,
    BOOKED: activeCount,
    COMPLETED: completedCount,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  const filteredBookings =
    statusFilter === 'ALL'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#09030A] text-white relative overflow-hidden">
      {/* Subtle crimson-magenta ambient corner glows matching Tea-Fi reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#BE185D]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-[#831843]/25 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto flex min-h-[calc(100vh-4rem)]">
        <Sidebar />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8">
          {/* Header inspired by Tea-Fi "OUR PRODUCT SUITE" dark showcase */}
          <section className="bg-[#120510]/90 border border-[#3B1230] rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F472B6]">
                  <CalendarCheck2 className="w-4 h-4" />
                  Module D · Session Suite
                </p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  My Sessions
                </h1>
                <p className="mt-1.5 text-sm text-zinc-300 max-w-2xl">
                  Inspect your booked, completed, and cancelled workshops, trigger fair refunds, and rate completed mentoring.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2 bg-[#1A0817] border border-[#3B1230] rounded-xl text-xs font-mono tabular-nums text-pink-100">
                  Active Limit: <strong className="text-[#F472B6]">{activeCount} / 3</strong>
                </div>
                <button
                  type="button"
                  onClick={() => void loadBookings()}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#1A0817] border border-[#3B1230] rounded-xl text-xs font-semibold text-white hover:border-[#EC4899]/60 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#F472B6]" />
                  Refresh
                </button>
              </div>
            </div>

            {/* 4-Card Icon Suite Grid echoing the Tea-Fi Product Suite layout */}
            <div
              role="tablist"
              aria-label="Filter sessions by status"
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
            >
              {SUITE_TILES.map((tile) => {
                const Icon = tile.icon;
                const selected = statusFilter === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setStatusFilter(tile.id)}
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border text-left transition-colors ${
                      selected
                        ? 'bg-[#1E091A] border-[#EC4899]'
                        : 'bg-[#0C040B]/70 border-[#3B1230] hover:border-[#9D174D]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-gradient-to-br from-[#EC4899] to-[#9D174D] border-[#F472B6] text-white'
                          : 'bg-[#260B20] border-[#4C173E] text-[#F472B6]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                        <span className="truncate">{tile.title}</span>
                        <span className="font-mono text-xs text-[#F472B6] tabular-nums shrink-0">
                          ({counts[tile.id]})
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400 leading-snug">
                        {tile.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-[#3B1230] flex items-center gap-2.5 text-xs text-zinc-300">
              <ShieldCheck className="w-4 h-4 text-[#F472B6] shrink-0" />
              <span>
                Cancellation rules: 100% refund when cancelled 2+ hours before start; 50% rounded down inside 2 hours, immediately releasing the time slot.
              </span>
            </div>
          </section>

          <section className="mt-6">
            {loading ? (
              <LoadingSpinner dark label="Loading your sessions..." />
            ) : error ? (
              <div
                role="alert"
                className="bg-[#120510] border border-rose-500/40 rounded-2xl p-6 flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">Could not load sessions</p>
                    <p className="text-sm text-zinc-300 mt-0.5">{error}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadBookings()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#DB2777] rounded-xl hover:bg-[#EC4899] shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-[#120510]/90 border border-[#3B1230] rounded-2xl p-10 text-center">
                <h2 className="text-base font-semibold text-white">
                  {statusFilter === 'ALL'
                    ? 'No Sessions Booked Yet'
                    : `No ${statusFilter} Sessions`}
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto">
                  {statusFilter === 'ALL'
                    ? 'Visit the Skill Marketplace to reserve your first peer mentoring session.'
                    : 'Choose another suite filter above or explore the marketplace to book new sessions.'}
                </p>
                <Link
                  to="/marketplace"
                  className="inline-block mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#DB2777] rounded-xl hover:bg-[#EC4899]"
                >
                  Explore Marketplace
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredBookings.map((booking) => (
                  <SessionCard
                    key={booking.id}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    onOpenRating={(b) => setRatingBooking(b)}
                  />
                ))}
              </div>
            )}
          </section>
        </main>

        <RatingModal
          booking={ratingBooking}
          onClose={() => setRatingBooking(null)}
          onRated={loadBookings}
        />
      </div>
    </div>
  );
}
