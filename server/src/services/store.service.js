import { query } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { normalizeUserInput } from '../utils/validators.js';
import { buildOrderBy, buildWhere, getPagination, paginated } from '../utils/listQuery.js';

const AVG = 'ROUND(AVG(r.rating), 1)';

const ADMIN_SORTABLE = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  owner: 'o.name',
  rating: AVG,
  ratingCount: 'COUNT(r.id)',
};

const USER_SORTABLE = {
  name: 's.name',
  address: 's.address',
  rating: AVG,
  myRating: 'mr.rating',
};

/** Admin listing — filters on name, email, address. */
export async function listStoresForAdmin(reqQuery) {
  const { where, params } = buildWhere([
    { value: reqQuery.name, sql: 's.name' },
    { value: reqQuery.email, sql: 's.email' },
    { value: reqQuery.address, sql: 's.address' },
  ]);
  const { orderBy, sortBy, order } = buildOrderBy(reqQuery, ADMIN_SORTABLE, 'name', { tiebreaker: 's.id' });
  const pagination = getPagination(reqQuery);

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM stores s ${where}`, params);
  const { rows } = await query(
    `SELECT s.id, s.name, s.email, s.address, s.owner_id, o.name AS owner_name,
            ${AVG}::float AS rating, COUNT(r.id)::int AS rating_count
       FROM stores s
       LEFT JOIN users   o ON o.id = s.owner_id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
      GROUP BY s.id, o.name
      ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, pagination.limit, pagination.offset],
  );

  return paginated(rows, countResult.rows[0].total, pagination, { sortBy, order });
}

/** Normal-user listing — search by name / address, includes the caller's own rating. */
export async function listStoresForUser(userId, reqQuery) {
  const filters = [
    { value: reqQuery.name, sql: 's.name' },
    { value: reqQuery.address, sql: 's.address' },
  ];
  // For the main query $1 is reserved for the user id used in the "my rating" join.
  const { where, params } = buildWhere(filters, [userId]);
  const count = buildWhere(filters);
  const { orderBy, sortBy, order } = buildOrderBy(reqQuery, USER_SORTABLE, 'name', { tiebreaker: 's.id' });
  const pagination = getPagination(reqQuery);

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM stores s ${count.where}`, count.params);
  const { rows } = await query(
    `SELECT s.id, s.name, s.address,
            ${AVG}::float AS rating, COUNT(r.id)::int AS rating_count,
            mr.rating AS my_rating
       FROM stores s
       LEFT JOIN ratings r  ON r.store_id = s.id
       LEFT JOIN ratings mr ON mr.store_id = s.id AND mr.user_id = $1
       ${where}
      GROUP BY s.id, mr.rating
      ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, pagination.limit, pagination.offset],
  );

  return paginated(rows, countResult.rows[0].total, pagination, { sortBy, order });
}

export async function createStore({ name, email, address, ownerId }) {
  const clean = normalizeUserInput({ name, email, address });
  let owner = null;

  if (ownerId !== undefined && ownerId !== null && ownerId !== '') {
    const { rows } = await query(
      `SELECT u.id, u.name, u.role, s.id AS store_id
         FROM users u LEFT JOIN stores s ON s.owner_id = u.id
        WHERE u.id = $1`,
      [Number(ownerId)],
    );
    owner = rows[0];
    if (!owner) throw ApiError.badRequest('Owner not found', { ownerId: 'Owner not found' });
    if (owner.role !== 'OWNER') {
      throw ApiError.badRequest('Selected user is not a Store Owner', { ownerId: 'Selected user is not a Store Owner' });
    }
    if (owner.store_id) {
      throw ApiError.conflict('This owner already has a store');
    }
  }

  const { rows } = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, address, owner_id, created_at`,
    [clean.name, clean.email, clean.address, owner?.id ?? null],
  );
  return { ...rows[0], owner_name: owner?.name ?? null, rating: null, rating_count: 0 };
}

/** Store owners who don't have a store yet — used by the "Add store" form. */
export async function listAvailableOwners() {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
      WHERE u.role = 'OWNER' AND s.id IS NULL
      ORDER BY u.name`,
  );
  return rows;
}

export async function getRatingSummary(storeId) {
  const { rows } = await query(
    `SELECT ${AVG}::float AS rating, COUNT(r.id)::int AS rating_count
       FROM ratings r WHERE r.store_id = $1`,
    [storeId],
  );
  return rows[0];
}

export async function storeExists(storeId) {
  const { rowCount } = await query('SELECT 1 FROM stores WHERE id = $1', [storeId]);
  return rowCount > 0;
}
