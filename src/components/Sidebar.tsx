import { BookOpen, CalendarCheck2, Compass, GraduationCap, Wallet } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useMember } from '../context/MemberContext.tsx';
import MemberAvatar from './MemberAvatar.tsx';

const WORKSPACE_LINKS = [
  { to: '/marketplace', label: 'Skill Marketplace', icon: Compass },
  { to: '/wallet', label: 'Credit Wallet', icon: Wallet },
  { to: '/sessions', label: 'My Sessions', icon: CalendarCheck2 },
  { to: '/mentor-desk', label: 'Mentor Desk', icon: GraduationCap },
];

export default function Sidebar() {
  const { activeMember } = useMember();
  const { pathname } = useLocation();

  const isWallet = pathname.startsWith('/wallet');
  const isMarketplace = pathname.startsWith('/marketplace');
  const isSessions = pathname.startsWith('/sessions');
  const isMentorDesk = pathname.startsWith('/mentor-desk');
  const isDarkSidebar = isWallet || isMarketplace || isSessions;

  const asideClasses = isWallet
    ? 'border-[#251E4A] bg-[#120E2B] text-white'
    : isMarketplace
      ? 'border-white/10 bg-[#120D32]/75 backdrop-blur-md text-white'
      : isSessions
        ? 'border-[#3B1230] bg-[#120510]/90 text-white'
        : isMentorDesk
          ? 'border-cyan-100 bg-white text-slate-900'
          : 'border-slate-200 bg-white text-slate-900';

  const activeNavClasses = isWallet
    ? 'bg-[#5B45FF]/25 text-white'
    : isMarketplace
      ? 'bg-gradient-to-r from-[#7C3AED]/45 to-[#0891B2]/35 text-white border border-white/15'
      : isSessions
        ? 'bg-gradient-to-r from-[#DB2777]/35 to-[#831843]/30 text-white border border-[#EC4899]/40'
        : isMentorDesk
          ? 'bg-zinc-900 text-white'
          : 'bg-indigo-50 text-indigo-700';

  const inactiveNavClasses = isDarkSidebar
    ? 'text-zinc-300/80 hover:bg-white/[0.08] hover:text-white'
    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900';

  return (
    <aside
      className={`hidden xl:flex flex-col w-64 shrink-0 border-r min-h-[calc(100vh-4rem)] p-5 gap-6 transition-colors ${asideClasses}`}
    >
      {activeMember && (
        <div
          className={`pb-5 border-b ${
            isSessions
              ? 'border-[#3B1230]'
              : isDarkSidebar
                ? 'border-white/10'
                : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center gap-3">
            <MemberAvatar
              src={activeMember.avatarUrl}
              name={activeMember.name}
              sizeClass="w-10 h-10"
            />
            <div className="min-w-0">
              <p
                className={`text-sm font-semibold truncate ${
                  isDarkSidebar ? 'text-white' : 'text-slate-900'
                }`}
              >
                {activeMember.name}
              </p>
              <p
                className={`text-xs truncate ${
                  isDarkSidebar ? 'text-zinc-300/75' : 'text-slate-500'
                }`}
              >
                {activeMember.major}
              </p>
            </div>
          </div>
          <div
            className={`mt-4 pt-3 border-t flex items-baseline justify-between ${
              isSessions
                ? 'border-[#3B1230]'
                : isDarkSidebar
                  ? 'border-white/10'
                  : 'border-slate-100'
            }`}
          >
            <span
              className={`text-xs font-medium ${
                isDarkSidebar ? 'text-zinc-300/80' : 'text-slate-500'
              }`}
            >
              Available Credits
            </span>
            <span
              className={`text-lg font-mono font-semibold tabular-nums ${
                isWallet
                  ? 'text-[#FB923C]'
                  : isMarketplace
                    ? 'text-[#67E8F9]'
                    : isSessions
                      ? 'text-[#F472B6]'
                      : 'text-[#0891B2]'
              }`}
            >
              {activeMember.wallet.balance} cr
            </span>
          </div>
        </div>
      )}

      <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
        <p
          className={`px-3 pb-2 text-xs font-semibold ${
            isSessions
              ? 'text-pink-200/60'
              : isDarkSidebar
                ? 'text-indigo-300/60'
                : 'text-slate-400'
          }`}
        >
          Workspace
        </p>
        {WORKSPACE_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? activeNavClasses : inactiveNavClasses
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div
        className={`mt-auto pt-5 border-t ${
          isSessions
            ? 'border-[#3B1230]'
            : isDarkSidebar
              ? 'border-white/10'
              : 'border-slate-200/80'
        }`}
      >
        <div
          className={`flex items-start gap-2.5 text-xs leading-relaxed ${
            isDarkSidebar ? 'text-zinc-300/75' : 'text-slate-500'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
          <p>
            100% refund when cancelled 2+ hours before start. 50% rounded down inside 2 hours.
          </p>
        </div>
      </div>
    </aside>
  );
}
