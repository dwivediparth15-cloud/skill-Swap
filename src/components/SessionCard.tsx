import { Calendar, CheckCircle2, Clock, Coins, Star, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { Booking } from '../types/skillswap.ts';
import { formatSessionDate, formatTimeRange, getRefundPreview } from '../utils/formatters.ts';

interface SessionCardProps {
  booking: Booking;
  onCancel: (bookingId: string) => Promise<void>;
  onOpenRating: (booking: Booking) => void;
}

export default function SessionCard({ booking, onCancel, onOpenRating }: SessionCardProps) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const refundPreview = getRefundPreview(booking.creditCost, booking.startTime);

  const isBooked = booking.status === 'BOOKED';
  const isCompleted = booking.status === 'COMPLETED';

  const statusConfig = isBooked
    ? { label: 'BOOKED', color: 'text-[#F472B6]', Icon: Clock }
    : isCompleted
      ? { label: 'COMPLETED', color: 'text-emerald-400', Icon: CheckCircle2 }
      : { label: 'CANCELLED', color: 'text-rose-400', Icon: XCircle };

  const StatusIcon = statusConfig.Icon;

  const handleConfirmCancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    try {
      await onCancel(booking.id);
      setConfirmingCancel(false);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <article
      className={`rounded-2xl border p-5 flex flex-col gap-4 transition-colors ${
        isBooked
          ? 'bg-[#170715] border-[#EC4899]/40 hover:border-[#EC4899]/75'
          : 'bg-[#120510]/90 border-[#3B1230] hover:border-[#6D1F55]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          {/* Glowing magenta icon tile inspired by the Tea-Fi Product Suite cards */}
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#DB2777]/30 to-[#831843]/40 border border-[#EC4899]/40 flex items-center justify-center shrink-0">
            <StatusIcon className="w-5 h-5 text-[#F472B6]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-mono tabular-nums text-pink-200/70">
              Booking {booking.id} · {booking.category}
            </p>
            <h3 className="mt-1 text-base font-semibold text-white truncate">{booking.skillTitle}</h3>
            <p className="mt-0.5 text-sm text-zinc-300">Mentor: {booking.mentorName}</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide shrink-0 ${statusConfig.color}`}
        >
          <StatusIcon className="w-4 h-4 shrink-0" />
          {statusConfig.label}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 px-4 py-3 rounded-xl bg-[#0B030A]/80 border border-[#3B1230] text-sm text-zinc-200">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#F472B6] shrink-0" />
          <span>{formatSessionDate(booking.startTime)}</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-semibold tabular-nums text-white">
          <Clock className="w-4 h-4 text-[#F472B6] shrink-0" />
          <span>{formatTimeRange(booking.startTime, booking.endTime)}</span>
        </div>
        <div className="flex items-center gap-2 font-mono font-semibold tabular-nums text-white">
          <Coins className="w-4 h-4 text-[#F472B6] shrink-0" />
          <span>{booking.creditCost} cr</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {isBooked && (
          <>
            <p className="text-xs text-zinc-300">
              Cancel policy now:{' '}
              <span className="font-semibold text-white">
                {refundPreview.refundAmount} cr refund (
                {refundPreview.isFullRefund
                  ? '100%, >=2h before start'
                  : '50% rounded down, <2h before start'}
                )
              </span>
            </p>
            {confirmingCancel ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setConfirmingCancel(false)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-200 bg-white/[0.06] border border-white/15 rounded-lg hover:bg-white/[0.12]"
                >
                  Keep Session
                </button>
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => void handleConfirmCancel()}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-500 disabled:opacity-60"
                >
                  {cancelling
                    ? 'Cancelling...'
                    : `Confirm Cancel (+${refundPreview.refundAmount} cr)`}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingCancel(true)}
                className="px-3.5 py-2 text-xs font-semibold text-[#F9A8D4] border border-[#EC4899]/40 bg-[#DB2777]/15 rounded-xl hover:bg-[#DB2777]/30 transition-colors"
              >
                Cancel Session
              </button>
            )}
          </>
        )}

        {isCompleted && (
          <>
            <p className="text-xs text-zinc-300">
              {booking.rated
                ? 'Thank you for rating this session.'
                : 'Session completed. Share a rating for your mentor.'}
            </p>
            {booking.rated ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                Rated
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onOpenRating(booking)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#DB2777] rounded-xl hover:bg-[#EC4899] transition-colors"
              >
                Rate Session (1–5 Stars)
              </button>
            )}
          </>
        )}

        {booking.status === 'CANCELLED' && (
          <p className="text-xs text-zinc-300">
            Cancelled · Refunded{' '}
            <span className="font-mono font-semibold text-white tabular-nums">
              {booking.refundedAmount} cr
            </span>{' '}
            · Time slot released
          </p>
        )}
      </div>
    </article>
  );
}
