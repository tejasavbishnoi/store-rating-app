import { useEffect, useState } from 'react';
import { ownerApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import DataTable from '../../components/DataTable';
import { EmptyState, Spinner, StatCard } from '../../components/Feedback';
import Icon from '../../components/Icon';
import StarRating from '../../components/StarRating';
import { formatDate, formatRating } from '../../utils/format';

const COLUMNS = [
  { key: 'name', label: 'User', sortable: true, render: (r) => <span className="cell-strong">{r.name}</span> },
  { key: 'email', label: 'Email', sortable: true },
  {
    key: 'rating',
    label: 'Rating',
    sortable: true,
    render: (r) => (
      <span className="rating-cell">
        <StarRating value={r.rating} size={14} /> {r.rating}
      </span>
    ),
  },
  { key: 'updatedAt', label: 'Last updated', sortable: true, render: (r) => formatDate(r.updated_at) },
];

export default function OwnerDashboard() {
  const [sort, setSort] = useState({ sortBy: 'updatedAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    ownerApi
      .dashboard(sort)
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [sort]);

  const toggleSort = (field) =>
    setSort((prev) => (prev.sortBy === field ? { sortBy: field, order: prev.order === 'asc' ? 'desc' : 'asc' } : { sortBy: field, order: 'asc' }));

  if (error) return <EmptyState icon="x" title="Couldn't load your dashboard" text={error} />;
  if (!data) return <Spinner />;

  if (!data.store) {
    return (
      <div className="page">
        <EmptyState icon="store" title="No store assigned yet" text="An administrator needs to link a store to your account. Check back soon." />
      </div>
    );
  }

  const { store, summary, raters } = data;
  const maxCount = Math.max(1, ...summary.distribution.map((d) => d.count));

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="eyebrow">Your store</p>
          <h1>{store.name}</h1>
          <p className="muted">
            <Icon name="mapPin" size={14} /> {store.address}
          </p>
        </div>
      </header>

      <section className="grid grid--3">
        <div className="card card--center">
          <p className="stat__label">Average rating</p>
          <p className="big-number">{formatRating(summary.average_rating)}</p>
          <StarRating value={summary.average_rating || 0} size={22} />
        </div>
        <StatCard icon="users" label="Total ratings" value={summary.total_ratings} tone="indigo" hint="One per customer" />
        <div className="card">
          <p className="stat__label">Rating breakdown</p>
          <ul className="distribution">
            {summary.distribution.map((d) => (
              <li key={d.stars}>
                <span>{d.stars}★</span>
                <div className="bar">
                  <div className="bar__fill bar__fill--amber" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                </div>
                <span className="muted small">{d.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="card card--flush">
        <div className="card__head">
          <h2 className="card__title">Customers who rated your store</h2>
        </div>
        <DataTable
          columns={COLUMNS}
          rows={raters}
          rowKey="user_id"
          sort={sort}
          onSort={toggleSort}
          loading={loading}
          emptyTitle="No ratings yet"
          emptyText="When customers rate your store, they'll show up here."
        />
      </div>
    </div>
  );
}
