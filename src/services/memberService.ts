import { api } from './api.ts';
import type { Member } from '../types/skillswap.ts';

export async function fetchMembers(): Promise<Member[]> {
  const res = await api.get<{ members: Member[] }>('/api/members');
  return res.data.members;
}

export async function fetchMemberById(memberId: string): Promise<Member> {
  const res = await api.get<{ member: Member }>(`/api/members/${encodeURIComponent(memberId)}`);
  return res.data.member;
}
