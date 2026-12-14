import { AlertCircle, RefreshCw, Wallet as WalletIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner.tsx';
import Sidebar from '../components/Sidebar.tsx';
import TransactionHistory from '../components/TransactionHistory.tsx';
import WalletCard from '../components/WalletCard.tsx';
import { useMember } from '../context/MemberContext.tsx';
import { extractApiErrorMessage } from '../services/api.ts';
import { fetchWalletSummary } from '../services/walletService.ts';
import type { WalletSummaryResponse } from '../types/skillswap.ts';

export default function Wallet() {
  const { activeMember } = useMember();
  const [summary, setSummary] = useState<WalletSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWallet = useCallback(async () => {
    if (!activeMember) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchWalletSummary(activeMember.id);
      setSummary(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load wallet details.'));
    } finally {
      setLoading(false);
    }
  }, [activeMember]);

  useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0B081D] text-white">
      <div className="max-w-7xl mx-auto flex min-h-[calc(100vh-4rem)]">
        <Sidebar />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#251E4A]">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A79BFF]">
                <WalletIcon className="w-4 h-4" />
                Module B · Time-Credit Accounting
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                Credit Wallet
              </h1>
              <p className="mt-1 text-sm text-indigo-200/75">
                Track your starting credits, session deductions, refunds, and mentoring earnings.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadWallet()}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#161135] border border-[#2E265B] rounded-lg text-xs font-semibold text-indigo-100 hover:bg-[#1E1747] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Ledger
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-6">
            {loading ? (
              <LoadingSpinner dark label="Loading credit wallet..." />
            ) : error ? (
              <div
                role="alert"
                className="bg-[#130F2D] border border-rose-500/40 rounded-2xl p-6 flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">Could not load wallet</p>
                    <p className="text-sm text-indigo-200/75 mt-0.5">{error}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadWallet()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#5B45FF] rounded-lg hover:bg-[#6D59FF] shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : summary && activeMember ? (
              <>
                <WalletCard
                  wallet={summary.wallet}
                  initialCredits={summary.initialCredits}
                  ledgerComputedBalance={summary.ledgerComputedBalance}
                  memberName={activeMember.name}
                  memberMajor={`${activeMember.major} · ${activeMember.year}`}
                  memberAvatarUrl={activeMember.avatarUrl}
                />
                <TransactionHistory transactions={summary.transactions} />
              </>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
