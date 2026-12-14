import { Router } from 'express';
import {
  getMemberBookings,
  patchCancelBooking,
  patchCompleteBooking,
  postBooking,
} from '../controllers/bookingController.ts';

const router = Router();
router.get('/member/:memberId', getMemberBookings);
router.post('/', postBooking);
router.patch('/:id/cancel', patchCancelBooking);
router.patch('/:id/complete', patchCompleteBooking);
export default router;
