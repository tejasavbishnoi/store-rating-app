import Icon from './Icon';
import { EmptyState } from './Feedback';

/**
 * Generic sortable table. Sorting happens on the server — clicking a header
 * just calls onSort(field). On small screens rows collapse into cards
 * (each cell shows its column label via data-label).
 *
 * columns: [{ key, label, sortable?, render?(row), className? }]
 */
export default function DataTable({ columns, rows, sort, onSort, loading, error, emptyTitle, emptyText, onRowClick, rowKey = 'id' }) {
  return (
    <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => {
              const active = sort?.sortBy === col.key;
              const ariaSort = active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none';
              return (
                <th key={col.key} className={col.className} aria-sort={col.sortable ? ariaSort : undefined}>
                  {col.sortable ? (
                    <button type="button" className={`th-sort ${active ? 'is-active' : ''}`} onClick={() => onSort(col.key)}>
                      {col.label}
                      <Icon name={active ? (sort.order === 'asc' ? 'arrowUp' : 'arrowDown') : 'sort'} size={14} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              className={onRowClick ? 'is-clickable' : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? (e) => e.key === 'Enter' && onRowClick(row) : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} data-label={col.label} className={col.className}>
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {loading && rows.length === 0 && (
        <div className="table-skeleton">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-row" />
          ))}
        </div>
      )}
      {!loading && error && <EmptyState icon="x" title="Couldn't load data" text={error} />}
      {!loading && !error && rows.length === 0 && <EmptyState icon="search" title={emptyTitle || 'No results'} text={emptyText} />}
    </div>
  );
}
