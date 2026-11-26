import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { normalizeUserInput, ROLES } from '../utils/validators.js';
import { buildOrderBy, buildWhere, getPagination, paginated } from '../utils/listQuery.js';

const SALT_ROUNDS = 10;
const PUBLIC_COLUMNS = 'id, name, email, address, role, created_at';

// Average rating of the store a user owns (NULL for non-owners / unrated stores)
const AVG_RATING_SQL = 'ROUND(AVG(r.rating), 1)::float';

const USER_SORTABLE = {
  name: 'u.name',
  email: 'u.email',
  address: 'u.address',
  role: 'u.role::text',
  rating: `ROUND(AVG(r.rating), 1)`,
  createdAt: 'u.created_at',
};

export async function findByEmail(email) {
  const { rows } = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  return rows[0] || null;
}

export async function createUser({ name, email, address, password, role = 'USER' }) {
  const clean = normalizeUserInput({ name, email, address });
  if (await findByEmail(clean.email)) {
    throw new ApiError(409, 'This email is already registered', { email: 'This email is already registered' });
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const { rows } = await query(
    `INSERT INTO users (name, email, address, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [clean.name, clean.email, clean.address, passwordHash, role],
  );
  return rows[0];
}

export async function verifyCredentials(email, password) {
  const user = await findByEmail(String(email || '').trim());
  // Same message for "no such user" and "wrong password" — don't leak which emails exist.
  if (!user || !(await bcrypt.compare(String(password || ''), user.password_hash))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  const { password_hash: _omit, ...publicUser } = user;
  return publicUser;
}

export async function changePassword(userId, currentPassword, newPassword) {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
  if (!rows[0]) throw ApiError.notFound('User not found');

  const matches = await bcrypt.compare(String(currentPassword || ''), rows[0].password_hash);
  if (!matches) {
    throw ApiError.badRequest('Current password is incorrect', { currentPassword: 'Current password is incorrect' });
  }
  if (await bcrypt.compare(newPassword, rows[0].password_hash)) {
    throw ApiError.badRequest('New password must be different', { newPassword: 'New password must be different from the current one' });
  }

  const hash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, userId]);
}

/** Admin listing with filters (name, email, address, role), sorting and pagination. */
export async function listUsers(reqQuery) {
  const role = ROLES.includes(reqQuery.role) ? reqQuery.role : undefined;
  const { where, params } = buildWhere([
    { value: reqQuery.name, sql: 'u.name' },
    { value: reqQuery.email, sql: 'u.email' },
    { value: reqQuery.address, sql: 'u.address' },
    { value: role, sql: 'u.role', mode: 'eq' },
  ]);
  const { orderBy, sortBy, order } = buildOrderBy(reqQuery, USER_SORTABLE, 'name', { tiebreaker: 'u.id' });
  const pagination = getPagination(reqQuery);

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM users u ${where}`, params);

  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
            s.id AS store_id, s.name AS store_name,
            ${AVG_RATING_SQL} AS rating
       FROM users u
       LEFT JOIN stores  s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
      GROUP BY u.id, s.id
      ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, pagination.limit, pagination.offset],
  );

  return paginated(rows, countResult.rows[0].total, pagination, { sortBy, order });
}

/** Full details for one user; owners also get their store and its rating. */
export async function getUserDetails(id) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
            s.id AS store_id, s.name AS store_name, s.address AS store_address,
            ${AVG_RATING_SQL} AS rating,
            COUNT(r.id)::int AS rating_count,
            (SELECT COUNT(*)::int FROM ratings WHERE user_id = u.id) AS ratings_given
       FROM users u
       LEFT JOIN stores  s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
      WHERE u.id = $1
      GROUP BY u.id, s.id`,
    [id],
  );
  if (!rows[0]) throw ApiError.notFound('User not found');
  return rows[0];
}
