const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('../config/env');

/**
 * Apply all security middleware to the Express app.
 */
function applySecurity(app) {
  // HTTP security headers
  app.use(helmet());

  // CORS – allow only the frontend origin
  app.use(
    cors({
      origin: config.frontendUrl,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
    })
  );

  // Rate limiting – 10 requests per minute per IP
  const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      status: 'error',
      message: 'Too many requests. Please try again later.',
    },
  });
  app.use('/api/', limiter);
}

module.exports = { applySecurity };
