import Icon from './Icon';
import { ROLE_LABELS } from '../utils/format';

export function Spinner({ label = 'Loading…', full = false }) {
  return (
    <div className={`spinner-wrap ${full ? 'spinner-wrap--full' : ''}`} role="status">
      <span className="spinner" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ icon = 'search', title, text, action }) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name={icon} size={22} />
      </div>
      <p className="empty__title">{title}</p>
      {text && <p className="empty__text">{text}</p>}
      {action}
    </div>
  );
}

export function RoleBadge({ role }) {
  return <span className={`badge badge--${role?.toLowerCase()}`}>{ROLE_LABELS[role] || role}</span>;
}

export function StatCard({ icon, label, value, hint, tone = 'indigo' }) {
  return (
    <div className="card stat">
      <div className={`stat__icon stat__icon--${tone}`}>
        <Icon name={icon} size={20} />
      </div>
      <div>
        <p className="stat__label">{label}</p>
        <p className="stat__value">{value ?? '—'}</p>
        {hint && <p className="stat__hint">{hint}</p>}
      </div>
    </div>
  );
}
