require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');
const { validateEnv } = require('./config/env');
const { ensureDemoUsers } = require('./config/seedDemoUsers');

try {
  validateEnv();
} catch (err) {
  console.error(`[DeskFlow] Configuration error: ${err.message}`);
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[DeskFlow] Server running on port ${PORT}`);
  console.log(`[DeskFlow] API docs available at http://localhost:${PORT}/api-docs`);
});

// Connect in the background (with retries). While the DB is down, the API answers
// 503 instead of crashing, and /api/ready reports the real state.
connectDB()
  .then(async () => {
    // Keeps the demo logins working even if the database is ever replaced or wiped.
    if (process.env.SEED_DEMO_USERS === 'true') await ensureDemoUsers();
  })
  .catch((err) => console.error(`[DeskFlow] Startup task failed: ${err.message}`));

// Log instead of dying silently on stray async errors.
process.on('unhandledRejection', (reason) => console.error('[DeskFlow] Unhandled rejection:', reason));

// Graceful shutdown (Render, Docker and Kubernetes all send SIGTERM on redeploy).
const shutdown = (signal) => {
  console.log(`[DeskFlow] ${signal} received, shutting down`);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
