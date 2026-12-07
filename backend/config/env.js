// Fail fast with a clear message instead of returning vague 500s at login time.
const REQUIRED = ['MONGO_URI', 'JWT_SECRET'];

const validateEnv = (env = process.env) => {
  const missing = REQUIRED.filter((key) => !env[key] || !String(env[key]).trim());
  if (missing.length) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Set them in your host dashboard (e.g. Render > Environment) or in backend/.env.'
    );
  }
  if (env.NODE_ENV === 'production' && env.JWT_SECRET.length < 16) {
    throw new Error('JWT_SECRET is too short for production (use at least 16 random characters).');
  }
};

module.exports = { validateEnv, REQUIRED };
