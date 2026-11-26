/**
 * Seeds demo data. WARNING: wipes users, stores and ratings first.
 * Every demo account uses a password that satisfies the form rules.
 *
 *   node src/db/seed.js             → reset + seed
 *   node src/db/seed.js --if-empty  → seed only when there are no users yet
 *                                     (used on deploy, so real data is never wiped)
 */
import bcrypt from 'bcryptjs';
import { pool, withTransaction } from '../config/db.js';

const PASSWORD = {
  ADMIN: 'Admin@123',
  OWNER: 'Owner@123',
  USER: 'User@1234',
};

const users = [
  { name: 'System Administrator Account', email: 'admin@storerate.com', role: 'ADMIN', address: '1 Admin Plaza, MG Road, Bengaluru, Karnataka 560001' },
  { name: 'Priya Raghavan Operations Lead', email: 'priya.admin@storerate.com', role: 'ADMIN', address: '22 Residency Road, Bengaluru, Karnataka 560025' },

  { name: 'Rahul Mehta Grocery Store Owner', email: 'owner@storerate.com', role: 'OWNER', address: '14 FC Road, Shivajinagar, Pune, Maharashtra 411005' },
  { name: 'Ananya Iyer Bookstore Proprietor', email: 'ananya.owner@storerate.com', role: 'OWNER', address: '7 Church Street, Bengaluru, Karnataka 560001' },
  { name: 'Vikram Singh Electronics Retailer', email: 'vikram.owner@storerate.com', role: 'OWNER', address: '88 Koregaon Park Lane 5, Pune, Maharashtra 411001' },
  { name: 'Fatima Sheikh Bakery Owner Account', email: 'fatima.owner@storerate.com', role: 'OWNER', address: '3 Hill Road, Bandra West, Mumbai, Maharashtra 400050' },

  { name: 'Aarav Sharma Regular Customer', email: 'user@storerate.com', role: 'USER', address: '45 Baner Road, Pune, Maharashtra 411045' },
  { name: 'Diya Kapoor Weekend Shopper', email: 'diya@example.com', role: 'USER', address: '19 Indiranagar 100ft Road, Bengaluru, Karnataka 560038' },
  { name: 'Kabir Nair Frequent Reviewer', email: 'kabir@example.com', role: 'USER', address: '5 Viman Nagar, Pune, Maharashtra 411014' },
  { name: 'Meera Joshi Local Food Lover', email: 'meera@example.com', role: 'USER', address: '61 Jayanagar 4th Block, Bengaluru, Karnataka 560011' },
  { name: 'Rohan Deshpande Tech Enthusiast', email: 'rohan@example.com', role: 'USER', address: '12 Hinjewadi Phase 1, Pune, Maharashtra 411057' },
];

const stores = [
  { name: 'Mehta Fresh Organic Grocers', email: 'hello@mehtafresh.in', address: '14 FC Road, Shivajinagar, Pune, Maharashtra 411005', owner: 'owner@storerate.com' },
  { name: 'Iyer & Sons Bookhouse and Cafe', email: 'contact@iyerbooks.in', address: '7 Church Street, Bengaluru, Karnataka 560001', owner: 'ananya.owner@storerate.com' },
  { name: 'Singh Digital Electronics Hub', email: 'sales@singhdigital.in', address: '88 Koregaon Park Lane 5, Pune, Maharashtra 411001', owner: 'vikram.owner@storerate.com' },
  { name: 'Sheikh Family Artisan Bakery', email: 'orders@sheikhbakery.in', address: '3 Hill Road, Bandra West, Mumbai, Maharashtra 400050', owner: 'fatima.owner@storerate.com' },
  { name: 'Green Leaf Plant Nursery Store', email: 'care@greenleaf.in', address: '27 Sadashiv Peth, Pune, Maharashtra 411030', owner: null },
  { name: 'Urban Threads Fashion Boutique', email: 'style@urbanthreads.in', address: '101 Commercial Street, Bengaluru, Karnataka 560001', owner: null },
];

// [userEmail, storeEmail, rating]
const ratings = [
  ['user@storerate.com', 'hello@mehtafresh.in', 5],
  ['user@storerate.com', 'contact@iyerbooks.in', 4],
  ['user@storerate.com', 'sales@singhdigital.in', 3],
  ['diya@example.com', 'hello@mehtafresh.in', 4],
  ['diya@example.com', 'orders@sheikhbakery.in', 5],
  ['diya@example.com', 'style@urbanthreads.in', 4],
  ['kabir@example.com', 'hello@mehtafresh.in', 3],
  ['kabir@example.com', 'sales@singhdigital.in', 2],
  ['kabir@example.com', 'care@greenleaf.in', 5],
  ['meera@example.com', 'orders@sheikhbakery.in', 5],
  ['meera@example.com', 'contact@iyerbooks.in', 5],
  ['meera@example.com', 'hello@mehtafresh.in', 4],
  ['rohan@example.com', 'sales@singhdigital.in', 4],
  ['rohan@example.com', 'style@urbanthreads.in', 3],
];

async function seed() {
  if (process.argv.includes('--if-empty')) {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users');
    if (rows[0].count > 0) {
      console.log('✔ Database already has data — skipping seed');
      return;
    }
  }

  const hashes = {};
  for (const [role, pwd] of Object.entries(PASSWORD)) {
    hashes[role] = await bcrypt.hash(pwd, 10);
  }

  await withTransaction(async (client) => {
    await client.query('TRUNCATE ratings, stores, users RESTART IDENTITY CASCADE');

    const userIds = {};
    for (const u of users) {
      const { rows } = await client.query(
        `INSERT INTO users (name, email, address, password_hash, role)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [u.name, u.email, u.address, hashes[u.role], u.role],
      );
      userIds[u.email] = rows[0].id;
    }

    const storeIds = {};
    for (const s of stores) {
      const { rows } = await client.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [s.name, s.email, s.address, s.owner ? userIds[s.owner] : null],
      );
      storeIds[s.email] = rows[0].id;
    }

    for (const [userEmail, storeEmail, rating] of ratings) {
      await client.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)',
        [userIds[userEmail], storeIds[storeEmail], rating],
      );
    }
  });

  console.log('✔ Seeded demo data\n');
  console.table([
    { role: 'Admin', email: 'admin@storerate.com', password: PASSWORD.ADMIN },
    { role: 'Store Owner', email: 'owner@storerate.com', password: PASSWORD.OWNER },
    { role: 'Normal User', email: 'user@storerate.com', password: PASSWORD.USER },
  ]);
}

seed()
  .catch((err) => {
    console.error('✖ Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
