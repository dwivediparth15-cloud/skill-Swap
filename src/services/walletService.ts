import { api } from './api.ts';
import type { WalletSummaryResponse, WalletTransaction } from '../types/skillswap.ts';

export async function fetchWalletSummary(memberId: string): Promise<WalletSummaryResponse> {
  const res = await api.get<WalletSummaryResponse>(
    `/api/wallet/${encodeURIComponent(memberId)}`,
  );
  return res.data;
}

export async function fetchWalletTransactions(memberId: string): Promise<WalletTransaction[]> {
  const res = await api.get<{ transactions: WalletTransaction[] }>(
    `/api/wallet/${encodeURIComponent(memberId)}/transactions`,
  );
  return res.data.transactions;
}
