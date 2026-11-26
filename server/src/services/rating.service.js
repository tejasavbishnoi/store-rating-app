import { query } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { getRatingSummary, storeExists } from './store.service.js';

/**
 * Create or update the caller's rating for a store in a single statement.
 * The UNIQUE (user_id, store_id) constraint makes ON CONFLICT race-safe.
 */
export async function upsertRating(userId, storeId, rating) {
  if (!(await storeExists(storeId))) throw ApiError.notFound('Store not found');

  const { rows } = await query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating
     RETURNING rating, (xmax = 0) AS created`,
    [userId, storeId, rating],
  );

  const summary = await getRatingSummary(storeId);
  return {
    storeId,
    myRating: rows[0].rating,
    created: rows[0].created,
    rating: summary.rating,
    ratingCount: summary.rating_count,
  };
}
