import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  compact?: boolean;
  dark?: boolean;
}

export default function LoadingSpinner({
  label = 'Loading...',
  compact = false,
  dark = false,
}: LoadingSpinnerProps) {
  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-2 text-sm ${
          dark ? 'text-indigo-200' : 'text-slate-600'
        }`}
      >
        <Loader2
          className={`w-4 h-4 animate-spin shrink-0 ${
            dark ? 'text-[#67E8F9]' : 'text-indigo-600'
          }`}
        />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Loader2
        className={`w-7 h-7 animate-spin ${dark ? 'text-[#67E8F9]' : 'text-indigo-600'}`}
      />
      <p className={`mt-3 text-sm font-medium ${dark ? 'text-indigo-100' : 'text-slate-600'}`}>
        {label}
      </p>
    </div>
  );
}
