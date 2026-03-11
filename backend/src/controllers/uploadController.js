const fs = require('fs');
const path = require('path');
const { parseDataset } = require('../services/dataParser');
const { generateSummary } = require('../services/llmService');
const { sendEmail } = require('../services/emailService');
const logger = require('../config/logger');

/**
 * POST /api/upload
 * Handles file upload, data parsing, LLM summary generation, and email delivery.
 */
async function handleUpload(req, res, next) {
  const startTime = Date.now();

  try {
    // ── Validation ────────────────────────────────────────────
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No file uploaded.' });
    }

    const email = req.body.email;
    if (!email || !isValidEmail(email)) {
      // Clean up uploaded file
      cleanupFile(req.file.path);
      return res
        .status(400)
        .json({ status: 'error', message: 'A valid recipient email is required.' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!['.csv', '.xlsx', '.xls'].includes(ext)) {
      cleanupFile(req.file.path);
      return res
        .status(400)
        .json({ status: 'error', message: 'Only .csv and .xlsx files are allowed.' });
    }

    logger.info(`Upload received: ${req.file.originalname} (${req.file.size} bytes) → ${email}`);

    // ── Step 1: Parse dataset ─────────────────────────────────
    const insights = await parseDataset(req.file.path);
    logger.info(`Insights extracted: ${JSON.stringify(insights).substring(0, 200)}...`);

    // ── Step 2: Generate AI summary ───────────────────────────
    const summary = await generateSummary(insights);
    logger.info('AI summary generated successfully');

    // ── Step 3: Send email ────────────────────────────────────
    await sendEmail(email, 'AI Generated Sales Summary', summary);
    logger.info(`Email sent to ${email}`);

    // ── Cleanup ──────────────────────────────────────────────
    cleanupFile(req.file.path);

    const elapsed = Date.now() - startTime;
    logger.info(`Request completed in ${elapsed}ms`);

    return res.status(200).json({
      status: 'success',
      message: 'Summary generated and sent successfully.',
      data: {
        insights,
        summary,
        elapsedMs: elapsed,
      },
    });
  } catch (err) {
    // Cleanup on error
    if (req.file?.path) cleanupFile(req.file.path);
    logger.error(`Upload handler error: ${err.message}`);
    return next(err);
  }
}

// ── Helpers ─────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanupFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    logger.warn(`Failed to cleanup file: ${filePath}`);
  }
}

module.exports = { handleUpload };
