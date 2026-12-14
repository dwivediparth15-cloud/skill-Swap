import { ArrowUpRight, Calendar, Coins, Star } from 'lucide-react';
import type { SkillOffer } from '../types/skillswap.ts';
import MemberAvatar from './MemberAvatar.tsx';

interface SkillCardProps {
  offer: SkillOffer;
  activeMemberId: string;
  onBook: (offer: SkillOffer) => void;
  variant?: 'default' | 'aurora' | 'emerald' | 'cobalt';
}

export default function SkillCard({
  offer,
  activeMemberId,
  onBook,
  variant = 'default',
}: SkillCardProps) {
  const isOwnOffer = offer.mentorId === activeMemberId;
  const isFullyBooked = offer.openSlotCount === 0;
  const disabled = isOwnOffer || isFullyBooked;

  const isAurora = variant === 'aurora';
  const isCobalt = variant === 'cobalt';
  const isEmerald = variant === 'emerald';

  if (isAurora || isCobalt) {
    const surfaceCls = isCobalt
      ? 'bg-[#071128]/90 border-[#1A2F5E] hover:border-[#38BDF8]/65'
      : 'bg-white/[0.08] backdrop-blur-md border-white/15 hover:border-[#A78BFA]/70';
    const metaMuted = isCobalt ? 'text-slate-400' : 'text-indigo-200/80';
    const categoryText = isCobalt ? 'text-[#38BDF8]' : 'text-[#67E8F9]';
    const descText = isCobalt ? 'text-slate-300/85' : 'text-indigo-100/75';
    const dividerBorder = isCobalt ? 'border-[#152852]' : 'border-white/10';
    const subText = isCobalt ? 'text-slate-400' : 'text-indigo-200/70';
    const slotText = isCobalt ? 'text-[#38BDF8]' : 'text-[#67E8F9]';
    const btnActive = isCobalt
      ? 'bg-gradient-to-r from-[#0C2556] to-[#143B82] border border-blue-400/35 text-white hover:border-[#38BDF8]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]'
      : 'bg-[#7C3AED] text-white hover:bg-[#8B5CF6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]';

    return (
      <article
        className={`border rounded-2xl p-5 flex flex-col justify-between gap-5 transition-colors ${surfaceCls}`}
      >
        <div>
          <div className={`flex items-center justify-between gap-3 text-xs ${metaMuted}`}>
            <p className="truncate">
              <span className={`font-semibold ${categoryText}`}>{offer.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{offer.difficulty}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{offer.durationMinutes} min</span>
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-100 shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              {offer.ratingCount > 0 ? (
                <>
                  <span>{offer.averageRating.toFixed(1)}</span>
                  <span className="text-slate-400">({offer.ratingCount})</span>
                </>
              ) : (
                <span className="text-slate-400">Unrated</span>
              )}
            </span>
          </div>

          <h3 className="mt-2.5 text-base font-semibold text-white leading-snug">
            {offer.title}
          </h3>
          <p className={`mt-2 text-sm leading-relaxed line-clamp-3 ${descText}`}>
            {offer.description}
          </p>
        </div>

        <div className={`pt-4 border-t ${dividerBorder} flex flex-col gap-4`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MemberAvatar
                src={offer.mentorAvatarUrl}
                name={offer.mentorName}
                sizeClass="w-8 h-8"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{offer.mentorName}</p>
                <p className={`text-xs ${subText}`}>
                  {isOwnOffer ? 'Your listing' : 'Peer Mentor'}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="inline-flex items-center gap-1 text-sm font-mono font-semibold tabular-nums text-white">
                <Coins className={`w-3.5 h-3.5 shrink-0 ${slotText}`} />
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                isFullyBooked ? 'text-rose-300' : slotText
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              {isFullyBooked
                ? 'Fully Booked'
                : `${offer.openSlotCount} open ${offer.openSlotCount === 1 ? 'slot' : 'slots'}`}
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onBook(offer)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                disabled
                  ? 'bg-white/[0.06] text-slate-400/50 cursor-not-allowed'
                  : btnActive
              }`}
            >
              <span>{isOwnOffer ? 'Your Offer' : isFullyBooked ? 'Fully Booked' : 'Book Session'}</span>
              {!disabled && <ArrowUpRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </article>
    );
  }

  const cardSurface = isEmerald
    ? 'bg-white border-zinc-200 hover:border-emerald-400 rounded-2xl'
    : 'bg-white border-slate-200 hover:border-slate-300 rounded-xl';

  const categoryColor = isEmerald ? 'text-emerald-700' : 'text-indigo-700';
  const coinColor = isEmerald ? 'text-emerald-600' : 'text-indigo-600';

  const buttonClasses = disabled
    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
    : isEmerald
      ? 'bg-zinc-950 text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600'
      : 'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';

  return (
    <article
      className={`border p-5 flex flex-col justify-between gap-5 transition-colors ${cardSurface}`}
    >
      <div>
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
          <p className="truncate">
            <span className={`font-semibold ${categoryColor}`}>{offer.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{offer.difficulty}</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{offer.durationMinutes} min</span>
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
            {offer.ratingCount > 0 ? (
              <>
                <span>{offer.averageRating.toFixed(1)}</span>
                <span className="text-slate-400">({offer.ratingCount})</span>
              </>
            ) : (
              <span className="text-slate-500">Unrated</span>
            )}
          </span>
        </div>

        <h3 className="mt-2.5 text-base font-semibold text-slate-900 leading-snug">
          {offer.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
          {offer.description}
        </p>
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <MemberAvatar
              src={offer.mentorAvatarUrl}
              name={offer.mentorName}
              sizeClass="w-8 h-8"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {offer.mentorName}
              </p>
              <p className="text-xs text-slate-500">
                {isOwnOffer ? 'Your listing' : 'Peer Mentor'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="inline-flex items-center gap-1 text-sm font-mono font-semibold tabular-nums text-slate-900">
              <Coins className={`w-3.5 h-3.5 shrink-0 ${coinColor}`} />
              {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
              isFullyBooked ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            {isFullyBooked
              ? 'Fully Booked'
              : `${offer.openSlotCount} open ${offer.openSlotCount === 1 ? 'slot' : 'slots'}`}
          </span>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onBook(offer)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${buttonClasses}`}
          >
            {isOwnOffer ? 'Your Offer' : isFullyBooked ? 'Fully Booked' : 'Book Session'}
          </button>
        </div>
      </div>
    </article>
  );
}
