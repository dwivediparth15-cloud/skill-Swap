import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  where,
} from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { generateBookingId } from '../utils/bookingId.ts';
import { calculateCancellationRefund, isFutureIso, rangesOverlap } from '../utils/dateUtils.ts';
import { ensureSeeded } from './seedService.ts';
import type {
  Booking,
  Member,
  SkillOffer,
  TimeSlot,
  Wallet,
  WalletTransaction,
} from '../types.ts';

const activeLocks = new Map<string, Promise<void>>();

async function withMutex<T>(keys: string[], fn: () => Promise<T>): Promise<T> {
  const sortedKeys = [...new Set(keys)].sort();
  const prevPromises = sortedKeys.map((k) => activeLocks.get(k) ?? Promise.resolve());

  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });

  for (const k of sortedKeys) {
    activeLocks.set(k, current);
  }

  try {
    await Promise.all(prevPromises);
    return await fn();
  } finally {
    release();
    for (const k of sortedKeys) {
      if (activeLocks.get(k) === current) {
        activeLocks.delete(k);
      }
    }
  }
}

export async function listMemberBookings(memberId: string): Promise<{
  learnerBookings: Booking[];
  mentorBookings: Booking[];
}> {
  await ensureSeeded();

  const [learnerSnap, mentorSnap] = await Promise.all([
    getDocs(query(collection(db, 'bookings'), where('learnerId', '==', memberId), limit(200))),
    getDocs(query(collection(db, 'bookings'), where('mentorId', '==', memberId), limit(200))),
  ]);

  const learnerBookings = learnerSnap.docs
    .map((d) => d.data() as Booking)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const mentorBookings = mentorSnap.docs
    .map((d) => d.data() as Booking)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return { learnerBookings, mentorBookings };
}

export async function createBooking(params: {
  offerId: string;
  slotId: string;
  learnerId: string;
}): Promise<{ booking: Booking; wallet: Wallet }> {
  await ensureSeeded();
  const { offerId, slotId, learnerId } = params;

  return withMutex([`learner:${learnerId}`, `slot:${slotId}`], async () => {
    const activeLearnerBookingsSnap = await getDocs(
      query(collection(db, 'bookings'), where('learnerId', '==', learnerId), limit(200)),
    );
    const activeBookings = activeLearnerBookingsSnap.docs
      .map((d) => d.data() as Booking)
      .filter((b) => b.status === 'BOOKED');

    if (activeBookings.length >= 3) {
      throw new AppError(
        'Active booking limit reached: you can have at most 3 active (BOOKED) sessions at one time.',
        400,
      );
    }

    const bookingId = generateBookingId();

    const result = await runTransaction(db, async (transaction) => {
      const offerRef = doc(db, 'offers', offerId);
      const slotRef = doc(db, 'slots', slotId);
      const learnerRef = doc(db, 'members', learnerId);
      const walletRef = doc(db, 'wallets', learnerId);

      const [offerSnap, slotSnap, learnerSnap, walletSnap] = await Promise.all([
        transaction.get(offerRef),
        transaction.get(slotRef),
        transaction.get(learnerRef),
        transaction.get(walletRef),
      ]);

      if (!offerSnap.exists()) {
        throw new AppError('Skill offer not found.', 404);
      }
      if (!slotSnap.exists()) {
        throw new AppError('Selected time slot not found.', 404);
      }
      if (!learnerSnap.exists() || !walletSnap.exists()) {
        throw new AppError('Learner member account not found.', 404);
      }

      const offer = offerSnap.data() as SkillOffer;
      const slot = slotSnap.data() as TimeSlot;
      const learner = learnerSnap.data() as Member;
      const wallet = walletSnap.data() as Wallet;

      if (slot.offerId !== offer.id) {
        throw new AppError('The selected time slot does not belong to this skill offer.', 400);
      }

      if (offer.mentorId === learnerId) {
        throw new AppError('You cannot book your own skill offer.', 400);
      }

      if (slot.isBooked || slot.bookingId !== '') {
        throw new AppError('This time slot is already occupied.', 409);
      }

      if (!isFutureIso(slot.startTime)) {
        throw new AppError('Cannot book a time slot in the past.', 400);
      }

      if (wallet.balance < offer.creditCost) {
        throw new AppError(
          `Insufficient credits. "${offer.title}" costs ${offer.creditCost} credits, but your wallet balance is ${wallet.balance}.`,
          400,
        );
      }

      const overlapping = activeBookings.find((b) =>
        rangesOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime),
      );
      if (overlapping) {
        throw new AppError(
          `Schedule conflict: this time slot overlaps with your booked session "${overlapping.skillTitle}".`,
          409,
        );
      }

      const nowIso = new Date().toISOString();
      const booking: Booking = {
        id: bookingId,
        offerId: offer.id,
        slotId: slot.id,
        skillTitle: offer.title,
        category: offer.category,
        durationMinutes: offer.durationMinutes,
        mentorId: offer.mentorId,
        mentorName: offer.mentorName,
        learnerId: learner.id,
        learnerName: learner.name,
        startTime: slot.startTime,
        endTime: slot.endTime,
        creditCost: offer.creditCost,
        status: 'BOOKED',
        refundedAmount: 0,
        earnedCredited: false,
        rated: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const updatedWallet: Wallet = {
        memberId: learner.id,
        balance: wallet.balance - offer.creditCost,
        totalEarned: wallet.totalEarned,
        totalSpent: wallet.totalSpent + offer.creditCost,
        updatedAt: nowIso,
      };

      const txId = `TXN_BOOK_${bookingId}`;
      const ledgerEntry: WalletTransaction = {
        id: txId,
        memberId: learner.id,
        type: 'BOOKING',
        amount: -offer.creditCost,
        bookingId,
        description: `Booked "${offer.title}" with ${offer.mentorName}`,
        createdAt: nowIso,
      };

      transaction.set(doc(db, 'bookings', bookingId), booking);
      transaction.update(slotRef, {
        isBooked: true,
        bookingId,
      });
      transaction.update(walletRef, {
        balance: updatedWallet.balance,
        totalEarned: updatedWallet.totalEarned,
        totalSpent: updatedWallet.totalSpent,
        updatedAt: updatedWallet.updatedAt,
      });
      transaction.set(doc(db, 'transactions', txId), ledgerEntry);

      return { booking, wallet: updatedWallet };
    });

    return result;
  });
}

