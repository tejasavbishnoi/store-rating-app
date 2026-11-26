import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { EmptyState, RoleBadge, Spinner } from '../../components/Feedback';
import Awning from '../../components/Awning';
import Icon from '../../components/Icon';
import StarRating from '../../components/StarRating';
import AddUserModal from './AddUserModal';
import AddStoreModal from './AddStoreModal';
import { formatDate, formatRating, initials } from '../../utils/format';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'user' | 'store' | null

  const load = useCallback(() => {
    Promise.all([
      adminApi.stats(),
      adminApi.listStores({ sortBy: 'rating', order: 'desc', limit: 5 }),
      adminApi.listUsers({ sortBy: 'createdAt', order: 'desc', limit: 5 }),
    ])
      .then(([stats, stores, users]) => setData({ stats: stats.data, topStores: stores.data, newestUsers: users.data }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const s = data?.stats;
  const roleRows = s
    ? [
        { label: 'Normal users', count: s.normal_users, key: 'user' },
        { label: 'Store owners', count: s.store_owners, key: 'owner' },
        { label: 'Admins', count: s.admins, key: 'admin' },
      ]
    : [];

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Overview</h1>
          <p className="page__sub">Everything happening on StoreRate right now.</p>
        </div>
        <div className="page__actions">
          <button type="button" className="btn btn--secondary" onClick={() => setModal('user')}>
            <Icon name="plus" size={16} /> Add user
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setModal('store')}>
            <Icon name="plus" size={16} /> Add store
          </button>
        </div>
      </header>

      {error && <EmptyState icon="x" title="Couldn't load the overview" text={error} />}
      {!data && !error && <Spinner />}

      {data && (
        <>
          <section className="kpis" aria-label="Platform totals">
            <Link to="/admin/users" className="kpi">
              <span className="kpi__label">Total users</span>
              <span className="kpi__value">{s.total_users}</span>
              <span className="kpi__hint">
                {s.normal_users} shoppers, {s.store_owners} owners, {s.admins} admins
              </span>
            </Link>
            <Link to="/admin/stores" className="kpi">
              <span className="kpi__label">Total stores</span>
              <span className="kpi__value">{s.total_stores}</span>
              <span className="kpi__hint">Registered on the platform</span>
            </Link>
            <div className="kpi">
              <span className="kpi__label">Ratings submitted</span>
              <span className="kpi__value">{s.total_ratings}</span>
              <span className="kpi__hint">One per shopper per store</span>
            </div>
            <div className="kpi kpi--accent">
              <span className="kpi__label">Average rating</span>
              <span className="kpi__value">
                {s.average_rating ? s.average_rating.toFixed(1) : '–'}
                <StarRating value={s.average_rating || 0} size={16} />
              </span>
              <span className="kpi__hint">Across every store</span>
            </div>
          </section>

          <section className="split">
            <div className="card card--flush">
              <div className="card__head card__head--row">
                <h2>Top rated stores</h2>
                <Link to="/admin/stores" className="link-quiet">
                  All stores
                </Link>
              </div>
              {data.topStores.length === 0 ? (
                <EmptyState icon="store" title="No stores yet" text="Add the first store to see it here." />
              ) : (
                <ol className="rank-list">
                  {data.topStores.map((store) => (
                    <li key={store.id}>
                      <Awning id={store.id} name={store.name} size="xs" />
                      <div className="rank-list__main">
                        <span className="cell-strong">{store.name}</span>
                        <span className="muted small">{store.owner_name ? `Owned by ${store.owner_name}` : 'No owner assigned'}</span>
                      </div>
                      <div className="rank-list__score">
                        {store.rating === null ? (
                          <span className="muted small">No ratings</span>
                        ) : (
                          <>
                            <strong>{formatRating(store.rating)}</strong>
                            <StarRating value={store.rating} size={12} />
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="stack">
              <div className="card card--flush">
                <div className="card__head card__head--row">
                  <h2>Newest accounts</h2>
                  <Link to="/admin/users" className="link-quiet">
                    All users
                  </Link>
                </div>
                <ul className="people-list">
                  {data.newestUsers.map((u) => (
                    <li key={u.id}>
                      <button type="button" onClick={() => navigate(`/admin/users/${u.id}`)}>
                        <span className="avatar avatar--sm">{initials(u.name)}</span>
                        <span className="people-list__main">
                          <span className="cell-strong">{u.name}</span>
                          <span className="muted small">Joined {formatDate(u.created_at)}</span>
                        </span>
                        <RoleBadge role={u.role} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <h2 className="card__title">Accounts by role</h2>
                <ul className="role-breakdown">
                  {roleRows.map((row) => (
                    <li key={row.key}>
                      <span>{row.label}</span>
                      <div className="bar">
                        <div className={`bar__fill bar__fill--${row.key}`} style={{ width: `${s.total_users ? (row.count / s.total_users) * 100 : 0}%` }} />
                      </div>
                      <strong>{row.count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </>
      )}

      <AddUserModal open={modal === 'user'} onClose={() => setModal(null)} onCreated={load} />
      <AddStoreModal open={modal === 'store'} onClose={() => setModal(null)} onCreated={load} />
    </div>
  );
}
