import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import MemberSwitcher from './MemberSwitcher.tsx';
import SkillSwapLogo, { type LogoTheme } from './SkillSwapLogo.tsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/wallet', label: 'Wallet' },
  { to: '/sessions', label: 'My Sessions' },
  { to: '/mentor-desk', label: 'Mentor Desk' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const isWallet = pathname.startsWith('/wallet');
  const isMarketplace = pathname.startsWith('/marketplace');
  const isSessions = pathname.startsWith('/sessions');
  const isMentorDesk = pathname.startsWith('/mentor-desk');
  const isHome = !isWallet && !isMarketplace && !isSessions && !isMentorDesk;
  const isDarkNav = isHome || isWallet || isMarketplace || isSessions;

  const logoTheme: LogoTheme = isWallet
    ? 'wallet'
    : isMarketplace
      ? 'marketplace'
      : isSessions
        ? 'sessions'
        : isMentorDesk
          ? 'mentor'
          : 'home';

  const headerTone = isWallet
    ? 'bg-[#0B081D]/95 border-[#251E4A] text-white'
    : isMarketplace
      ? 'bg-[#0E0A26]/95 border-white/10 text-white'
      : isSessions
        ? 'bg-[#09030A]/95 border-[#3B1230] text-white'
        : isMentorDesk
          ? 'bg-white/95 border-cyan-100 text-slate-900'
          : 'bg-[#020510]/95 border-[#132245] text-white';

  const activeLinkTone = isWallet
    ? 'text-white border-[#5B45FF]'
    : isMarketplace
      ? 'text-white border-[#A78BFA]'
      : isSessions
        ? 'text-white border-[#EC4899]'
        : isMentorDesk
          ? 'text-[#0E7490] border-[#06B6D4]'
          : 'text-white border-[#38BDF8]';

  const inactiveLinkTone = isDarkNav
    ? 'text-zinc-300/80 border-transparent hover:text-white hover:border-white/40'
    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300';

  return (
    <header className={`sticky top-0 z-40 backdrop-blur border-b transition-colors ${headerTone}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link to="/" aria-label="SkillSwap Home" className="whitespace-nowrap shrink-0">
          <SkillSwapLogo theme={logoTheme} />
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive ? activeLinkTone : inactiveLinkTone
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <MemberSwitcher dark={isDarkNav} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className={`lg:hidden p-2 rounded-lg border ${
              isDarkNav
                ? 'border-white/15 text-zinc-100 hover:bg-white/10'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`lg:hidden border-t px-4 py-3 flex flex-col gap-1 ${
            isSessions
              ? 'border-[#3B1230] bg-[#09030A] text-white'
              : isHome
                ? 'border-[#132245] bg-[#020510] text-white'
                : isDarkNav
                  ? 'border-white/10 bg-[#0E0A26] text-white'
                  : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  isSessions
                    ? isActive
                      ? 'bg-[#DB2777]/25 text-white'
                      : 'text-pink-100/80 hover:bg-white/10'
                    : isHome
                      ? isActive
                        ? 'bg-[#1D4ED8]/35 text-white'
                        : 'text-slate-300 hover:bg-white/10'
                      : isDarkNav
                        ? isActive
                          ? 'bg-[#7C3AED]/30 text-white'
                          : 'text-indigo-200 hover:bg-white/10'
                        : isActive
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
