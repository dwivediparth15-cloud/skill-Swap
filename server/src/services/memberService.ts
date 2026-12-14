import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { ensureSeeded } from './seedService.ts';
import type { Member, Wallet } from '../types.ts';

export interface MemberWithWallet extends Member {
  wallet: Wallet;
}

export async function listMembers(): Promise<MemberWithWallet[]> {
  await ensureSeeded();

  const [membersSnap, walletsSnap] = await Promise.all([
    getDocs(query(collection(db, 'members'), limit(50))),
    getDocs(query(collection(db, 'wallets'), limit(50))),
  ]);

  const walletMap = new Map<string, Wallet>();
  for (const wDoc of walletsSnap.docs) {
    const w = wDoc.data() as Wallet;
    walletMap.set(w.memberId, w);
  }

  const members = membersSnap.docs.map((mDoc) => {
    const m = mDoc.data() as Member;
    const wallet = walletMap.get(m.id) ?? {
      memberId: m.id,
      balance: m.initialCredits,
      totalEarned: 0,
      totalSpent: 0,
      updatedAt: m.createdAt,
    };
    return { ...m, wallet };
  });

  members.sort((a, b) => a.name.localeCompare(b.name));
  return members;
}

export async function getMemberById(memberId: string): Promise<MemberWithWallet> {
  await ensureSeeded();

  const [memberSnap, walletSnap] = await Promise.all([
    getDoc(doc(db, 'members', memberId)),
    getDoc(doc(db, 'wallets', memberId)),
  ]);

  if (!memberSnap.exists()) {
    throw new AppError('Member not found.', 404);
  }

  const member = memberSnap.data() as Member;
  const wallet = walletSnap.exists()
    ? (walletSnap.data() as Wallet)
    : {
        memberId: member.id,
        balance: member.initialCredits,
        totalEarned: 0,
        totalSpent: 0,
        updatedAt: member.createdAt,
      };

  return { ...member, wallet };
}
