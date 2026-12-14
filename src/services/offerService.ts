import { api } from './api.ts';
import type { DifficultyLevel, Rating, SkillCategory, SkillOffer } from '../types/skillswap.ts';

export interface OfferQueryParams {
  search?: string;
  category?: string;
  difficulty?: string;
  sort?: string;
}

export interface CreateOfferPayload {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  slotStartTimes: string[];
}

export async function fetchOffers(params: OfferQueryParams = {}): Promise<SkillOffer[]> {
  const res = await api.get<{ offers: SkillOffer[] }>('/api/offers', { params });
  return res.data.offers;
}

export async function fetchOfferDetails(offerId: string): Promise<{
  offer: SkillOffer;
  ratings: Rating[];
}> {
  const res = await api.get<{ offer: SkillOffer; ratings: Rating[] }>(
    `/api/offers/${encodeURIComponent(offerId)}`,
  );
  return res.data;
}

export async function createSkillOffer(payload: CreateOfferPayload): Promise<SkillOffer> {
  const res = await api.post<{ offer: SkillOffer }>('/api/offers', payload);
  return res.data.offer;
}
