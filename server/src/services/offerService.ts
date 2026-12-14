import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  writeBatch,
} from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import type { CreateOfferInput } from '../middleware/validation.ts';
import { generateSafeId } from '../utils/bookingId.ts';
import { addMinutes } from '../utils/dateUtils.ts';
import { ensureSeeded } from './seedService.ts';
import type { EnrichedSkillOffer, Member, Rating, SkillOffer, TimeSlot } from '../types.ts';

export interface OfferFilters {
  search?: string;
  category?: string;
  difficulty?: string;
  sort?: string;
}

export async function listOffers(filters: OfferFilters = {}): Promise<EnrichedSkillOffer[]> {
  await ensureSeeded();

  const [offersSnap, slotsSnap] = await Promise.all([
    getDocs(query(collection(db, 'offers'), limit(200))),
    getDocs(query(collection(db, 'slots'), limit(500))),
  ]);

  const slotsByOffer = new Map<string, TimeSlot[]>();
  for (const sDoc of slotsSnap.docs) {
    const slot = sDoc.data() as TimeSlot;
    const arr = slotsByOffer.get(slot.offerId) ?? [];
    arr.push(slot);
    slotsByOffer.set(slot.offerId, arr);
  }

  const nowMs = Date.now();
  let enriched: EnrichedSkillOffer[] = offersSnap.docs.map((oDoc) => {
    const offer = oDoc.data() as SkillOffer;
    const rawSlots = (slotsByOffer.get(offer.id) ?? []).sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
    const openSlots = rawSlots.filter(
      (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs,
    );
    return {
      ...offer,
      openSlotCount: openSlots.length,
      totalSlotCount: rawSlots.length,
      slots: rawSlots,
    };
  });

  const search = filters.search?.trim().toLowerCase();
  if (search) {
    enriched = enriched.filter(
      (o) =>
        o.title.toLowerCase().includes(search) ||
        o.mentorName.toLowerCase().includes(search) ||
        o.category.toLowerCase().includes(search),
    );
  }

  if (filters.category && filters.category !== 'All') {
    enriched = enriched.filter((o) => o.category === filters.category);
  }

  if (filters.difficulty && filters.difficulty !== 'All') {
    enriched = enriched.filter((o) => o.difficulty === filters.difficulty);
  }

  switch (filters.sort) {
    case 'cost_asc':
      enriched.sort((a, b) => a.creditCost - b.creditCost || b.averageRating - a.averageRating);
      break;
    case 'cost_desc':
      enriched.sort((a, b) => b.creditCost - a.creditCost || b.averageRating - a.averageRating);
      break;
    case 'rating_desc':
      enriched.sort((a, b) => b.averageRating - a.averageRating || b.ratingCount - a.ratingCount);
      break;
    case 'rating_asc':
      enriched.sort((a, b) => a.averageRating - b.averageRating);
      break;
    default:
      enriched.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.title.localeCompare(b.title));
      break;
  }

  return enriched;
}

export async function getOfferById(offerId: string): Promise<{
  offer: EnrichedSkillOffer;
  ratings: Rating[];
}> {
  await ensureSeeded();

  const offerSnap = await getDoc(doc(db, 'offers', offerId));
  if (!offerSnap.exists()) {
    throw new AppError('Skill offer not found.', 404);
  }

  const [slotsSnap, ratingsSnap] = await Promise.all([
    getDocs(query(collection(db, 'slots'), where('offerId', '==', offerId), limit(100))),
    getDocs(query(collection(db, 'ratings'), where('offerId', '==', offerId), limit(100))),
  ]);

  const nowMs = Date.now();
  const slots = slotsSnap.docs
    .map((d) => d.data() as TimeSlot)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const openSlotCount = slots.filter(
    (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs,
  ).length;

  const ratings = ratingsSnap.docs
    .map((d) => d.data() as Rating)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const offerData = offerSnap.data() as SkillOffer;
  return {
    offer: {
      ...offerData,
      openSlotCount,
      totalSlotCount: slots.length,
      slots,
    },
    ratings,
  };
}

export async function createOffer(input: CreateOfferInput): Promise<EnrichedSkillOffer> {
  await ensureSeeded();

  const mentorSnap = await getDoc(doc(db, 'members', input.mentorId));
  if (!mentorSnap.exists()) {
    throw new AppError('Selected mentor does not exist.', 404);
  }
  const mentor = mentorSnap.data() as Member;

  const offerId = generateSafeId('off');
  const nowIso = new Date().toISOString();

  const newOffer: SkillOffer = {
    id: offerId,
    title: input.title,
    description: input.description,
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorAvatarUrl: mentor.avatarUrl,
    category: input.category,
    difficulty: input.difficulty,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    averageRating: 0,
    ratingCount: 0,
    createdAt: nowIso,
  };

  const slots: TimeSlot[] = input.slotStartTimes.map((startIso, index) => {
    const start = new Date(startIso);
    const end = addMinutes(start, input.durationMinutes);
    return {
      id: `${offerId}_slot_${index + 1}`,
      offerId,
      mentorId: mentor.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      bookingId: '',
    };
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'offers', offerId), newOffer);
  for (const slot of slots) {
    batch.set(doc(db, 'slots', slot.id), slot);
  }
  await batch.commit();

  return {
    ...newOffer,
    openSlotCount: slots.length,
    totalSlotCount: slots.length,
    slots,
  };
}
