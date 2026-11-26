import { Router } from 'express';
import * as owner from '../controllers/owner.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler as h } from '../utils/ApiError.js';

const router = Router();

router.use(authenticate, authorize('OWNER'));

router.get('/dashboard', h(owner.dashboard));

export default router;
