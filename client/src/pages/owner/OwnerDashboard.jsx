import { useEffect, useState } from 'react';
import { ownerApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import DataTable from '../../components/DataTable';
import { EmptyState, Spinner } from '../../components/Feedback';
import Awning from '../../components/Awning';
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
      <section className="storefront">
        <Awning id={store.id} name={store.name} size="lg" />
        <div className="storefront__body">
          <div className="storefront__info">
            <p className="storefront__kicker">Your store</p>
            <h1>{store.name}</h1>
            <p className="storefront__addr">
              <Icon name="mapPin" size={15} /> {store.address}
            </p>
            <p className="storefront__addr">
              <Icon name="mail" size={15} /> {store.email}
            </p>
          </div>

          <div className="storefront__score">
            <span className="storefront__num">{formatRating(summary.average_rating)}</span>
            <div>
              <StarRating value={summary.average_rating || 0} size={20} />
              <p className="muted small">
                {summary.total_ratings
                  ? `Average of ${summary.total_ratings} rating${summary.total_ratings === 1 ? '' : 's'}`
                  : 'No ratings yet'}
              </p>
            </div>
          </div>

          <ul className="distribution storefront__dist" aria-label="Ratings by number of stars">
            {summary.distribution.map((d) => (
              <li key={d.stars}>
                <span>
                  {d.stars} <Icon name="star" size={11} filled className="star-inline" />
                </span>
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
          <h2>Who rated your store</h2>
          <p className="muted small">Select a column heading to sort.</p>
        </div>
        <DataTable
          columns={COLUMNS}
          rows={raters}
          rowKey="user_id"
          sort={sort}
          onSort={toggleSort}
          loading={loading}
          emptyTitle="No ratings yet"
          emptyText="When customers rate your store, they'll show up here with their rating."
        />
      </div>
    </div>
  );
}
