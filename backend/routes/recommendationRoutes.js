const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');

/**
 * Practical No. 5: Express Router for Recommendations
 * Route: GET /api/recommendations
 */
router.get('/', getRecommendations);

module.exports = router;

