const express = require('express');
const router = express.Router();
const { requireAuth } = require('../config/auth');
const {
  getVaultRecords,
  getVaultRecordById,
  createVaultRecord,
  updateVaultRecord,
  deleteVaultRecord,
} = require('../controllers/vaultController');
const {
  validateVaultCreate,
  validateVaultUpdate,
} = require('../validators/vaultValidator');

// Saved recipes belong to the signed-in user.
router.use(requireAuth);

router.get('/', getVaultRecords);
router.get('/:id', getVaultRecordById);
router.post('/', validateVaultCreate, createVaultRecord);
router.put('/:id', validateVaultUpdate, updateVaultRecord);
router.delete('/:id', deleteVaultRecord);

module.exports = router;
