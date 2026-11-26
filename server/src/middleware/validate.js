import { ApiError } from '../utils/ApiError.js';
import { collectErrors } from '../utils/validators.js';

/**
 * Route-level body validation.
 * Usage: router.post('/', validateBody({ email: validateEmail }), handler)
 */
export const validateBody = (rules) => (req, _res, next) => {
  const errors = collectErrors(req.body, rules);
  if (Object.keys(errors).length) {
    return next(ApiError.badRequest('Please fix the highlighted fields', errors));
  }
  next();
};

/** Ensure :param is a positive integer. */
export const validateIdParam = (name = 'id') => (req, _res, next) => {
  const id = Number(req.params[name]);
  if (!Number.isInteger(id) || id < 1) return next(ApiError.badRequest(`Invalid ${name}`));
  req.params[name] = id;
  next();
};
