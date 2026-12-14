import { Router } from 'express';
import { getTransactions, getWallet } from '../controllers/walletController.ts';

const router = Router();
router.get('/:memberId', getWallet);
router.get('/:memberId/transactions', getTransactions);
export default router;
