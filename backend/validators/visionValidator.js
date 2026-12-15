/**
 * Practical No. 4: Server-Side Validation Middleware for Vision Scan
 */
const validateVisionScan = (req, res, next) => {
  if (!req.file && (!req.body || !req.body.image)) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Image file (multipart/form-data) or base64 image string is required.',
    });
  }
  next();
};

module.exports = {
  validateVisionScan,
};

