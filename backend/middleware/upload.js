const multer = require('multer');

/**
 * Practical No. 5: Multer Upload Middleware
 * Intercepts multipart/form-data images directly into memory buffers
 * avoiding disk I/O latency and leftover temporary files.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB max file size
  },
});

module.exports = upload;

