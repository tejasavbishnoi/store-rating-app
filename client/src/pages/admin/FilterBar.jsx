import Icon from '../../components/Icon';

/**
 * Row of filter inputs.
 * fields: [{ key, placeholder, type?: 'text' | 'select', options?: [{ value, label }] }]
 */
export default function FilterBar({ fields, values, onChange, onReset, hasFilters }) {
  return (
    <div className="filters">
      {fields.map((f) =>
        f.type === 'select' ? (
          <select key={f.key} className="input" value={values[f.key] ?? ''} onChange={(e) => onChange(f.key, e.target.value)} aria-label={f.placeholder}>
            <option value="">{f.placeholder}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <div key={f.key} className="input-icon">
            <Icon name="search" size={16} />
            <input className="input" placeholder={f.placeholder} value={values[f.key] ?? ''} onChange={(e) => onChange(f.key, e.target.value)} aria-label={f.placeholder} />
          </div>
        ),
      )}
      {hasFilters && (
        <button type="button" className="btn btn--ghost" onClick={onReset}>
          <Icon name="x" size={16} /> Clear
        </button>
      )}
    </div>
  );
}
