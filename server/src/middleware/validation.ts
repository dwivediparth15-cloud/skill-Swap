import { AppError } from './errorHandler.ts';
import { DIFFICULTY_LEVELS, SKILL_CATEGORIES } from '../types.ts';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function assertValidId(value: unknown, label: string): string {
  if (typeof value !== 'string' || !SAFE_ID_REGEX.test(value.trim())) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return value.trim();
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: (typeof SKILL_CATEGORIES)[number];
  difficulty: (typeof DIFFICULTY_LEVELS)[number];
  durationMinutes: 30 | 60;
  creditCost: number;
  slotStartTimes: string[];
}

export function validateCreateOfferPayload(body: unknown): CreateOfferInput {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be a JSON object.', 400);
  }
  const raw = body as Record<string, unknown>;

  const mentorId = assertValidId(raw.mentorId, 'mentorId');

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (title.length < 3 || title.length > 120) {
    throw new AppError('Skill title must be between 3 and 120 characters.', 400);
  }

  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  if (description.length < 5 || description.length > 800) {
    throw new AppError('Description must be between 5 and 800 characters.', 400);
  }

  const category = raw.category as (typeof SKILL_CATEGORIES)[number];
  if (!SKILL_CATEGORIES.includes(category)) {
    throw new AppError('Please select a valid skill category.', 400);
  }

  const difficulty = raw.difficulty as (typeof DIFFICULTY_LEVELS)[number];
  if (!DIFFICULTY_LEVELS.includes(difficulty)) {
    throw new AppError('Difficulty level must be Beginner, Intermediate, or Advanced.', 400);
  }

  const durationMinutes = Number(raw.durationMinutes);
  if (durationMinutes !== 30 && durationMinutes !== 60) {
    throw new AppError('Session duration must be either 30 or 60 minutes.', 400);
  }

  const creditCost = Number(raw.creditCost);
  if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
    throw new AppError('Credit cost must be a whole number between 1 and 5.', 400);
  }

  if (!Array.isArray(raw.slotStartTimes) || raw.slotStartTimes.length === 0) {
    throw new AppError('At least one valid future time slot is required.', 400);
  }

  const nowMs = Date.now();
  const normalizedTimes: string[] = [];
  const seen = new Set<number>();

  for (const item of raw.slotStartTimes) {
    if (typeof item !== 'string' || !item.trim()) {
      throw new AppError('Each time slot must be a valid date and time.', 400);
    }
    const parsed = new Date(item);
    const ms = parsed.getTime();
    if (!Number.isFinite(ms)) {
      throw new AppError(`Invalid time slot date: "${item}".`, 400);
    }
    if (ms <= nowMs) {
      throw new AppError('All offered time slots must be in the future.', 400);
    }
    if (!seen.has(ms)) {
      seen.add(ms);
      normalizedTimes.push(parsed.toISOString());
    }
  }

  if (normalizedTimes.length === 0) {
    throw new AppError('At least one valid future time slot is required.', 400);
  }

  return {
    mentorId,
    title,
    description,
    category,
    difficulty,
    durationMinutes: durationMinutes as 30 | 60,
    creditCost,
    slotStartTimes: normalizedTimes.sort(),
  };
}

export function validateCreateBookingPayload(body: unknown): {
  offerId: string;
  slotId: string;
  learnerId: string;
} {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be a JSON object.', 400);
  }
  const raw = body as Record<string, unknown>;
  return {
    offerId: assertValidId(raw.offerId, 'offerId'),
    slotId: assertValidId(raw.slotId, 'slotId'),
    learnerId: assertValidId(raw.learnerId, 'learnerId'),
  };
}

export function validateCreateRatingPayload(body: unknown): {
  bookingId: string;
  learnerId: string;
  stars: number;
  comment: string;
} {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be a JSON object.', 400);
  }
  const raw = body as Record<string, unknown>;
  const bookingId = assertValidId(raw.bookingId, 'bookingId');
  const learnerId = assertValidId(raw.learnerId, 'learnerId');
  const stars = Number(raw.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new AppError('Rating must be a whole number between 1 and 5 stars.', 400);
  }
  const comment = typeof raw.comment === 'string' ? raw.comment.trim().slice(0, 400) : '';

  return { bookingId, learnerId, stars, comment };
}
