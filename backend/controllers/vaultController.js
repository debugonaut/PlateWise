const RecipeVault = require('../models/RecipeVault');
const { getMongoStatus } = require('../config/db');

/**
 * RESTful Recipe Vault stored in MongoDB.
 * In-memory storage is used only when MongoDB is not reachable.
 */

let inMemoryVault = [];

const useMongo = () => Boolean(RecipeVault && getMongoStatus());
const isObjectId = (value) => /^[0-9a-fA-F]{24}$/.test(String(value));
const ownerId = (req) => (req.user && req.user.id) || null;

const findMongoRecord = async (id, userId) => {
  if (isObjectId(id)) {
    const byId = await RecipeVault.findOne({ _id: id, userId });
    if (byId) return byId;
  }
  return RecipeVault.findOne({ recipeId: id, userId });
};

const serialise = (doc) => (doc && doc.toJSON ? doc.toJSON() : doc);

/**
 * READ ALL: GET /api/vault
 */
const getVaultRecords = async (req, res, next) => {
  try {
    const userId = ownerId(req);
    if (useMongo()) {
      try {
        const records = await RecipeVault.find({ userId }).sort({ createdAt: -1 });
        return res.status(200).json({
          success: true,
          totalRecords: records.length,
          data: records.map(serialise),
        });
      } catch (dbErr) {
        console.error('[Vault] MongoDB read failed, using in-memory store:', dbErr.message);
      }
    }

    const mine = inMemoryVault.filter((v) => v.userId === userId);
    return res.status(200).json({
      success: true,
      totalRecords: mine.length,
      data: mine,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * READ ONE: GET /api/vault/:id
 */
const getVaultRecordById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = ownerId(req);

    if (useMongo()) {
      try {
        const record = await findMongoRecord(id, userId);
        if (record) {
          return res.status(200).json({ success: true, data: serialise(record) });
        }
      } catch (dbErr) {
        console.error('[Vault] MongoDB lookup failed:', dbErr.message);
      }
    }

    const item = inMemoryVault.find((v) => v.userId === userId && (v.id === id || v.recipeId === id));
    if (!item) {
      return res.status(404).json({
        success: false,
        error: `Vault entry with id "${id}" not found.`,
      });
    }

    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

/**
 * CREATE: POST /api/vault
 */
const createVaultRecord = async (req, res, next) => {
  try {
    const {
      recipeId,
      title,
      cookedAt = new Date().toISOString(),
      rating = 5,
      notes = '',
      image = '',
      culture = 'Continental',
      prepTime = '20m',
      difficulty = 'Easy',
      description = '',
      ingredients = [],
      steps = [],
    } = req.body;

    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) {
      return res.status(400).json({ success: false, error: 'Recipe title is required.' });
    }

    const userId = ownerId(req);
    const record = {
      userId,
      recipeId: recipeId || `rec-${Date.now()}`,
      title: cleanTitle,
      cookedAt: new Date(cookedAt),
      rating,
      notes,
      image,
      culture,
      prepTime,
      difficulty,
      description,
      ingredients,
      steps,
    };

    if (useMongo()) {
      try {
        const doc = await RecipeVault.create(record);
        const all = await RecipeVault.find({ userId }).sort({ createdAt: -1 });
        return res.status(201).json({
          success: true,
          message: 'Recipe logged to Vault successfully.',
          data: all.map(serialise),
        });
      } catch (dbErr) {
        console.error('[Vault] MongoDB create failed:', dbErr.message);
      }
    }

    const entry = { id: `vault-${Date.now()}`, ...record, cookedAt: record.cookedAt.toISOString() };
    inMemoryVault.unshift(entry);
    return res.status(201).json({
      success: true,
      message: 'Recipe logged to Vault successfully.',
      data: inMemoryVault.filter((v) => v.userId === userId),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * UPDATE: PUT /api/vault/:id
 */
const updateVaultRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = ownerId(req);
    const { rating, notes, title } = req.body || {};
    const updateData = {};
    if (rating !== undefined) updateData.rating = rating;
    if (notes !== undefined) updateData.notes = notes;
    if (title !== undefined) updateData.title = title;

    if (useMongo()) {
      try {
        const record = await findMongoRecord(id, userId);
        if (record) {
          Object.assign(record, updateData);
          await record.save();
          const all = await RecipeVault.find({ userId }).sort({ createdAt: -1 });
          return res.status(200).json({
            success: true,
            message: 'Recipe entry updated successfully.',
            data: all.map(serialise),
          });
        }
      } catch (dbErr) {
        console.error('[Vault] MongoDB update failed:', dbErr.message);
      }
    }

    const item = inMemoryVault.find((v) => v.userId === userId && (v.id === id || v.recipeId === id));
    if (!item) {
      return res.status(404).json({
        success: false,
        error: `Vault entry with id "${id}" not found.`,
      });
    }

    Object.assign(item, updateData);
    return res.status(200).json({
      success: true,
      message: 'Recipe entry updated successfully.',
      data: inMemoryVault.filter((v) => v.userId === userId),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE: DELETE /api/vault/:id
 */
const deleteVaultRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = ownerId(req);

    if (useMongo()) {
      try {
        const record = await findMongoRecord(id, userId);
        if (record) {
          await record.deleteOne();
          const all = await RecipeVault.find({ userId }).sort({ createdAt: -1 });
          return res.status(200).json({
            success: true,
            message: `Recipe "${id}" deleted successfully from Vault.`,
            data: all.map(serialise),
          });
        }
      } catch (dbErr) {
        console.error('[Vault] MongoDB delete failed:', dbErr.message);
      }
    }

    const mine = inMemoryVault.filter((v) => v.userId === userId);
    const remaining = mine.filter((v) => v.id !== id && v.recipeId !== id);

    if (remaining.length === mine.length) {
      return res.status(404).json({
        success: false,
        error: `Vault entry with id "${id}" not found.`,
      });
    }
    inMemoryVault = inMemoryVault.filter((v) => v.userId !== userId || remaining.includes(v));

    return res.status(200).json({
      success: true,
      message: `Recipe "${id}" deleted successfully from Vault.`,
      data: remaining,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVaultRecords,
  getVaultRecordById,
  createVaultRecord,
  updateVaultRecord,
  deleteVaultRecord,
};