export async function cancelBooking(
  bookingId: string,
  memberId?: string,
): Promise<{ booking: Booking; refundAmount: number; fullRefund: boolean }> {
  await ensureSeeded();

  return withMutex([`booking:${bookingId}`], async () => {
    return runTransaction(db, async (transaction) => {
      const bookingRef = doc(db, 'bookings', bookingId);
      const refundTxId = `TXN_REFUND_${bookingId}`;
      const refundTxRef = doc(db, 'transactions', refundTxId);

      const [bookingSnap, refundTxSnap] = await Promise.all([
        transaction.get(bookingRef),
        transaction.get(refundTxRef),
      ]);

      if (!bookingSnap.exists()) {
        throw new AppError('Booking not found.', 404);
      }

      const booking = bookingSnap.data() as Booking;

      if (memberId && booking.learnerId !== memberId) {
        throw new AppError('Only the learner who booked this session can cancel it.', 403);
      }

      if (booking.status === 'COMPLETED') {
        throw new AppError('Completed sessions cannot be cancelled.', 400);
      }

      if (booking.status === 'CANCELLED' || refundTxSnap.exists()) {
        throw new AppError('This session has already been cancelled.', 409);
      }

      const slotRef = doc(db, 'slots', booking.slotId);
      const walletRef = doc(db, 'wallets', booking.learnerId);

      const [slotSnap, walletSnap] = await Promise.all([
        transaction.get(slotRef),
        transaction.get(walletRef),
      ]);

      if (!walletSnap.exists()) {
        throw new AppError('Learner wallet not found.', 404);
      }

      const wallet = walletSnap.data() as Wallet;
      const { refundAmount, fullRefund } = calculateCancellationRefund(
        booking.creditCost,
        booking.startTime,
      );

      const nowIso = new Date().toISOString();
      const updatedBooking: Booking = {
        ...booking,
        status: 'CANCELLED',
        refundedAmount: refundAmount,
        updatedAt: nowIso,
      };

      transaction.update(bookingRef, {
        status: 'CANCELLED',
        refundedAmount: refundAmount,
        updatedAt: nowIso,
      });

      if (slotSnap.exists()) {
        transaction.update(slotRef, {
          isBooked: false,
          bookingId: '',
        });
      }

      if (refundAmount > 0) {
        transaction.update(walletRef, {
          balance: wallet.balance + refundAmount,
          totalEarned: wallet.totalEarned,
          totalSpent: Math.max(0, wallet.totalSpent - refundAmount),
          updatedAt: nowIso,
        });

        const refundTx: WalletTransaction = {
          id: refundTxId,
          memberId: booking.learnerId,
          type: 'REFUND',
          amount: refundAmount,
          bookingId,
          description: fullRefund
            ? `100% refund (>=2h notice) for "${booking.skillTitle}"`
            : `50% refund (<2h notice) for "${booking.skillTitle}"`,
          createdAt: nowIso,
        };
        transaction.set(refundTxRef, refundTx);
      }

      return { booking: updatedBooking, refundAmount, fullRefund };
    });
  });
}

