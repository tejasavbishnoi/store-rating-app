import { Router } from 'express';
import * as stores from '../controllers/store.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody, validateIdParam } from '../middleware/validate.js';
import { asyncHandler as h } from '../utils/ApiError.js';
import { validateRating } from '../utils/validators.js';

const router = Router();

router.use(authenticate, authorize('USER'));

router.get('/', h(stores.listStores));
router.put('/:id/rating', validateIdParam(), validateBody({ rating: validateRating }), h(stores.rateStore));

export default router;
