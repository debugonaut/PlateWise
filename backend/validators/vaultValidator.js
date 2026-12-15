/**
 * Practical No. 4: Server-Side Validation Middleware for Recipe Vault
 * Rejects invalid payloads with HTTP 400 Bad Request before database access.
 */
const validateVaultCreate = (req, res, next) => {
  const { title, rating } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Recipe title is required and must be a non-empty string.',
    });
  }

  if (rating !== undefined && (typeof rating !== 'number' || rating < 1 || rating > 5)) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Star rating must be an integer or number between 1 and 5.',
    });
  }

  next();
};

const validateVaultUpdate = (req, res, next) => {
  const { id } = req.params;
  const { rating, title } = req.body || {};

  if (!id) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Vault entry ID is required in URL parameter.',
    });
  }

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Recipe title must be a non-empty string.',
    });
  }

  if (rating !== undefined && (typeof rating !== 'number' || rating < 1 || rating > 5)) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Star rating must be an integer between 1 and 5.',
    });
  }

  next();
};

module.exports = {
  validateVaultCreate,
  validateVaultUpdate,
};

