import { collection, doc, getDocs, limit, query, runTransaction, where } from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { ensureSeeded } from './seedService.ts';
import type { Booking, Rating, SkillOffer } from '../types.ts';

export async function createRating(params: {
  bookingId: string;
  learnerId: string;
  stars: number;
  comment: string;
}): Promise<{ rating: Rating; averageRating: number; ratingCount: number }> {
  await ensureSeeded();
  const { bookingId, learnerId, stars, comment } = params;

  return runTransaction(db, async (transaction) => {
    const bookingRef = doc(db, 'bookings', bookingId);
    const ratingRef = doc(db, 'ratings', bookingId);

    const [bookingSnap, ratingSnap] = await Promise.all([
      transaction.get(bookingRef),
      transaction.get(ratingRef),
    ]);

    if (!bookingSnap.exists()) {
      throw new AppError('Booking not found.', 404);
    }

    const booking = bookingSnap.data() as Booking;

    if (booking.learnerId !== learnerId) {
      throw new AppError('Only the learner for this session can submit a rating.', 403);
    }

    if (booking.status !== 'COMPLETED') {
      throw new AppError('Only completed sessions can be rated.', 400);
    }

    if (booking.rated || ratingSnap.exists()) {
      throw new AppError('A rating has already been submitted for this session.', 409);
    }

    const offerRef = doc(db, 'offers', booking.offerId);
    const offerSnap = await transaction.get(offerRef);
    if (!offerSnap.exists()) {
      throw new AppError('Associated skill offer not found.', 404);
    }

    const offer = offerSnap.data() as SkillOffer;
    const newRatingCount = offer.ratingCount + 1;
    const newAverage = Number(
      (((offer.averageRating * offer.ratingCount) + stars) / newRatingCount).toFixed(2),
    );

    const nowIso = new Date().toISOString();
    const rating: Rating = {
      id: bookingId,
      bookingId,
      offerId: booking.offerId,
      mentorId: booking.mentorId,
      learnerId: booking.learnerId,
      learnerName: booking.learnerName,
      stars,
      comment,
      createdAt: nowIso,
    };

    transaction.set(ratingRef, rating);
    transaction.update(bookingRef, {
      rated: true,
      updatedAt: nowIso,
    });
    transaction.update(offerRef, {
      averageRating: newAverage,
      ratingCount: newRatingCount,
    });

    return {
      rating,
      averageRating: newAverage,
      ratingCount: newRatingCount,
    };
  });
}

export async function listOfferRatings(offerId: string): Promise<Rating[]> {
  await ensureSeeded();

  const ratingsSnap = await getDocs(
    query(collection(db, 'ratings'), where('offerId', '==', offerId), limit(100)),
  );
  return ratingsSnap.docs
    .map((d) => d.data() as Rating)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
