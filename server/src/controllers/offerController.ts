import type { Request, Response, NextFunction } from 'express';
import { assertValidId, validateCreateOfferPayload } from '../middleware/validation.ts';
import { createOffer, getOfferById, listOffers } from '../services/offerService.ts';

export async function getOffers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const offers = await listOffers({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      difficulty: typeof req.query.difficulty === 'string' ? req.query.difficulty : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
    });
    res.json({ offers });
  } catch (err) {
    next(err);
  }
}

export async function getOffer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const offerId = assertValidId(req.params.id, 'offerId');
    const data = await getOfferById(offerId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function postOffer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = validateCreateOfferPayload(req.body);
    const offer = await createOffer(input);
    res.status(201).json({ offer });
  } catch (err) {
    next(err);
  }
}
