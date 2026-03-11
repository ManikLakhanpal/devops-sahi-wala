const parserService = require('../services/parser.service');
const aiService = require('../services/ai.service');
const mailService = require('../services/mail.service');

/**
 * POST /api/insight - Upload file, generate summary, send email
 */
async function createInsight(req, res, next) {
  try {
    const file = req.file;
    const email = req.body?.email;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded. Please upload a CSV or XLSX file.' });
    }

    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    const data = parserService.parseFile(file.buffer, file.originalname);

    if (!data || data.length === 0) {
      return res.status(400).json({ error: 'No valid data found in the file.' });
    }

    const dataString = parserService.formatForLLM(data);
    const summary = await aiService.generateSummary(dataString);
    await mailService.sendSummaryEmail(email, summary);

    res.status(200).json({
      message: `Summary sent successfully to ${email}`,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createInsight,
};
