// Seeds two demo users so the login screen has something to authenticate against.
// Run with: npm run seed
require('dotenv').config();
const connectDB = require('./config/db');
const { ensureDemoUsers } = require('./config/seedDemoUsers');

const seed = async () => {
  await connectDB({ retries: 3 });
  await ensureDemoUsers();
  console.log('[Seed] Done.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('[Seed] Failed:', err.message);
  process.exit(1);
});
