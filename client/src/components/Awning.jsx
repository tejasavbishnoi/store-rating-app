import { storeColor, storeMonogram } from '../utils/format';

/** Striped shop awning with the store's monogram — the visual signature of each store. */
export default function Awning({ id, name, size = 'md', className = '' }) {
  return (
    <div className={`awning awning--${size} ${className}`} style={{ '--awning': storeColor(id) }} aria-hidden="true">
      <span className="awning__sign">{storeMonogram(name)}</span>
    </div>
  );
}
