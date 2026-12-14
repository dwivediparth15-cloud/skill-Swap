import type { Request, Response, NextFunction } from 'express';
import { assertValidId, validateCreateBookingPayload } from '../middleware/validation.ts';
import {
  cancelBooking,
  completeBooking,
  createBooking,
  listMemberBookings,
} from '../services/bookingService.ts';

export async function getMemberBookings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const memberId = assertValidId(req.params.memberId, 'memberId');
    const data = await listMemberBookings(memberId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function postBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = validateCreateBookingPayload(req.body);
    const result = await createBooking(payload);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function patchCancelBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const bookingId = assertValidId(req.params.id, 'bookingId');
    const memberId =
      typeof req.body?.memberId === 'string' && req.body.memberId.trim()
        ? assertValidId(req.body.memberId, 'memberId')
        : undefined;
    const result = await cancelBooking(bookingId, memberId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function patchCompleteBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const bookingId = assertValidId(req.params.id, 'bookingId');
    const mentorId =
      typeof req.body?.mentorId === 'string' && req.body.mentorId.trim()
        ? assertValidId(req.body.mentorId, 'mentorId')
        : undefined;
    const result = await completeBooking(bookingId, mentorId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
