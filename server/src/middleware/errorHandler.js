import { ApiError } from '../utils/ApiError.js';
import { isProduction } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// Postgres error codes we translate into friendly client errors.
const PG_UNIQUE_VIOLATION = '23505';
const PG_FOREIGN_KEY_VIOLATION = '23503';
const PG_CHECK_VIOLATION = '23514';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err.code === PG_UNIQUE_VIOLATION) {
    status = 409;
    if (/email/i.test(err.constraint || '')) {
      message = 'This email is already registered';
      details = { email: message };
    } else if (/owner/i.test(err.constraint || '')) {
      message = 'This owner already has a store';
      details = { ownerId: message };
    } else {
      message = 'A record with these details already exists';
    }
  } else if (err.code === PG_FOREIGN_KEY_VIOLATION) {
    status = 400;
    message = 'A referenced record does not exist';
  } else if (err.code === PG_CHECK_VIOLATION) {
    status = 400;
    message = 'Some values are out of the allowed range';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON';
  }

  if (status >= 500) {
    console.error(err);
    if (isProduction) message = 'Internal server error';
  }

  res.status(status).json({ success: false, message, ...(details && { errors: details }) });
}
