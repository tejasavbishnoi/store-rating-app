/**
 * Validation rules from the challenge spec. The client has a mirror of these
 * in client/src/utils/validators.js — keep the two in sync.
 *
 *  Name:     20–60 characters
 *  Address:  max 400 characters
 *  Password: 8–16 characters, ≥1 uppercase letter, ≥1 special character
 *  Email:    standard email format
 */

export const ROLES = Object.freeze(['ADMIN', 'USER', 'OWNER']);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UPPERCASE_RE = /[A-Z]/;
const SPECIAL_RE = /[^A-Za-z0-9]/;

const asString = (v) => (typeof v === 'string' ? v : '');

export function validateName(value, label = 'Name') {
  const v = asString(value).trim();
  if (!v) return `${label} is required`;
  if (v.length < 20) return `${label} must be at least 20 characters`;
  if (v.length > 60) return `${label} must be at most 60 characters`;
  return null;
}

export function validateEmail(value) {
  const v = asString(value).trim();
  if (!v) return 'Email is required';
  if (v.length > 255 || !EMAIL_RE.test(v)) return 'Enter a valid email address';
  return null;
}

export function validateAddress(value) {
  const v = asString(value).trim();
  if (!v) return 'Address is required';
  if (v.length > 400) return 'Address must be at most 400 characters';
  return null;
}

export function validatePassword(value) {
  const v = asString(value);
  if (!v) return 'Password is required';
  if (v.length < 8 || v.length > 16) return 'Password must be 8–16 characters';
  if (!UPPERCASE_RE.test(v)) return 'Password must include at least one uppercase letter';
  if (!SPECIAL_RE.test(v)) return 'Password must include at least one special character';
  return null;
}

export function validateRole(value) {
  return ROLES.includes(value) ? null : `Role must be one of: ${ROLES.join(', ')}`;
}

export function validateRating(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? null : 'Rating must be a whole number from 1 to 5';
}

/**
 * Run a map of { field: validatorFn } against a body and return the
 * errors object ({} when everything is valid).
 */
export function collectErrors(body, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const message = rule(body?.[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

/** Trim strings and lower-case the email so lookups are consistent. */
export function normalizeUserInput({ name, email, address }) {
  return {
    name: asString(name).trim(),
    email: asString(email).trim().toLowerCase(),
    address: asString(address).trim(),
  };
}
