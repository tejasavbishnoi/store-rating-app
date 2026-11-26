import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { StatCard, Spinner, EmptyState } from '../../components/Feedback';
import Icon from '../../components/Icon';
import StarRating from '../../components/StarRating';
import AddUserModal from './AddUserModal';
import AddStoreModal from './AddStoreModal';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'user' | 'store' | null

  const loadStats = () =>
    adminApi
      .stats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Welcome, {user.name.split(' ')[0]}</h1>
          <p className="muted">Platform overview at a glance.</p>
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

      {error && <EmptyState icon="x" title="Couldn't load statistics" text={error} />}
      {!stats && !error && <Spinner />}

      {stats && (
        <>
          <section className="grid grid--3">
            <StatCard icon="users" label="Total users" value={stats.total_users} tone="indigo" />
            <StatCard icon="store" label="Total stores" value={stats.total_stores} tone="emerald" />
            <StatCard icon="star" label="Total ratings submitted" value={stats.total_ratings} tone="amber" />
          </section>

          <section className="grid grid--2">
            <div className="card">
              <h2 className="card__title">Users by role</h2>
              <ul className="role-breakdown">
                {[
                  ['Admins', stats.admins, 'admin'],
                  ['Normal users', stats.normal_users, 'user'],
                  ['Store owners', stats.store_owners, 'owner'],
                ].map(([label, count, key]) => (
                  <li key={key}>
                    <span>{label}</span>
                    <div className="bar">
                      <div className={`bar__fill bar__fill--${key}`} style={{ width: `${stats.total_users ? (count / stats.total_users) * 100 : 0}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card card--center">
              <h2 className="card__title">Platform average rating</h2>
              <p className="big-number">{stats.average_rating ? stats.average_rating.toFixed(2) : '—'}</p>
              <StarRating value={stats.average_rating || 0} size={22} />
              <p className="muted small">across {stats.total_ratings} ratings</p>
            </div>
          </section>

          <section className="grid grid--2">
            <Link to="/admin/users" className="card card--link">
              <Icon name="users" />
              <div>
                <strong>Manage users</strong>
                <p className="muted small">Filter, sort and view details of every account</p>
              </div>
              <Icon name="chevronRight" />
            </Link>
            <Link to="/admin/stores" className="card card--link">
              <Icon name="store" />
              <div>
                <strong>Manage stores</strong>
                <p className="muted small">See every store with its rating and owner</p>
              </div>
              <Icon name="chevronRight" />
            </Link>
          </section>
        </>
      )}

      <AddUserModal open={modal === 'user'} onClose={() => setModal(null)} onCreated={loadStats} />
      <AddStoreModal open={modal === 'store'} onClose={() => setModal(null)} onCreated={loadStats} />
    </div>
  );
}
