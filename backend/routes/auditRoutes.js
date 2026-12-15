const express = require('express');
const router = express.Router();
const { validateAuditRequest } = require('../validators/auditValidator');
const { auditIngredients } = require('../controllers/auditController');

/**
 * Practical No. 5: Express Router for Ingredient Audit
 * Pipeline: Validator -> Controller
 * Route: POST /api/audit-ingredients
 */
router.post('/', validateAuditRequest, auditIngredients);

module.exports = router;

