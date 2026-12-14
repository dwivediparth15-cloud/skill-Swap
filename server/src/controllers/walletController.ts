import type { Request, Response, NextFunction } from 'express';
import { assertValidId } from '../middleware/validation.ts';
import { getWalletSummary, getWalletTransactions } from '../services/walletService.ts';

export async function getWallet(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const memberId = assertValidId(req.params.memberId, 'memberId');
    const data = await getWalletSummary(memberId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const memberId = assertValidId(req.params.memberId, 'memberId');
    const transactions = await getWalletTransactions(memberId);
    res.json({ transactions });
  } catch (err) {
    next(err);
  }
}
