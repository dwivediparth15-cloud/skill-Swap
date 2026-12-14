import { AlertCircle, Calendar, CheckCircle2, Clock, Coins, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { createSessionBooking } from '../services/bookingService.ts';
import { fetchOfferDetails } from '../services/offerService.ts';
import type { Booking, SkillOffer, TimeSlot } from '../types/skillswap.ts';
import { formatSessionDate, formatTimeRange } from '../utils/formatters.ts';
import LoadingSpinner from './LoadingSpinner.tsx';

interface BookingModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
  onBooked: () => Promise<void> | void;
}

export default function BookingModal({ offer, onClose, onBooked }: BookingModalProps) {
  const { activeMember, refreshActiveMember, notify } = useMember();
  const navigate = useNavigate();

  const [freshOffer, setFreshOffer] = useState<SkillOffer | null>(offer);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!offer) return;
    setFreshOffer(offer);
    setSelectedSlotId('');
    setError(null);
    setConfirmedBooking(null);
    setLoadingSlots(true);

    void fetchOfferDetails(offer.id)
      .then((res) => {
        setFreshOffer(res.offer);
        const nowMs = Date.now();
        const firstOpen = res.offer.slots.find(
          (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs,
        );
        if (firstOpen) {
          setSelectedSlotId(firstOpen.id);
        }
      })
      .catch((err) => {
        setError(extractApiErrorMessage(err, 'Could not load current time slots.'));
      })
      .finally(() => {
        setLoadingSlots(false);
      });
  }, [offer]);

  if (!offer || !activeMember) {
    return null;
  }

  const displayOffer = freshOffer ?? offer;
  const nowMs = Date.now();
  const futureSlots: TimeSlot[] = displayOffer.slots.filter(
    (s) => new Date(s.startTime).getTime() > nowMs,
  );
  const selectedSlot = futureSlots.find((s) => s.id === selectedSlotId) ?? null;

  const handleConfirmBooking = async () => {
    if (!selectedSlot || submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await createSessionBooking({
        offerId: displayOffer.id,
        slotId: selectedSlot.id,
        learnerId: activeMember.id,
      });
      setConfirmedBooking(res.booking);
      await refreshActiveMember();
      await onBooked();
      notify(
        'success',
        'Session Booked',
        `Booking ${res.booking.id} confirmed for ${displayOffer.title}.`,
      );
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Booking could not be completed.');
      setError(msg);
      notify('error', 'Booking Rejected', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="booking-modal-title" className="text-lg font-semibold text-slate-900">
            {confirmedBooking ? 'Booking Confirmed' : 'Book Skill Session'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-base font-semibold text-slate-900">
                  {confirmedBooking.skillTitle}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Your session with {confirmedBooking.mentorName} is scheduled and {confirmedBooking.creditCost} credits have been deducted from your wallet.
                </p>
              </div>
            </div>

            <dl className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Booking ID</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-indigo-700">
                  {confirmedBooking.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Credits Deducted</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                  {confirmedBooking.creditCost} cr
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Session Date</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {formatSessionDate(confirmedBooking.startTime)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Time Window</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-900">
                  {formatTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Back to Marketplace
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/sessions');
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                View My Sessions
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div>
              <p className="text-xs text-slate-500">
                {displayOffer.category} · {displayOffer.difficulty} · {displayOffer.durationMinutes} min
              </p>
              <h3 className="mt-1 text-base font-semibold text-slate-900">{displayOffer.title}</h3>
              <p className="mt-0.5 text-sm text-slate-600">Mentor: {displayOffer.mentorName}</p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-700 mb-2.5">
                Select an Available Time Slot (Next 7 Days)
              </p>
              {loadingSlots ? (
                <LoadingSpinner compact label="Checking slot availability..." />
              ) : futureSlots.length === 0 ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600">
                  No upcoming slots are left for this skill offer.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto flex flex-col gap-2 pr-1">
                  {futureSlots.map((slot) => {
                    const isSelected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors ${
                          slot.isBooked
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                            : isSelected
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Calendar className="w-4 h-4 shrink-0 text-slate-400" />
                          <span className="font-medium truncate">
                            {formatSessionDate(slot.startTime)}
                          </span>
                        </span>
                        <span className="flex items-center gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {formatTimeRange(slot.startTime, slot.endTime)}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              slot.isBooked ? 'text-rose-600' : 'text-emerald-700'
                            }`}
                          >
                            {slot.isBooked ? 'Occupied' : 'Open'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-sm">
              <div>
                <p className="text-xs text-slate-500">Wallet Balance ({activeMember.name})</p>
                <p className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                  {activeMember.wallet.balance} cr{' '}
                  <span className="text-slate-400 font-normal">→</span>{' '}
                  <span
                    className={
                      activeMember.wallet.balance - displayOffer.creditCost < 0
                        ? 'text-rose-600'
                        : 'text-indigo-700'
                    }
                  >
                    {activeMember.wallet.balance - displayOffer.creditCost} cr
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Session Cost</p>
                <p className="mt-0.5 inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-slate-900">
                  <Coins className="w-3.5 h-3.5 text-indigo-600" />
                  {displayOffer.creditCost} cr
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedSlot || submitting || loadingSlots}
                onClick={() => void handleConfirmBooking()}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Confirming...' : `Confirm Booking (${displayOffer.creditCost} cr)`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
