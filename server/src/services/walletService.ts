import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { ensureSeeded } from './seedService.ts';
import type { Member, Wallet, WalletTransaction } from '../types.ts';

export async function getWalletSummary(memberId: string): Promise<{
  wallet: Wallet;
  initialCredits: number;
  ledgerComputedBalance: number;
  transactions: WalletTransaction[];
}> {
  await ensureSeeded();

  const [memberSnap, walletSnap, txSnap] = await Promise.all([
    getDoc(doc(db, 'members', memberId)),
    getDoc(doc(db, 'wallets', memberId)),
    getDocs(query(collection(db, 'transactions'), where('memberId', '==', memberId), limit(300))),
  ]);

  if (!memberSnap.exists()) {
    throw new AppError('Member not found.', 404);
  }

  const member = memberSnap.data() as Member;
  const transactions = txSnap.docs
    .map((d) => d.data() as WalletTransaction)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const ledgerSum = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const ledgerComputedBalance = member.initialCredits + ledgerSum;

  const wallet: Wallet = walletSnap.exists()
    ? (walletSnap.data() as Wallet)
    : {
        memberId,
        balance: ledgerComputedBalance,
        totalEarned: 0,
        totalSpent: 0,
        updatedAt: member.createdAt,
      };

  return {
    wallet,
    initialCredits: member.initialCredits,
    ledgerComputedBalance,
    transactions,
  };
}

export async function getWalletTransactions(memberId: string): Promise<WalletTransaction[]> {
  const { transactions } = await getWalletSummary(memberId);
  return transactions;
}
