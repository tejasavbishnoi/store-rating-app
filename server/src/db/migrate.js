import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pool } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
  const sql = await readFile(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('✔ Database schema is up to date');
}

migrate()
  .catch((err) => {
    console.error('✖ Migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
