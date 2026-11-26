/**
 * Helpers for list endpoints: filtering, sorting and pagination.
 *
 * Sorting is the classic SQL-injection trap — column names cannot be
 * parameterized — so every sortable column goes through a whitelist that
 * maps the public field name to a trusted SQL expression.
 */

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 10;

/**
 * Build a WHERE clause from optional filters.
 * @param {Array<{ value: any, sql: string, mode?: 'ilike' | 'eq' }>} filters
 *   `sql` is a trusted column expression; `value` is user input.
 * @param {Array} params existing params array (mutated)
 */
export function buildWhere(filters, params = []) {
  const clauses = [];
  for (const { value, sql, mode = 'ilike' } of filters) {
    if (value === undefined || value === null || String(value).trim() === '') continue;
    if (mode === 'eq') {
      params.push(value);
      clauses.push(`${sql} = $${params.length}`);
    } else {
      params.push(`%${escapeLike(String(value).trim())}%`);
      clauses.push(`${sql} ILIKE $${params.length}`);
    }
  }
  return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}

/**
 * @param {object} query        req.query
 * @param {object} sortable     { publicField: 'trusted SQL expression' }
 * @param {string} defaultField key of `sortable`
 */
export function buildOrderBy(query, sortable, defaultField, { defaultOrder = 'asc', tiebreaker = 'id' } = {}) {
  const field = Object.hasOwn(sortable, query.sortBy) ? query.sortBy : defaultField;
  const order = String(query.order || defaultOrder).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  // NULLS LAST keeps unrated stores at the bottom in both directions;
  // the tiebreaker makes pagination stable when values are equal.
  return {
    orderBy: `ORDER BY ${sortable[field]} ${order} NULLS LAST, ${tiebreaker} ASC`,
    sortBy: field,
    order: order.toLowerCase(),
  };
}

export function getPagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
  return { page, limit, offset: (page - 1) * limit };
}

export function paginated(rows, total, { page, limit }, sort) {
  return {
    data: rows,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)), ...sort },
  };
}

function escapeLike(value) {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}
