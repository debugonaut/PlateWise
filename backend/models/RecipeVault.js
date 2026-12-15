/**
 * MongoDB schema for saved recipes (RecipeVault).
 */
let mongoose = null;
try {
  mongoose = require('mongoose');
} catch (e) {
  mongoose = null;
}

let RecipeVaultModel = null;

if (mongoose) {
  const RecipeVaultSchema = new mongoose.Schema(
    {
      userId: {
        type: String,
        index: true,
        default: null,
      },
      recipeId: {
        type: String,
        required: [true, 'Recipe ID is required'],
        trim: true,
      },
      title: {
        type: String,
        required: [true, 'Recipe title is required'],
        trim: true,
        minlength: [2, 'Title must be at least 2 characters long'],
      },
      cookedAt: {
        type: Date,
        default: Date.now,
      },
      rating: {
        type: Number,
        min: [1, 'Rating must be at least 1 star'],
        max: [5, 'Rating cannot exceed 5 stars'],
        default: 5,
      },
      notes: {
        type: String,
        trim: true,
        default: '',
      },
      culture: {
        type: String,
        default: 'Continental',
      },
      prepTime: {
        type: String,
        default: '20m',
      },
      difficulty: {
        type: String,
        default: 'Easy',
      },
      description: {
        type: String,
        default: '',
      },
      image: {
        type: String,
        default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
      },
      ingredients: {
        type: Array,
        default: [],
      },
      steps: {
        type: [String],
        default: [],
      },
    },
    {
      timestamps: true,
      toJSON: {
        virtuals: true,
        versionKey: false,
        transform: (doc, ret) => {
          ret.id = String(ret._id);
          delete ret._id;
          return ret;
        },
      },
    }
  );

  RecipeVaultModel = mongoose.models.RecipeVault || mongoose.model('RecipeVault', RecipeVaultSchema);
}

module.exports = RecipeVaultModel;
