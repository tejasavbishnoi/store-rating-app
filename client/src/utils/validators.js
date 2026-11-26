/**
 * Client-side mirror of server/src/utils/validators.js — keep them in sync.
 * The server re-validates everything; these exist for instant feedback.
 */

export const LIMITS = { nameMin: 20, nameMax: 60, addressMax: 400, passwordMin: 8, passwordMax: 16 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateName = (v = '', label = 'Name') => {
  const s = v.trim();
  if (!s) return `${label} is required`;
  if (s.length < LIMITS.nameMin) return `${label} must be at least ${LIMITS.nameMin} characters`;
  if (s.length > LIMITS.nameMax) return `${label} must be at most ${LIMITS.nameMax} characters`;
  return null;
};

export const validateEmail = (v = '') => {
  const s = v.trim();
  if (!s) return 'Email is required';
  return EMAIL_RE.test(s) ? null : 'Enter a valid email address';
};

export const validateAddress = (v = '') => {
  const s = v.trim();
  if (!s) return 'Address is required';
  return s.length > LIMITS.addressMax ? `Address must be at most ${LIMITS.addressMax} characters` : null;
};

/** Individual password rules — used for the live checklist under the field. */
export const passwordRules = [
  { id: 'length', label: '8–16 characters', test: (v) => v.length >= 8 && v.length <= 16 },
  { id: 'upper', label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'special', label: 'One special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export const validatePassword = (v = '') => {
  if (!v) return 'Password is required';
  const failed = passwordRules.find((rule) => !rule.test(v));
  return failed ? `Password needs: ${failed.label.toLowerCase()}` : null;
};

export const required = (label) => (v) => (String(v ?? '').trim() ? null : `${label} is required`);
