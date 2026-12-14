import { useId, useState } from 'react';

export type LogoTheme = 'home' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface SkillSwapLogoProps {
  theme?: LogoTheme;
  iconOnly?: boolean;
}

const THEME_PALETTES: Record<
  LogoTheme,
  {
    gradStart: string;
    gradEnd: string;
    ringStroke: string;
    swapText: string;
    wordText: string;
    glowClass: string;
  }
> = {
  home: {
    gradStart: '#38BDF8',
    gradEnd: '#1D4ED8',
    ringStroke: 'rgba(56, 189, 248, 0.45)',
    swapText: 'text-[#38BDF8]',
    wordText: 'text-white',
    glowClass: 'group-hover:shadow-[0_0_22px_-4px_rgba(56,189,248,0.6)]',
  },
  marketplace: {
    gradStart: '#8B5CF6',
    gradEnd: '#0891B2',
    ringStroke: 'rgba(103, 232, 249, 0.45)',
    swapText: 'text-[#67E8F9]',
    wordText: 'text-white',
    glowClass: 'group-hover:shadow-[0_0_22px_-4px_rgba(103,232,249,0.55)]',
  },
  wallet: {
    gradStart: '#F97316',
    gradEnd: '#5B45FF',
    ringStroke: 'rgba(251, 146, 60, 0.45)',
    swapText: 'text-[#FB923C]',
    wordText: 'text-white',
    glowClass: 'group-hover:shadow-[0_0_22px_-4px_rgba(249,115,22,0.55)]',
  },
  sessions: {
    gradStart: '#EC4899',
    gradEnd: '#831843',
    ringStroke: 'rgba(244, 114, 182, 0.45)',
    swapText: 'text-[#F472B6]',
    wordText: 'text-white',
    glowClass: 'group-hover:shadow-[0_0_22px_-4px_rgba(236,72,153,0.6)]',
  },
  mentor: {
    gradStart: '#06B6D4',
    gradEnd: '#18181B',
    ringStroke: 'rgba(6, 182, 212, 0.4)',
    swapText: 'text-[#0891B2]',
    wordText: 'text-zinc-900',
    glowClass: 'group-hover:shadow-[0_0_20px_-4px_rgba(6,182,212,0.5)]',
  },
};

export default function SkillSwapLogo({
  theme = 'home',
  iconOnly = false,
}: SkillSwapLogoProps) {
  const uid = useId().replace(/:/g, '');
  const [flipped, setFlipped] = useState(false);
  const palette = THEME_PALETTES[theme];

  return (
    <span
      onClick={() => setFlipped((prev) => !prev)}
      className="group inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 cursor-pointer"
    >
      {/* Designer interactive SVG emblem */}
      <span
        className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none ${palette.glowClass}`}
      >
        <svg
          viewBox="0 0 40 40"
          className="w-9 h-9 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`bg_${uid}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={palette.gradStart} />
              <stop offset="100%" stopColor={palette.gradEnd} />
            </linearGradient>
            <linearGradient id={`shine_${uid}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.22)" />
            </linearGradient>
          </defs>

          {/* Outer beveled squircle */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="10"
            fill={`url(#bg_${uid})`}
          />
          <rect
            x="2.5"
            y="2.5"
            width="35"
            height="35"
            rx="9.5"
            fill="none"
            stroke={`url(#shine_${uid})`}
            strokeWidth="1"
          />

          {/* Subtle corner guide ticks */}
          <circle
            cx="20"
            cy="20"
            r="13.5"
            fill="none"
            stroke={palette.ringStroke}
            strokeWidth="1"
            strokeDasharray="3 3"
            className="origin-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 motion-reduce:transition-none"
          />

          {/* Rotating interlocking swap blades forming an abstract S-nexus */}
          <g
            className={`origin-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              flipped
                ? 'rotate-180 group-hover:rotate-[360deg]'
                : 'rotate-0 group-hover:rotate-180'
            }`}
          >
            {/* Upper-right teach arc + chevron tip */}
            <path
              d="M12.5 16.5C14.2 12.6 18.7 10.9 22.8 12.2C25.2 13 27 14.9 27.8 17.2"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M25.2 16.6L28.1 17.9L29.1 14.9"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Lower-left learn arc + chevron tip */}
            <path
              d="M27.5 23.5C25.8 27.4 21.3 29.1 17.2 27.8C14.8 27 13 25.1 12.2 22.8"
              fill="none"
              stroke="rgba(255,255,255,0.88)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M14.8 23.4L11.9 22.1L10.9 25.1"
              fill="none"
              stroke="rgba(255,255,255,0.88)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Central diamond time-credit pivot */}
          <polygon
            points="20,16.4 23.6,20 20,23.6 16.4,20"
            fill="#FFFFFF"
            className="origin-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:rotate-90 motion-reduce:transition-none"
          />
        </svg>
      </span>

      {/* Crisp geometric two-tone wordmark */}
      {!iconOnly && (
        <span className="font-display text-xl font-extrabold tracking-tight leading-none inline-flex items-baseline">
          <span
            className={`transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-0.5 motion-reduce:transition-none ${palette.wordText}`}
          >
            Skill
          </span>
          <span
            className={`transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 motion-reduce:transition-none ${palette.swapText}`}
          >
            Swap
          </span>
        </span>
      )}
    </span>
  );
}
