import { ArrowDownLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import type { WalletTransaction } from '../types/skillswap.ts';
import { formatDateTime } from '../utils/formatters.ts';

interface TransactionHistoryProps {
  transactions: WalletTransaction[];
}

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <section className="bg-[#130F2D] border border-[#262050] rounded-2xl p-8 text-center">
        <h2 className="text-base font-semibold text-white">No Credit History Yet</h2>
        <p className="mt-1.5 text-sm text-indigo-200/75 max-w-md mx-auto">
          Your credit ledger starts with 10 credits. Book a skill session or complete a mentoring session to record your first entry.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-[#130F2D] border border-[#262050] rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-[#262050] flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">History of Credits</h2>
          <p className="text-xs text-indigo-300/75 mt-0.5">
            Every booking deduction, cancellation refund, and mentor earning is recorded atomically.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-indigo-300/80 whitespace-nowrap">
          {transactions.length} {transactions.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#262050] bg-[#181338] text-xs font-semibold text-indigo-300/80">
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-4">Booking ID</th>
              <th className="py-3.5 px-4">Transaction ID</th>
              <th className="py-3.5 px-4">Date &amp; Time</th>
              <th className="py-3.5 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241D48] text-sm">
            {transactions.map((tx) => {
              const isEarning = tx.type === 'EARNING';
              const isRefund = tx.type === 'REFUND';
              const Icon = isEarning ? ArrowDownLeft : isRefund ? RotateCcw : ArrowUpRight;
              const typeColor = isEarning
                ? 'text-emerald-400'
                : isRefund
                  ? 'text-[#A79BFF]'
                  : 'text-[#FB923C]';

              return (
                <tr key={tx.id} className="hover:bg-[#1B1540]/75 transition-colors">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${typeColor}`}>
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-indigo-100 max-w-xs">
                    <span className="line-clamp-2">{tx.description}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-indigo-200/80 whitespace-nowrap">
                    {tx.bookingId}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-indigo-300/60 whitespace-nowrap">
                    {tx.id}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-indigo-200/75 tabular-nums whitespace-nowrap">
                    {formatDateTime(tx.createdAt)}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                      tx.amount > 0 ? 'text-emerald-400' : 'text-[#FB923C]'
                    }`}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
