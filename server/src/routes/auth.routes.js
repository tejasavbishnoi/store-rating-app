import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler as h } from '../utils/ApiError.js';
import { validateAddress, validateEmail, validateName, validatePassword } from '../utils/validators.js';

const router = Router();

// Slow down brute-force attempts on login / sign-up.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

router.post(
  '/signup',
  authLimiter,
  validateBody({ name: validateName, email: validateEmail, address: validateAddress, password: validatePassword }),
  h(auth.signup),
);

router.post(
  '/login',
  authLimiter,
  validateBody({
    email: validateEmail,
    password: (v) => (v ? null : 'Password is required'),
  }),
  h(auth.login),
);

router.get('/me', authenticate, h(auth.me));

router.patch(
  '/password',
  authenticate,
  validateBody({
    currentPassword: (v) => (v ? null : 'Current password is required'),
    newPassword: validatePassword,
  }),
  h(auth.changePassword),
);

export default router;
