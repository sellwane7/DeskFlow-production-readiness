const mongoose = require('mongoose');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Connects with retry + exponential backoff so a paused Atlas cluster, a slow
// cold start or a brief network blip heals itself instead of killing the process.
// After a successful first connection the MongoDB driver reconnects on its own.
const connectDB = async ({ retries = Infinity, delayMs = 2000, maxDelayMs = 30000 } = {}) => {
  let attempt = 0;
  for (;;) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`[DeskFlow] MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      attempt += 1;
      if (attempt > retries) throw err;
      const wait = Math.min(delayMs * 2 ** (attempt - 1), maxDelayMs);
      console.error(
        `[DeskFlow] MongoDB connection failed (attempt ${attempt}): ${err.message}. Retrying in ${wait / 1000}s...`
      );
      await sleep(wait);
    }
  }
};

mongoose.connection.on('disconnected', () => console.warn('[DeskFlow] MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('[DeskFlow] MongoDB reconnected'));

module.exports = connectDB;
