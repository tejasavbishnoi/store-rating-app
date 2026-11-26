import { query } from '../config/db.js';
import { buildOrderBy } from '../utils/listQuery.js';

export async function getAdminStats() {
  const { rows } = await query(
    `SELECT (SELECT COUNT(*) FROM users)::int   AS total_users,
            (SELECT COUNT(*) FROM stores)::int  AS total_stores,
            (SELECT COUNT(*) FROM ratings)::int AS total_ratings,
            (SELECT COUNT(*) FROM users WHERE role = 'ADMIN')::int AS admins,
            (SELECT COUNT(*) FROM users WHERE role = 'USER')::int  AS normal_users,
            (SELECT COUNT(*) FROM users WHERE role = 'OWNER')::int AS store_owners,
            (SELECT ROUND(AVG(rating), 2)::float FROM ratings)     AS average_rating`,
  );
  return rows[0];
}

const RATER_SORTABLE = {
  name: 'u.name',
  email: 'u.email',
  rating: 'r.rating',
  updatedAt: 'r.updated_at',
};

/** Everything the store-owner dashboard needs in one call. */
export async function getOwnerDashboard(ownerId, reqQuery) {
  const storeResult = await query('SELECT id, name, email, address FROM stores WHERE owner_id = $1', [ownerId]);
  const store = storeResult.rows[0];
  if (!store) return { store: null, summary: null, raters: [] };

  const { orderBy, sortBy, order } = buildOrderBy(reqQuery, RATER_SORTABLE, 'updatedAt', {
    defaultOrder: 'desc',
    tiebreaker: 'r.id',
  });

  const [summaryResult, distributionResult, ratersResult] = await Promise.all([
    query(
      `SELECT ROUND(AVG(rating), 1)::float AS average_rating, COUNT(*)::int AS total_ratings
         FROM ratings WHERE store_id = $1`,
      [store.id],
    ),
    query(
      `SELECT stars, COUNT(r.id)::int AS count
         FROM generate_series(1, 5) AS stars
         LEFT JOIN ratings r ON r.rating = stars AND r.store_id = $1
        GROUP BY stars ORDER BY stars DESC`,
      [store.id],
    ),
    query(
      `SELECT u.id AS user_id, u.name, u.email, r.rating, r.updated_at
         FROM ratings r JOIN users u ON u.id = r.user_id
        WHERE r.store_id = $1
        ${orderBy}`,
      [store.id],
    ),
  ]);

  return {
    store,
    summary: { ...summaryResult.rows[0], distribution: distributionResult.rows },
    raters: ratersResult.rows,
    meta: { sortBy, order },
  };
}