export async function completeBooking(
  bookingId: string,
  mentorId?: string,
): Promise<{ booking: Booking; creditedAmount: number }> {
  await ensureSeeded();

  return withMutex([`booking:${bookingId}`], async () => {
    return runTransaction(db, async (transaction) => {
      const bookingRef = doc(db, 'bookings', bookingId);
      const earnTxId = `TXN_EARN_${bookingId}`;
      const earnTxRef = doc(db, 'transactions', earnTxId);

      const [bookingSnap, earnTxSnap] = await Promise.all([
        transaction.get(bookingRef),
        transaction.get(earnTxRef),
      ]);

      if (!bookingSnap.exists()) {
        throw new AppError('Booking not found.', 404);
      }

      const booking = bookingSnap.data() as Booking;

      if (mentorId && booking.mentorId !== mentorId) {
        throw new AppError('Only the assigned mentor can complete this session.', 403);
      }

      if (booking.status === 'CANCELLED') {
        throw new AppError('Cancelled sessions cannot be completed.', 400);
      }

      if (booking.status === 'COMPLETED' || booking.earnedCredited || earnTxSnap.exists()) {
        throw new AppError('This session has already been completed and credited.', 409);
      }

      const startMs = new Date(booking.startTime).getTime();
      if (Date.now() < startMs) {
        throw new AppError(
          'Sessions cannot be completed before their scheduled start time.',
          400,
        );
      }

      const mentorWalletRef = doc(db, 'wallets', booking.mentorId);
      const mentorWalletSnap = await transaction.get(mentorWalletRef);
      if (!mentorWalletSnap.exists()) {
        throw new AppError('Mentor wallet not found.', 404);
      }

      const mentorWallet = mentorWalletSnap.data() as Wallet;
      const nowIso = new Date().toISOString();

      const updatedBooking: Booking = {
        ...booking,
        status: 'COMPLETED',
        earnedCredited: true,
        updatedAt: nowIso,
      };

      transaction.update(bookingRef, {
        status: 'COMPLETED',
        earnedCredited: true,
        updatedAt: nowIso,
      });

      transaction.update(mentorWalletRef, {
        balance: mentorWallet.balance + booking.creditCost,
        totalEarned: mentorWallet.totalEarned + booking.creditCost,
        totalSpent: mentorWallet.totalSpent,
        updatedAt: nowIso,
      });

      const earningTx: WalletTransaction = {
        id: earnTxId,
        memberId: booking.mentorId,
        type: 'EARNING',
        amount: booking.creditCost,
        bookingId,
        description: `Completed mentoring "${booking.skillTitle}" for ${booking.learnerName}`,
        createdAt: nowIso,
      };
      transaction.set(earnTxRef, earningTx);

      return { booking: updatedBooking, creditedAmount: booking.creditCost };
    });
  });
}
