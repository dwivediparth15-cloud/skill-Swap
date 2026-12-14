import { api } from './api.ts';
import type { Booking, Wallet } from '../types/skillswap.ts';

export async function fetchMemberBookings(memberId: string): Promise<{
  learnerBookings: Booking[];
  mentorBookings: Booking[];
}> {
  const res = await api.get<{
    learnerBookings: Booking[];
    mentorBookings: Booking[];
  }>(`/api/bookings/member/${encodeURIComponent(memberId)}`);
  return res.data;
}

export async function createSessionBooking(payload: {
  offerId: string;
  slotId: string;
  learnerId: string;
}): Promise<{ booking: Booking; wallet: Wallet }> {
  const res = await api.post<{ booking: Booking; wallet: Wallet }>('/api/bookings', payload);
  return res.data;
}

export async function cancelSessionBooking(
  bookingId: string,
  memberId: string,
): Promise<{ booking: Booking; refundAmount: number; fullRefund: boolean }> {
  const res = await api.patch<{ booking: Booking; refundAmount: number; fullRefund: boolean }>(
    `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { memberId },
  );
  return res.data;
}

export async function completeSessionBooking(
  bookingId: string,
  mentorId: string,
): Promise<{ booking: Booking; creditedAmount: number }> {
  const res = await api.patch<{ booking: Booking; creditedAmount: number }>(
    `/api/bookings/${encodeURIComponent(bookingId)}/complete`,
    { mentorId },
  );
  return res.data;
}
