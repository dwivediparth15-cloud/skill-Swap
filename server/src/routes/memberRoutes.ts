import { Router } from 'express';
import { getMember, getMembers } from '../controllers/memberController.ts';

const router = Router();
router.get('/', getMembers);
router.get('/:id', getMember);
export default router;
