import { Router } from 'express';
import { getOffer, getOffers, postOffer } from '../controllers/offerController.ts';

const router = Router();
router.get('/', getOffers);
router.get('/:id', getOffer);
router.post('/', postOffer);
export default router;
