const XLSX = require('xlsx');

/**
 * Parse CSV or XLSX file buffer into JSON array of objects
 * @param {Buffer} buffer - File buffer from multer
 * @param {string} originalName - Original filename for extension detection
 * @returns {Array<Object>} Array of row objects
 */
function parseFile(buffer, _originalName) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);

  return data;
}

/**
 * Convert parsed data to a string suitable for LLM context
 * @param {Array<Object>} data - Parsed data from parseFile
 * @returns {string} Formatted string for LLM
 */
function formatForLLM(data) {
  if (!data || data.length === 0) {
    return 'No data found in the file.';
  }

  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => `${h}: ${row[h] ?? ''}`).join(', ')
  );

  return [
    `Columns: ${headers.join(', ')}`,
    '',
    'Data:',
    ...rows,
  ].join('\n');
}

module.exports = {
  parseFile,
  formatForLLM,
};
