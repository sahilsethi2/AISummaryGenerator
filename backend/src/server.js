const express = require('express');
const path = require('path');
const config = require('./config/env');
const logger = require('./config/logger');
const { applySecurity } = require('./middleware/security');
const uploadRoutes = require('./routes/uploadRoutes');
const { swaggerUi, swaggerSpec } = require('./config/swagger');

const app = express();

// ── Security ────────────────────────────────────────────────
applySecurity(app);

// ── Body parsing ────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Swagger docs ────────────────────────────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Routes ──────────────────────────────────────────────────
app.use('/api', uploadRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Global error handler ────────────────────────────────────
app.use((err, _req, res, _next) => {
  logger.error(err.message, { stack: err.stack });
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
  });
});

// ── Start server ────────────────────────────────────────────
app.listen(config.port, () => {
  logger.info(`Server running on port ${config.port} [${config.nodeEnv}]`);
  logger.info(`Swagger docs at http://localhost:${config.port}/api/docs`);
});

module.exports = app;
