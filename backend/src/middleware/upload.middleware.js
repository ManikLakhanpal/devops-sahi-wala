const multer = require('multer');
const path = require('path');
const config = require('../config');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const allowed = config.upload.allowedExtensions;

  if (!allowed.includes(ext)) {
    return cb(
      new Error(`Invalid file type. Allowed: ${allowed.join(', ')}`),
      false
    );
  }

  if (!config.upload.allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file MIME type.'), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 1,
  },
  fileFilter,
});

module.exports = upload.single('file');
