/**
 * Practical No. 4: Server-Side Validation Middleware for Ingredient Audit
 */
const validateAuditRequest = (req, res, next) => {
  const { recipe } = req.body || {};

  if (!recipe || !Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error: Recipe object with a non-empty ingredients array is required.',
    });
  }

  next();
};

module.exports = {
  validateAuditRequest,
};

