import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody, validateIdParam } from '../middleware/validate.js';
import { asyncHandler as h } from '../utils/ApiError.js';
import { validateAddress, validateEmail, validateName, validatePassword, validateRole } from '../utils/validators.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/stats', h(admin.stats));

router.get('/users', h(admin.listUsers));
router.get('/users/:id', validateIdParam(), h(admin.getUser));
router.post(
  '/users',
  validateBody({
    name: validateName,
    email: validateEmail,
    address: validateAddress,
    password: validatePassword,
    role: validateRole,
  }),
  h(admin.createUser),
);

router.get('/stores', h(admin.listStores));
router.post(
  '/stores',
  validateBody({
    name: (v) => validateName(v, 'Store name'),
    email: validateEmail,
    address: validateAddress,
  }),
  h(admin.createStore),
);

router.get('/owners/available', h(admin.availableOwners));

export default router;
