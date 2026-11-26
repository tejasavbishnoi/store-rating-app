import { useState } from 'react';
import { storeApi } from '../../api/endpoints';
import { useListQuery } from '../../hooks/useListQuery';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import StoreCard from '../../components/StoreCard';
import Icon from '../../components/Icon';
import { EmptyState } from '../../components/Feedback';
import { formatRating } from '../../utils/format';
import RateStoreModal from './RateStoreModal';

const SORT_OPTIONS = [
  { value: 'name:asc', label: 'Name, A to Z' },
  { value: 'name:desc', label: 'Name, Z to A' },
  { value: 'rating:desc', label: 'Highest rated' },
  { value: 'rating:asc', label: 'Lowest rated' },
  { value: 'myRating:desc', label: 'Your rating, high to low' },
  { value: 'address:asc', label: 'Address, A to Z' },
];

export default function StoreList() {
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('grid');
  const list = useListQuery(storeApi.list, { initialFilters: { name: '', address: '' }, limit: 9 });

  const handleRated = (storeId, result) => {
    list.patchRow(storeId, { my_rating: result.myRating, rating: result.rating, rating_count: result.ratingCount });
  };

  const sortValue = `${list.sort.sortBy}:${list.sort.order}`;
  const onSortSelect = (value) => {
    const [sortBy, order] = value.split(':');
    list.setSort({ sortBy, order });
  };

  const columns = [
    { key: 'name', label: 'Store', sortable: true, render: (s) => <span className="cell-strong">{s.name}</span> },
    { key: 'address', label: 'Address', sortable: true, render: (s) => <span className="cell-clip" title={s.address}>{s.address}</span> },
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
          {s.my_rating ? 'Edit rating' : 'Rate'}
        </button>
      ),
    },
  ];

  const total = list.meta?.total;

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Browse stores</h1>
          <p className="page__sub">
            {total === undefined ? 'Find a store and tell others how it was.' : `${total} store${total === 1 ? '' : 's'} on StoreRate. Rate the ones you've visited.`}
          </p>
        </div>
      </header>

      <div className="toolbar">
        <div className="input-icon toolbar__search">
          <Icon name="search" size={16} />
          <input className="input" placeholder="Search by store name" value={list.filters.name} onChange={(e) => list.updateFilter('name', e.target.value)} aria-label="Search by store name" />
        </div>
        <div className="input-icon toolbar__search">
          <Icon name="mapPin" size={16} />
          <input className="input" placeholder="Search by address or city" value={list.filters.address} onChange={(e) => list.updateFilter('address', e.target.value)} aria-label="Search by address" />
        </div>
        <select className="input toolbar__sort" value={sortValue} onChange={(e) => onSortSelect(e.target.value)} aria-label="Sort stores">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              Sort: {o.label}
            </option>
          ))}
        </select>
        <div className="segmented" role="group" aria-label="View">
          <button type="button" className={view === 'grid' ? 'is-on' : ''} onClick={() => setView('grid')} aria-pressed={view === 'grid'}>
            Cards
          </button>
          <button type="button" className={view === 'table' ? 'is-on' : ''} onClick={() => setView('table')} aria-pressed={view === 'table'}>
            Table
          </button>
        </div>
      </div>

      {view === 'grid' ? (
        <>
          {list.error && <EmptyState icon="x" title="Couldn't load stores" text={list.error} />}
          {!list.error && !list.loading && list.rows.length === 0 && (
            <EmptyState
              icon="search"
              title="No stores match your search"
              text="Try a shorter name, or search by city instead."
              action={
                list.hasFilters && (
                  <button type="button" className="btn btn--secondary" onClick={list.resetFilters}>
                    Clear search
                  </button>
                )
              }
            />
          )}
          <div className={`store-grid ${list.loading ? 'is-loading' : ''}`}>
            {list.loading && list.rows.length === 0
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="store-card store-card--skeleton" />)
              : list.rows.map((store) => <StoreCard key={store.id} store={store} onRate={setSelected} />)}
          </div>
          {list.rows.length > 0 && (
            <div className="card card--flush">
              <Pagination meta={list.meta} onPageChange={list.setPage} />
            </div>
          )}
        </>
      ) : (
        <div className="card card--flush">
          <DataTable
            columns={columns}
            rows={list.rows}
            sort={list.sort}
            onSort={list.toggleSort}
            loading={list.loading}
            error={list.error}
            emptyTitle="No stores match your search"
            emptyText="Try a shorter name, or search by city instead."
          />
          <Pagination meta={list.meta} onPageChange={list.setPage} />
        </div>
      )}

      <RateStoreModal store={selected} onClose={() => setSelected(null)} onRated={handleRated} />
    </div>
  );
}
