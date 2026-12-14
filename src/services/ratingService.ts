import { api } from './api.ts';
import type { Rating } from '../types/skillswap.ts';

export async function submitSessionRating(payload: {
  bookingId: string;
  learnerId: string;
  stars: number;
  comment: string;
}): Promise<{ rating: Rating; averageRating: number; ratingCount: number }> {
  const res = await api.post<{
    rating: Rating;
    averageRating: number;
    ratingCount: number;
  }>('/api/ratings', payload);
  return res.data;
}

export async function fetchOfferRatings(offerId: string): Promise<Rating[]> {
  const res = await api.get<{ ratings: Rating[] }>(
    `/api/ratings/offer/${encodeURIComponent(offerId)}`,
  );
  return res.data.ratings;
}
