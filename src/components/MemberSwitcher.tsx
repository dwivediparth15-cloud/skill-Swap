import { ChevronDown, Check, Coins } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMember } from '../context/MemberContext.tsx';
import MemberAvatar from './MemberAvatar.tsx';

interface MemberSwitcherProps {
  dark?: boolean;
}

export default function MemberSwitcher({ dark = false }: MemberSwitcherProps) {
  const { members, activeMember, loadingMembers, switchMember } = useMember();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loadingMembers || !activeMember) {
    return (
      <div
        className={`h-10 w-44 rounded-lg border animate-pulse ${
          dark ? 'bg-[#161135] border-[#2D245C]' : 'bg-slate-100 border-slate-200'
        }`}
      />
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Switch demo member"
        className={`flex items-center gap-2.5 px-3 py-1.5 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          dark
            ? 'bg-[#161135] border-[#2E265B] hover:border-[#5B45FF] hover:bg-[#1E1747] focus-visible:outline-[#7C66FF]'
            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-indigo-600'
        }`}
      >
        <MemberAvatar src={activeMember.avatarUrl} name={activeMember.name} sizeClass="w-7 h-7" />
        <div className="hidden sm:flex flex-col items-start text-left min-w-0">
          <span
            className={`text-xs font-semibold truncate max-w-[120px] whitespace-nowrap ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {activeMember.name}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums whitespace-nowrap ${
              dark ? 'text-[#A79BFF]' : 'text-slate-600'
            }`}
          >
            <Coins className="w-3 h-3 shrink-0" />
            {activeMember.wallet.balance} cr
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 shrink-0 ${dark ? 'text-indigo-300' : 'text-slate-500'}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Select demo member"
          className={`absolute right-0 mt-2 w-72 border rounded-xl shadow-lg py-2 z-50 ${
            dark
              ? 'bg-[#14102E] border-[#2E265B] text-white'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className={`px-3.5 py-2 border-b ${dark ? 'border-[#262050]' : 'border-slate-100'}`}>
            <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
              Switch Demo Member
            </p>
            <p className={`text-xs ${dark ? 'text-indigo-300/80' : 'text-slate-500'}`}>
              Shared database state across all profiles
            </p>
          </div>
          <div className="max-h-80 overflow-y-auto py-1">
            {members.map((member) => {
              const isSelected = member.id === activeMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    switchMember(member.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                    dark
                      ? isSelected
                        ? 'bg-[#5B45FF]/20'
                        : 'hover:bg-[#1E1845]'
                      : isSelected
                        ? 'bg-slate-100'
                        : 'hover:bg-slate-50'
                  }`}
                >
                  <MemberAvatar src={member.avatarUrl} name={member.name} sizeClass="w-8 h-8" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium truncate ${
                          dark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {member.name}
                      </span>
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold shrink-0 ${
                          dark ? 'text-[#FB923C]' : 'text-slate-700'
                        }`}
                      >
                        {member.wallet.balance} cr
                      </span>
                    </div>
                    <p className={`text-xs truncate ${dark ? 'text-indigo-300/75' : 'text-slate-500'}`}>
                      {member.major} · {member.year}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className={`w-4 h-4 shrink-0 ${dark ? 'text-[#7C66FF]' : 'text-slate-900'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
