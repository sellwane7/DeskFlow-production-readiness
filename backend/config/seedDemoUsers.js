const bcrypt = require('bcryptjs');
const User = require('../models/User');

const demoUsers = [
  { name: 'Emma Employee', email: 'employee@deskflow.com', password: 'password123', role: 'Employee' },
  { name: 'Alex Admin', email: 'admin@deskflow.com', password: 'password123', role: 'Admin' },
];

// Idempotent: creates any missing demo user, never touches existing ones.
const ensureDemoUsers = async () => {
  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`[Seed] Skipping ${u.email} (already exists)`);
      continue;
    }
    const hashed = await bcrypt.hash(u.password, 10);
    await User.create({ ...u, password: hashed });
    console.log(`[Seed] Created ${u.role}: ${u.email}`);
  }
};

module.exports = { ensureDemoUsers, demoUsers };
