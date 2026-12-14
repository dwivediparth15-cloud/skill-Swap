import { Router } from 'express';
import { getOfferRatings, postRating } from '../controllers/ratingController.ts';

const router = Router();
router.post('/', postRating);
router.get('/offer/:offerId', getOfferRatings);
export default router;
