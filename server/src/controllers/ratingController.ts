import type { Request, Response, NextFunction } from 'express';
import { assertValidId, validateCreateRatingPayload } from '../middleware/validation.ts';
import { createRating, listOfferRatings } from '../services/ratingService.ts';

export async function postRating(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = validateCreateRatingPayload(req.body);
    const result = await createRating(payload);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOfferRatings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const offerId = assertValidId(req.params.offerId, 'offerId');
    const ratings = await listOfferRatings(offerId);
    res.json({ ratings });
  } catch (err) {
    next(err);
  }
}
