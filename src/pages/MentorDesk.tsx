import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner.tsx';
import OfferForm from '../components/OfferForm.tsx';
import Sidebar from '../components/Sidebar.tsx';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { completeSessionBooking, fetchMemberBookings } from '../services/bookingService.ts';
import { fetchOffers } from '../services/offerService.ts';
import type { Booking, SkillOffer } from '../types/skillswap.ts';
import { formatSessionDate, formatTimeRange } from '../utils/formatters.ts';

export default function MentorDesk() {
  const { activeMember, refreshActiveMember, notify } = useMember();
  const [mentorBookings, setMentorBookings] = useState<Booking[]>([]);
  const [myOffers, setMyOffers] = useState<SkillOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const loadMentorData = useCallback(async () => {
    if (!activeMember) return;
    try {
      setLoading(true);
      setError(null);
      const [bookingsRes, allOffers] = await Promise.all([
        fetchMemberBookings(activeMember.id),
        fetchOffers({ sort: 'newest' }),
      ]);
      const sortedIncoming = [...bookingsRes.mentorBookings].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      );
      setMentorBookings(sortedIncoming);
      setMyOffers(allOffers.filter((o) => o.mentorId === activeMember.id));
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load Mentor Desk data.'));
    } finally {
      setLoading(false);
    }
  }, [activeMember]);

  useEffect(() => {
    void loadMentorData();
  }, [loadMentorData]);

  const handleMarkCompleted = async (booking: Booking) => {
    if (!activeMember || completingId) return;
    setCompletingId(booking.id);
    try {
      const res = await completeSessionBooking(booking.id, activeMember.id);
      await Promise.all([loadMentorData(), refreshActiveMember()]);
      notify(
        'success',
        'Session Completed',
        `+${res.creditedAmount} credits added to your wallet for "${booking.skillTitle}".`,
      );
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Could not mark session as completed.');
      notify('error', 'Completion Rejected', msg);
    } finally {
      setCompletingId(null);
    }
  };

  // Real metrics for Reference 2 Studiq Bento Cards
  const totalSlots = myOffers.reduce((sum, o) => sum + o.totalSlotCount, 0);
  const openSlots = myOffers.reduce((sum, o) => sum + o.openSlotCount, 0);
  const bookedSlots = Math.max(0, totalSlots - openSlots);
  const fillRatePct = totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0;

  const completedCount = mentorBookings.filter((b) => b.status === 'COMPLETED').length;
  const activeIncomingCount = mentorBookings.filter((b) => b.status === 'BOOKED').length;

  // Compute real bar heights per offer slot fill for the Reference 2 dark bar chart card
  const barItems = myOffers.slice(0, 5).map((offer, idx) => {
    const bookedForOffer = Math.max(0, offer.totalSlotCount - offer.openSlotCount);
    const ratio = offer.totalSlotCount > 0 ? bookedForOffer / offer.totalSlotCount : 0;
    return {
      id: offer.id,
      label: `Offer ${idx + 1}`,
      value: bookedForOffer,
      total: offer.totalSlotCount,
      heightPct: Math.max(18, Math.round(ratio * 100)),
    };
  });

  const ringCircumference = 2 * Math.PI * 38;
  const ringOffset = ringCircumference - (fillRatePct / 100) * ringCircumference;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#ECFEFF] via-[#F8FAFC] to-[#E0F2FE]/60">
      <div className="max-w-7xl mx-auto flex min-h-[calc(100vh-4rem)]">
        <Sidebar />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-cyan-100">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7490]">
                <GraduationCap className="w-4 h-4" />
                Module E · Teaching &amp; Payouts
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-zinc-900">
                Mentor Desk
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Publish new skill offers and mark incoming sessions completed after start time to earn credits.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setNowMs(Date.now());
                void loadMentorData();
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-zinc-900 text-white rounded-xl text-xs font-semibold hover:bg-[#0891B2] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Desk
            </button>
          </div>

          {/* Studiq Bento Summary Row inspired by Reference 2: Cyan Circular Ring + Dark Bar Chart + KPI Cards */}
          <section className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Circular Progress Ring Card */}
            <div className="md:col-span-4 bg-white border border-cyan-100 rounded-2xl p-5 flex items-center gap-5">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    fill="none"
                    stroke="#06B6D4"
                    strokeWidth="8"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-lg font-bold tabular-nums text-zinc-900">
                    {fillRatePct}%
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0E7490]">Slot Utilization</p>
                <p className="mt-1 text-base font-semibold text-zinc-900 tabular-nums">
                  {bookedSlots} of {totalSlots} slots booked
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Live ratio across your {myOffers.length} published listings.
                </p>
              </div>
            </div>

            {/* Obsidian Charcoal Bar Chart Card matching Reference 2's dark analytics card */}
            <div className="md:col-span-4 bg-zinc-900 text-white rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-cyan-300">Bookings per Offer</p>
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {mentorBookings.length} total
                </span>
              </div>

              {barItems.length === 0 ? (
                <p className="text-xs text-zinc-400 my-4">
                  Publish an offer below to track slot fill across listings.
                </p>
              ) : (
                <div className="mt-4 flex items-end justify-between gap-2 h-20">
                  {barItems.map((bar) => (
                    <div key={bar.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full max-w-[32px] bg-zinc-800 rounded-md h-14 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-[#06B6D4] rounded-t-md transition-all"
                          style={{ height: `${bar.heightPct}%` }}
                          title={`${bar.label}: ${bar.value}/${bar.total} booked`}
                        />
                      </div>
                      <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dual Metric Tiles matching Reference 2's right stat cards */}
            <div className="md:col-span-4 grid grid-cols-2 gap-4">
              <div className="bg-white border border-cyan-100 rounded-2xl p-5 flex flex-col justify-between">
                <div className="p-2 w-fit rounded-xl bg-cyan-50 text-[#0891B2]">
                  <Users className="w-4 h-4" />
                </div>
                <div className="mt-3">
                  <p className="font-display text-2xl font-bold tabular-nums text-zinc-900">
                    {activeIncomingCount}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Upcoming Bookings</p>
                </div>
              </div>

              <div className="bg-white border border-cyan-100 rounded-2xl p-5 flex flex-col justify-between">
                <div className="p-2 w-fit rounded-xl bg-emerald-50 text-emerald-700">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="mt-3">
                  <p className="font-display text-2xl font-bold tabular-nums text-zinc-900">
                    {completedCount}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Sessions Completed</p>
                </div>
              </div>
            </div>
          </section>

          <div className="mt-6 flex flex-col gap-8">
            {/* Section 1: Create Skill Offer */}
            <OfferForm onOfferCreated={loadMentorData} />

            {/* Section 2: Incoming Learner Bookings */}
            <section className="bg-white border border-cyan-100 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-cyan-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">
                    Manage Incoming Bookings
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sorted chronologically by session start time. Completions unlock once the session start time has passed.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {mentorBookings.length} incoming {mentorBookings.length === 1 ? 'booking' : 'bookings'}
                </span>
              </div>

              {loading ? (
                <div className="p-6">
                  <LoadingSpinner label="Loading incoming bookings..." />
                </div>
              ) : error ? (
                <div role="alert" className="p-6 flex items-center gap-3 text-sm text-rose-700">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : mentorBookings.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No learners have booked your skill offers yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-cyan-100 bg-cyan-50/40 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-4">Booking ID</th>
                        <th className="py-3 px-4">Skill &amp; Learner</th>
                        <th className="py-3 px-4">Schedule</th>
                        <th className="py-3 px-4">Payout</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {mentorBookings.map((booking) => {
                        const hasStarted = nowMs >= new Date(booking.startTime).getTime();
                        const isBooked = booking.status === 'BOOKED';
                        const isCompleted = booking.status === 'COMPLETED';
                        const isCancelled = booking.status === 'CANCELLED';

                        return (
                          <tr key={booking.id} className="hover:bg-cyan-50/30 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                              {booking.id}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-zinc-900">{booking.skillTitle}</p>
                              <p className="text-xs text-slate-500">Learner: {booking.learnerName}</p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-700">
                              <p className="font-medium">{formatSessionDate(booking.startTime)}</p>
                              <p className="font-mono tabular-nums text-slate-500">
                                {formatTimeRange(booking.startTime, booking.endTime)}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-semibold tabular-nums text-zinc-900 whitespace-nowrap">
                              +{booking.creditCost} cr
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {isBooked && (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7490]">
                                  <Clock className="w-3.5 h-3.5" />
                                  BOOKED
                                </span>
                              )}
                              {isCompleted && (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  COMPLETED
                                </span>
                              )}
                              {isCancelled && (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                                  <XCircle className="w-3.5 h-3.5" />
                                  CANCELLED
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {isBooked ? (
                                <button
                                  type="button"
                                  disabled={completingId === booking.id}
                                  onClick={() => void handleMarkCompleted(booking)}
                                  title={
                                    hasStarted
                                      ? 'Mark session completed and receive credits'
                                      : 'Session has not reached start time yet'
                                  }
                                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors ${
                                    hasStarted
                                      ? 'bg-[#0891B2] text-white hover:bg-[#0E7490]'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  } disabled:opacity-60`}
                                >
                                  {completingId === booking.id
                                    ? 'Completing...'
                                    : hasStarted
                                      ? 'Mark Completed'
                                      : 'Mark Completed (Starts Later)'}
                                </button>
                              ) : isCompleted ? (
                                <span className="text-xs font-medium text-emerald-700">
                                  Credited
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400">Closed</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Section 3: Published Skill Offers */}
            <section className="bg-white border border-cyan-100 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">Your Published Skill Offers</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Active listings authored by {activeMember?.name}.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {myOffers.length} {myOffers.length === 1 ? 'listing' : 'listings'}
                </span>
              </div>

              {myOffers.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  You have not published any skill offers yet. Use the form above to add one.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myOffers.map((offer) => (
                    <div
                      key={offer.id}
                      className="p-4 border border-cyan-100 bg-cyan-50/25 rounded-xl flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {offer.category} · {offer.difficulty} · {offer.durationMinutes} min
                        </p>
                        <h3 className="mt-1 text-sm font-semibold text-zinc-900 truncate">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 tabular-nums">
                          {offer.openSlotCount} of {offer.totalSlotCount} slots open
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold tabular-nums text-[#0E7490]">
                          {offer.creditCost} cr
                        </p>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          {offer.ratingCount > 0 ? `${offer.averageRating.toFixed(1)} ★` : 'Unrated'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
