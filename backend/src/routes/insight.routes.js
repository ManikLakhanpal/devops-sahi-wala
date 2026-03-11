const express = require('express');
const multer = require('multer');
const insightController = require('../controllers/insight.controller');
const uploadMiddleware = require('../middleware/upload.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const validationMiddleware = require('../middleware/validation.middleware');

const router = express.Router();

function handleUploadError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Only one file allowed per request.' });
    }
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Upload failed' });
  }
  next();
}

/**
 * @swagger
 * /api/insight:
 *   post:
 *     summary: Upload sales data and send AI-generated brief to email
 *     description: Accepts a CSV or XLSX file and recipient email. Parses the data, generates an executive summary via AI, and sends it to the specified email address.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - email
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or XLSX sales data file (max 5MB)
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Recipient email address
 *     responses:
 *       200:
 *         description: Summary generated and email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Summary sent successfully to recipient@example.com
 *       400:
 *         description: Invalid request (missing file, invalid email, unsupported file type)
 *       429:
 *         description: Too many requests - rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/insight',
  rateLimitMiddleware,
  uploadMiddleware,
  handleUploadError,
  validationMiddleware,
  insightController.createInsight
);

module.exports = router;
