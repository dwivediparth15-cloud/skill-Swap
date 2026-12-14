import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Coins } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Wallet } from '../types/skillswap.ts';
import MemberAvatar from './MemberAvatar.tsx';

interface WalletCardProps {
  wallet: Wallet;
  initialCredits: number;
  ledgerComputedBalance: number;
  memberName: string;
  memberMajor?: string;
  memberAvatarUrl?: string;
}

export default function WalletCard({
  wallet,
  initialCredits,
  ledgerComputedBalance,
  memberName,
  memberMajor = 'Student Member',
  memberAvatarUrl = 'monogram:indigo',
}: WalletCardProps) {
  const isConsistent = wallet.balance === ledgerComputedBalance;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left vibrant burnt-orange showcase card matching Reference 4's warm orange focal block */}
      <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] p-6 sm:p-7 text-white flex flex-col justify-between min-h-[240px]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wide text-orange-100">
            Time-Credit Balance
          </span>
          <Coins className="w-5 h-5 text-orange-100" />
        </div>

        <div className="my-6">
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-5xl sm:text-6xl font-bold tabular-nums tracking-tight">
              {wallet.balance}
            </span>
            <span className="text-base font-semibold text-orange-100">credits</span>
          </div>
          <p className="mt-2 text-xs text-orange-100/90">
            Ready to book 1-on-1 peer sessions across the marketplace.
          </p>
        </div>

        <div className="pt-4 border-t border-white/20 flex items-center gap-2 text-xs font-medium text-white">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-orange-100" />
          <span>
            {isConsistent
              ? `Ledger verified (${initialCredits} + tx = ${ledgerComputedBalance} cr)`
              : `Ledger check: ${ledgerComputedBalance} cr`}
          </span>
        </div>
      </div>

      {/* Right Verko midnight panel: Owner header + electric violet CTA + 3 dark attribute cards */}
      <div className="lg:col-span-7 bg-[#130F2D] border border-[#262050] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#262050]">
          <div className="flex items-center gap-3.5">
            <MemberAvatar src={memberAvatarUrl} name={memberName} sizeClass="w-11 h-11" />
            <div>
              <p className="text-xs text-indigo-300/75">Wallet Owner</p>
              <h2 className="text-lg font-display font-bold text-white">{memberName}</h2>
              <p className="text-xs text-indigo-300/80">{memberMajor}</p>
            </div>
          </div>

          <Link
            to="/marketplace"
            className="px-5 py-2.5 rounded-xl bg-[#5B45FF] hover:bg-[#6D59FF] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Spend Credits
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#1B1540] border border-[#2D2561] rounded-xl p-4">
            <p className="text-xs font-medium text-indigo-300/75">Starting Balance</p>
            <p className="mt-2 text-2xl font-mono font-bold tabular-nums text-white">
              {initialCredits} cr
            </p>
            <p className="mt-1 text-xs text-indigo-300/60">Initial grant</p>
          </div>

          <div className="bg-[#1B1540] border border-[#2D2561] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-indigo-300/75">Total Earned</p>
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-mono font-bold tabular-nums text-emerald-400">
              +{wallet.totalEarned} cr
            </p>
            <p className="mt-1 text-xs text-indigo-300/60">From mentoring</p>
          </div>

          <div className="bg-[#1B1540] border border-[#2D2561] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-indigo-300/75">Net Spent</p>
              <ArrowUpRight className="w-4 h-4 text-[#FB923C]" />
            </div>
            <p className="mt-2 text-2xl font-mono font-bold tabular-nums text-[#FB923C]">
              {wallet.totalSpent} cr
            </p>
            <p className="mt-1 text-xs text-indigo-300/60">After refunds</p>
          </div>
        </div>
      </div>
    </section>
  );
}
