import {
  BookOpen,
  Code2,
  Film,
  Globe,
  Languages,
  Music,
  Palette,
  Sparkles,
} from 'lucide-react';
import { DIFFICULTY_LEVELS, SKILL_CATEGORIES, type SkillCategory } from '../types/skillswap.ts';

interface FilterPanelProps {
  category: string;
  difficulty: string;
  sort: string;
  onCategoryChange: (value: string) => void;
  onDifficultyChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const CATEGORY_ICONS: Record<SkillCategory, typeof Code2> = {
  Programming: Code2,
  'Web Development': Globe,
  Design: Palette,
  Languages: Languages,
  Music: Music,
  'Video Editing': Film,
  Academics: BookOpen,
};

export default function FilterPanel({
  category,
  difficulty,
  sort,
  onCategoryChange,
  onDifficultyChange,
  onSortChange,
  onReset,
  hasActiveFilters,
}: FilterPanelProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <div
        role="tablist"
        aria-label="Filter by category"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === 'All'}
          onClick={() => onCategoryChange('All')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
            category === 'All'
              ? 'bg-[#7C3AED] text-white border-[#A78BFA]'
              : 'bg-white/[0.06] text-indigo-100/85 border-white/15 hover:bg-white/[0.12] hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          All
        </button>
        {SKILL_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat];
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(cat)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#7C3AED] text-white border-[#A78BFA]'
                  : 'bg-white/[0.06] text-indigo-100/85 border-white/15 hover:bg-white/[0.12] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {cat}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="difficulty-filter"
            className="text-xs font-medium text-indigo-200/80 whitespace-nowrap"
          >
            Difficulty
          </label>
          <select
            id="difficulty-filter"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="h-9 px-3 bg-[#1A1344] border border-white/15 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-[#A78BFA]"
          >
            <option value="All">All Levels</option>
            {DIFFICULTY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="sort-filter"
            className="text-xs font-medium text-indigo-200/80 whitespace-nowrap"
          >
            Sort by
          </label>
          <select
            id="sort-filter"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-9 px-3 bg-[#1A1344] border border-white/15 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-[#A78BFA]"
          >
            <option value="newest">Newest Offers</option>
            <option value="cost_asc">Credits: Low to High</option>
            <option value="cost_desc">Credits: High to Low</option>
            <option value="rating_desc">Average Rating: High to Low</option>
            <option value="rating_asc">Average Rating: Low to High</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="h-9 px-3 text-xs font-semibold text-[#67E8F9] hover:bg-white/10 rounded-xl transition-colors whitespace-nowrap"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
