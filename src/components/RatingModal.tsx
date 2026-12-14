import { AlertCircle, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { submitSessionRating } from '../services/ratingService.ts';
import type { Booking } from '../types/skillswap.ts';

interface RatingModalProps {
  booking: Booking | null;
  onClose: () => void;
  onRated: () => Promise<void> | void;
}

export default function RatingModal({ booking, onClose, onRated }: RatingModalProps) {
  const { activeMember, notify } = useMember();
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStars(5);
    setComment('');
    setError(null);
  }, [booking?.id]);

  if (!booking || !activeMember) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      await submitSessionRating({
        bookingId: booking.id,
        learnerId: activeMember.id,
        stars,
        comment: comment.trim(),
      });
      notify(
        'success',
        'Rating Submitted',
        `Your ${stars}-star rating for "${booking.skillTitle}" has been recorded.`,
      );
      await onRated();
      onClose();
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Could not submit rating.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="rating-modal-title" className="text-lg font-semibold text-slate-900">
            Rate Completed Session
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6">
          <p className="text-xs font-mono text-slate-500">Booking {booking.id}</p>
          <p className="mt-1 text-base font-semibold text-slate-900">{booking.skillTitle}</p>
          <p className="text-sm text-slate-600">Mentor: {booking.mentorName}</p>

          <div className="mt-5">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Star Rating (1 to 5)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= stars;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStars(value)}
                    aria-label={`Rate ${value} star${value === 1 ? '' : 's'}`}
                    className={`p-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-amber-50 border-amber-300 text-amber-500'
                        : 'bg-white border-slate-200 text-slate-300 hover:text-slate-400'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${active ? 'fill-amber-400' : ''}`} />
                  </button>
                );
              })}
              <span className="ml-2 text-sm font-mono font-semibold tabular-nums text-slate-800">
                {stars} / 5
              </span>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="rating-comment" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Optional Feedback
            </label>
            <textarea
              id="rating-comment"
              rows={3}
              maxLength={400}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the mentoring session?"
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2 text-sm text-rose-800"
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
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
