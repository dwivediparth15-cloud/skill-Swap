import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Need to learn a skill? Search topics or mentors...',
}: SearchBarProps) {
  return (
    <div className="relative flex-1 min-w-0">
      <Search
        className="w-4 h-4 text-indigo-300 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search skills or mentors"
        className="w-full h-11 pl-11 pr-10 bg-white/[0.08] border border-white/15 rounded-xl text-sm text-white placeholder:text-indigo-200/60 focus:outline-none focus:border-[#A78BFA] focus:ring-2 focus:ring-[#7C3AED]/30 transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-indigo-200/70 hover:text-white rounded"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
