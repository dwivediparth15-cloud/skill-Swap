import { useState } from 'react';

interface MemberAvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
}

const PALETTES: Record<string, string> = {
  'monogram:indigo': 'bg-indigo-50 border-indigo-200 text-indigo-700',
  'monogram:violet': 'bg-violet-50 border-violet-200 text-violet-700',
  'monogram:emerald': 'bg-emerald-50 border-emerald-200 text-emerald-700',
  'monogram:blue': 'bg-blue-50 border-blue-200 text-blue-700',
  'monogram:slate': 'bg-slate-100 border-slate-300 text-slate-700',
};

export default function MemberAvatar({
  src,
  name,
  sizeClass = 'w-9 h-9',
}: MemberAvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const isMonogram = !src || src.startsWith('monogram:');

  if (failed || isMonogram) {
    const colorClass = PALETTES[src] ?? 'bg-indigo-50 border-indigo-200 text-indigo-700';
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-lg border font-semibold text-xs flex items-center justify-center shrink-0 select-none ${colorClass}`}
      >
        {initials || 'SS'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100`}
    />
  );
}
