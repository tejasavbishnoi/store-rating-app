import pg from 'pg';
import { env, isProduction } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseSsl ? { rejectUnauthorized: false } : false,
  max: 10,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

/** Run a parameterized query. Always pass user input through `params`. */
export async function query(text, params = []) {
  const start = Date.now();
  const result = await pool.query(text, params);
  if (!isProduction && process.env.LOG_SQL === 'true') {
    console.log(`[sql ${Date.now() - start}ms] ${text.replace(/\s+/g, ' ').trim()}`);
  }
  return result;
}

/** Run several queries in one transaction. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
