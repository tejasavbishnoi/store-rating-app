import { useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useListQuery } from '../../hooks/useListQuery';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import Icon from '../../components/Icon';
import { formatRating } from '../../utils/format';
import FilterBar from './FilterBar';
import Awning from '../../components/Awning';
import AddStoreModal from './AddStoreModal';

const FILTERS = [
  { key: 'name', placeholder: 'Filter by name' },
  { key: 'email', placeholder: 'Filter by email' },
  { key: 'address', placeholder: 'Filter by address' },
];

const COLUMNS = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    render: (s) => (
      <span className="name-cell">
        <Awning id={s.id} name={s.name} size="xs" />
        <span className="cell-strong">{s.name}</span>
      </span>
    ),
  },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true, render: (s) => <span className="cell-clip" title={s.address}>{s.address}</span> },
  { key: 'owner', label: 'Owner', sortable: true, render: (s) => s.owner_name || <span className="muted small">Unassigned</span> },
  {
    key: 'rating',
    label: 'Rating',
    sortable: true,
    render: (s) =>
      s.rating === null ? (
        <span className="muted small">No ratings yet</span>
      ) : (
        <span className="rating-cell">
          <StarRating value={s.rating} size={14} /> {formatRating(s.rating)}
          <span className="muted small">({s.rating_count})</span>
        </span>
      ),
  },
];

export default function StoresPage() {
  const [adding, setAdding] = useState(false);
  const list = useListQuery(adminApi.listStores, { initialFilters: { name: '', email: '', address: '' } });

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Stores</h1>
          <p className="page__sub">Every store on the platform, with its owner and average rating.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={16} /> Add store
        </button>
      </header>

      <div className="card card--flush">
        <FilterBar fields={FILTERS} values={list.filters} onChange={list.updateFilter} onReset={list.resetFilters} hasFilters={list.hasFilters} />
        <DataTable
          columns={COLUMNS}
          rows={list.rows}
          sort={list.sort}
          onSort={list.toggleSort}
          loading={list.loading}
          error={list.error}
          emptyTitle="No stores found"
          emptyText={list.hasFilters ? 'Try different filters.' : 'Add the first store to get started.'}
        />
        <Pagination meta={list.meta} onPageChange={list.setPage} />
      </div>

      <AddStoreModal open={adding} onClose={() => setAdding(false)} onCreated={list.reload} />
    </div>
  );
}
