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

/**
 * Shop-sign colours for store awnings. A store keeps the same colour
 * everywhere because it's derived from its id.
 */
const AWNING_COLORS = ['#136F63', '#C2532F', '#2F5D8A', '#B07A1A', '#7A3E65', '#3E7A3A'];

export function storeColor(id = 0) {
  return AWNING_COLORS[Math.abs(Number(id) || 0) % AWNING_COLORS.length];
}

export function storeMonogram(name = '') {
  const words = name.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
  return (words[0]?.[0] || '') + (words[1]?.[0] || '');
}

export function ratingWord(value) {
  if (value === null || value === undefined) return 'Not rated yet';
  if (value >= 4.5) return 'Excellent';
  if (value >= 3.5) return 'Very good';
  if (value >= 2.5) return 'Good';
  if (value >= 1.5) return 'Fair';
  return 'Poor';
}
