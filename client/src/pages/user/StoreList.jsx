import { useState } from 'react';
import { storeApi } from '../../api/endpoints';
import { useListQuery } from '../../hooks/useListQuery';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import Icon from '../../components/Icon';
import { formatRating } from '../../utils/format';
import FilterBar from '../admin/FilterBar';
import RateStoreModal from './RateStoreModal';

const FILTERS = [
  { key: 'name', placeholder: 'Search by store name' },
  { key: 'address', placeholder: 'Search by address' },
];

export default function StoreList() {
  const [selected, setSelected] = useState(null);
  const list = useListQuery(storeApi.list, { initialFilters: { name: '', address: '' } });

  const handleRated = (storeId, result) => {
    list.patchRow(storeId, { my_rating: result.myRating, rating: result.rating, rating_count: result.ratingCount });
  };

  const columns = [
    {
      key: 'name',
      label: 'Store',
      sortable: true,
      render: (s) => <span className="cell-strong">{s.name}</span>,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (s) => (
        <span className="cell-clip" title={s.address}>
          <Icon name="mapPin" size={14} className="muted" /> {s.address}
        </span>
      ),
    },
    {
      key: 'rating',
      label: 'Overall rating',
      sortable: true,
      render: (s) =>
        s.rating === null ? (
          <span className="muted small">No ratings yet</span>
        ) : (
          <span className="rating-cell">
            <StarRating value={s.rating} size={14} /> <strong>{formatRating(s.rating)}</strong>
            <span className="muted small">({s.rating_count})</span>
          </span>
        ),
    },
    {
      key: 'myRating',
      label: 'Your rating',
      sortable: true,
      render: (s) =>
        s.my_rating ? (
          <span className="rating-cell">
            <StarRating value={s.my_rating} size={14} /> {s.my_rating}
          </span>
        ) : (
          <span className="muted small">Not rated</span>
        ),
    },
    {
      key: 'action',
      label: '',
      className: 'cell-action',
      render: (s) => (
        <button type="button" className={`btn btn--sm ${s.my_rating ? 'btn--secondary' : 'btn--primary'}`} onClick={() => setSelected(s)}>
          <Icon name="star" size={14} /> {s.my_rating ? 'Edit rating' : 'Rate'}
        </button>
      ),
    },
  ];

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Stores</h1>
          <p className="muted">Find a store and share your experience.</p>
        </div>
      </header>

      <div className="card card--flush">
        <FilterBar fields={FILTERS} values={list.filters} onChange={list.updateFilter} onReset={list.resetFilters} hasFilters={list.hasFilters} />
        <DataTable
          columns={columns}
          rows={list.rows}
          sort={list.sort}
          onSort={list.toggleSort}
          loading={list.loading}
          error={list.error}
          emptyTitle="No stores found"
          emptyText={list.hasFilters ? 'Try a different name or address.' : undefined}
        />
        <Pagination meta={list.meta} onPageChange={list.setPage} />
      </div>

      <RateStoreModal store={selected} onClose={() => setSelected(null)} onRated={handleRated} />
    </div>
  );
}
