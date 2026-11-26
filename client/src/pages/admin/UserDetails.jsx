import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { EmptyState, RoleBadge, Spinner } from '../../components/Feedback';
import Icon from '../../components/Icon';
import StarRating from '../../components/StarRating';
import { formatDate, formatRating, initials } from '../../utils/format';

export default function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setUser(null);
    setError('');
    adminApi
      .getUser(id)
      .then((res) => setUser(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  return (
    <div className="page page--narrow">
      <Link to="/admin/users" className="back-link">
        <Icon name="arrowLeft" size={16} /> Back to users
      </Link>

      {error && <EmptyState icon="x" title="Couldn't load this user" text={error} />}
      {!user && !error && <Spinner />}

      {user && (
        <div className="card profile">
          <div className="profile__head">
            <div className="avatar avatar--lg">{initials(user.name)}</div>
            <div>
              <h1>{user.name}</h1>
              <RoleBadge role={user.role} />
            </div>
          </div>

          <dl className="details">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{user.address}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <RoleBadge role={user.role} />
              </dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
            {user.role === 'USER' && (
              <div>
                <dt>Ratings given</dt>
                <dd>{user.ratings_given}</dd>
              </div>
            )}
          </dl>

          {user.role === 'OWNER' && (
            <div className="owner-box">
              <h2 className="card__title">Store &amp; rating</h2>
              {user.store_id ? (
                <div className="owner-box__body">
                  <div>
                    <p className="cell-strong">{user.store_name}</p>
                    <p className="muted small">{user.store_address}</p>
                  </div>
                  <div className="owner-box__rating">
                    <span className="big-number">{formatRating(user.rating)}</span>
                    <StarRating value={user.rating || 0} size={18} />
                    <span className="muted small">
                      {user.rating_count} rating{user.rating_count === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="muted">This owner hasn't been assigned a store yet.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
