import type { Request, Response, NextFunction } from 'express';
import { assertValidId } from '../middleware/validation.ts';
import { getMemberById, listMembers } from '../services/memberService.ts';

export async function getMembers(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const members = await listMembers();
    res.json({ members });
  } catch (err) {
    next(err);
  }
}

export async function getMember(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const memberId = assertValidId(req.params.id, 'memberId');
    const member = await getMemberById(memberId);
    res.json({ member });
  } catch (err) {
    next(err);
  }
}
