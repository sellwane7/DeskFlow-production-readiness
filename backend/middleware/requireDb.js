const mongoose = require('mongoose');

// Answers a fast, honest 503 when MongoDB isn't connected, instead of letting a
// query hang for ~10s and surface as a confusing 500 "Internal Server Error".
const requireDb = (req, res, next) => {
  if (process.env.NODE_ENV === 'test') return next();
  if (mongoose.connection.readyState === 1) return next();
  return res.status(503).json({
    success: false,
    message: 'Service is starting up or temporarily unavailable. Please try again in a moment.',
  });
};

module.exports = requireDb;
