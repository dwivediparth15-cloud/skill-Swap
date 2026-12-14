import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { createSkillOffer } from '../services/offerService.ts';
import {
  DIFFICULTY_LEVELS,
  SKILL_CATEGORIES,
  type DifficultyLevel,
  type SkillCategory,
} from '../types/skillswap.ts';

interface OfferFormProps {
  onOfferCreated: () => Promise<void> | void;
}

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function OfferForm({ onOfferCreated }: OfferFormProps) {
  const { activeMember, notify } = useMember();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<30 | 60>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState<string>(() => {
    const d = new Date(Date.now() + 3 * 60 * 60 * 1000);
    d.setSeconds(0, 0);
    return toLocalDateTimeInputValue(d);
  });
  const [slots, setSlots] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddSlot = () => {
    setError(null);
    if (!slotInput) {
      setError('Please pick a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotInput);
    if (!Number.isFinite(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setError('Time slot must be in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setError('That time slot has already been added.');
      return;
    }
    setSlots((prev) => [...prev, iso].sort());
  };

  const handleAddQuickOffset = (minutesFromNow: number) => {
    setError(null);
    const d = new Date(Date.now() + minutesFromNow * 60 * 1000);
    d.setSeconds(0, 0);
    const iso = d.toISOString();
    if (!slots.includes(iso)) {
      setSlots((prev) => [...prev, iso].sort());
    }
  };

  const handleRemoveSlot = (isoToRemove: string) => {
    setSlots((prev) => prev.filter((s) => s !== isoToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || submitting) return;

    setError(null);

    if (title.trim().length < 3) {
      setError('Skill title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }
    if (slots.length === 0) {
      setError('Please add at least one future time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSkillOffer({
        mentorId: activeMember.id,
        title: title.trim(),
        description: description.trim(),
        category,
        difficulty,
        durationMinutes,
        creditCost,
        slotStartTimes: slots,
      });

      setTitle('');
      setDescription('');
      setSlots([]);
      notify(
        'success',
        'Skill Offer Published',
        `"${created.title}" is now live in the Marketplace.`,
      );
      await onOfferCreated();
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Could not publish skill offer.');
      setError(msg);
      notify('error', 'Offer Rejected', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="bg-white border border-cyan-100 rounded-2xl p-6 flex flex-col gap-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-zinc-900">Create New Skill Offer</h2>
        <p className="mt-1 text-sm text-slate-500">
          Publishing as <span className="font-semibold text-zinc-900">{activeMember?.name}</span>. New offers appear immediately in the Marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label htmlFor="offer-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Skill Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="offer-title"
            type="text"
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Graph Algorithms & BFS/DFS Practice"
            className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="offer-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Session Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="offer-desc"
            rows={3}
            value={description}
            maxLength={800}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what learners will practice and walk away with..."
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4]"
          />
        </div>

        <div>
          <label htmlFor="offer-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="offer-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#06B6D4]"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="offer-difficulty" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Difficulty Level <span className="text-rose-600">*</span>
          </label>
          <select
            id="offer-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#06B6D4]"
          >
            {DIFFICULTY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="offer-duration" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Duration <span className="text-rose-600">*</span>
          </label>
          <select
            id="offer-duration"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value) as 30 | 60)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#06B6D4]"
          >
            <option value={30}>30 minutes</option>
            <option value={60}>60 minutes</option>
          </select>
        </div>

        <div>
          <label htmlFor="offer-credits" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Credit Cost (1–5) <span className="text-rose-600">*</span>
          </label>
          <select
            id="offer-credits"
            value={creditCost}
            onChange={(e) => setCreditCost(Number(e.target.value))}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#06B6D4]"
          >
            {[1, 2, 3, 4, 5].map((num) => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'credit' : 'credits'}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100">
        <label htmlFor="offer-slot-input" className="block text-xs font-semibold text-slate-700 mb-2">
          Available Future Time Slots <span className="text-rose-600">*</span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id="offer-slot-input"
            type="datetime-local"
            value={slotInput}
            onChange={(e) => setSlotInput(e.target.value)}
            className="h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#06B6D4]"
          />
          <button
            type="button"
            onClick={handleAddSlot}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-[#0E7490] bg-cyan-50 border border-cyan-200 rounded-xl hover:bg-cyan-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Time Slot
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Quick presets:</span>
          <button
            type="button"
            onClick={() => handleAddQuickOffset(2)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-cyan-50 hover:text-[#0E7490] rounded-lg transition-colors"
          >
            +2 min
          </button>
          <button
            type="button"
            onClick={() => handleAddQuickOffset(60)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-cyan-50 hover:text-[#0E7490] rounded-lg transition-colors"
          >
            +1 hour
          </button>
          <button
            type="button"
            onClick={() => handleAddQuickOffset(300)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-cyan-50 hover:text-[#0E7490] rounded-lg transition-colors"
          >
            +5 hours
          </button>
          <button
            type="button"
            onClick={() => handleAddQuickOffset(1440)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-cyan-50 hover:text-[#0E7490] rounded-lg transition-colors"
          >
            +24 hours
          </button>
        </div>

        {slots.length > 0 ? (
          <ul className="mt-3 divide-y divide-cyan-100 border border-cyan-100 rounded-xl bg-cyan-50/40">
            {slots.map((iso) => (
              <li key={iso} className="px-3.5 py-2 flex items-center justify-between text-xs text-slate-800">
                <span className="font-mono tabular-nums">
                  {new Date(iso).toLocaleString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}{' '}
                  ({durationMinutes} min)
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(iso)}
                  aria-label="Remove slot"
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2.5 text-xs text-slate-500">
            No time slots added yet. Add at least one future time slot above.
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-sm text-rose-800"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-zinc-900 rounded-xl hover:bg-[#0891B2] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Publishing Offer...' : 'Publish Skill Offer'}
        </button>
      </div>
    </form>
  );
}
