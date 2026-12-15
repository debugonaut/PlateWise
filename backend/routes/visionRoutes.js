const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { validateVisionScan } = require('../validators/visionValidator');
const { scanIngredients } = require('../controllers/visionController');

/**
 * Practical No. 5: Express Router for Vision Scanning
 * Pipeline: Multer upload -> Validator -> Controller
 * Route: POST /api/vision-scan
 */
router.post('/', upload.single('image'), validateVisionScan, scanIngredients);

module.exports = router;

