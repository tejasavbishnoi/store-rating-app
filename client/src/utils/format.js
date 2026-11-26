export const ROLE_LABELS = {
  ADMIN: 'Admin',
  USER: 'Normal User',
  OWNER: 'Store Owner',
};

export function formatRating(value) {
  return value === null || value === undefined ? '—' : Number(value).toFixed(1);
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
