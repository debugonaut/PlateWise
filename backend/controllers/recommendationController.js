const { getApiKeys, createChatCompletion, getTextModels, parseJsonResponse } = require('../config/groq');
const { attachRecipePhotos } = require('../config/recipePhotos');

let curatedRecipeEngine = null;

// Keep the UI safe from small model output drift: every recipe gets a unique id,
// an ingredients array of { name, amount, category } objects, and string steps.
const normaliseRecipes = (list, { timeOfDay, season, culture } = {}) => {
  if (!Array.isArray(list)) return [];
  return list
    .filter((r) => r && typeof r.title === 'string' && r.title.trim())
    .map((r, index) => ({
      id: `rec-${index + 1}-${Date.now()}`,
      title: r.title.trim(),
      dishType: typeof r.dishType === 'string' ? r.dishType.trim().toLowerCase() : '',
      culture: r.culture || culture || 'Continental',
      mealType: r.mealType || timeOfDay || 'Dinner',
      season: r.season || season || 'Monsoon',
      prepTime: r.prepTime || '20m',
      difficulty: r.difficulty || 'Easy',
      servings: Number(r.servings) > 0 ? Number(r.servings) : 2,
      description: typeof r.description === 'string' ? r.description : '',
      ingredients: (Array.isArray(r.ingredients) ? r.ingredients : [])
        .map((item) => {
          if (typeof item === 'string') return { name: item.trim(), amount: '', category: 'Produce' };
          if (!item || typeof item.name !== 'string') return null;
          return {
            name: item.name.trim(),
            amount: item.amount ? String(item.amount) : '',
            category: item.category || 'Produce',
          };
        })
        .filter((item) => item && item.name),
      steps: (Array.isArray(r.steps) ? r.steps : [])
        .map((step) => (typeof step === 'string' ? step.trim() : ''))
        .filter(Boolean),
    }))
    .filter((r) => r.ingredients.length > 0 && r.steps.length > 0);
};

const getCuratedRecipeEngine = async () => {
  if (!curatedRecipeEngine) {
    curatedRecipeEngine = await import('../../lib/curatedRecipes.js');
  }
  return curatedRecipeEngine;
};

/**
 * GET /api/recommendations
 * Uses Groq when a key is set, otherwise the curated offline engine.
 */
const getRecommendations = async (req, res, next) => {
  try {
    const {
      timeOfDay = 'Dinner',
      season = 'Monsoon',
      culture = 'Continental',
      inventory = '',
    } = req.query;

    if (getApiKeys().length > 0) {
      try {
        const prompt = `You are PlateWise, an elite culinary chef AI.
Generate 4 distinct, appetizing recipes tailored specifically for:
- Available Scanned Ingredients: ${inventory || 'Tomatoes, Onions, Garlic, Potatoes, Bell Peppers, Green Beans, Zucchini, Mushrooms, Olive Oil'}
- Time of Day: ${timeOfDay}
- Season: ${season}
- Cuisine: ${culture}

CRITICAL: You MUST prioritize dishes that directly use the available scanned ingredients above, minimizing missing items.
Make the four recipes genuinely different: different dish families, different primary ingredients, and different cooking methods. Never repeat a title or return minor variations of the same dish.
Do not include an image field; the app assigns a local photo from dishType.
Pick the dishType that best matches the dish: sabzi, bhindi, curry, soup, pasta, noodles, egg, dal, chickpea, rajma, paneer, salad, sandwich, dosa, idli, flatbread, naan, kebab, potato, biryani, rice, fried-rice, poha, porridge, chicken, dessert, roasted-veg, momos, pizza, burger, pav-bhaji, dhokla.

Return ONLY valid JSON:
{
  "recommendations": [
    {
      "id": "rec-1",
      "title": "Dish Name",
      "dishType": "curry",
      "culture": "${culture}",
      "mealType": "${timeOfDay}",
      "season": "${season}",
      "prepTime": "20m",
      "difficulty": "Easy",
      "servings": 2,
      "description": "Short description.",
      "ingredients": [
        { "name": "Ingredient Name", "amount": "quantity", "category": "Produce" }
      ],
      "steps": [
        "Step 1 instruction",
        "Step 2 instruction"
      ]
    }
  ]
}`;

        const { response, model } = await createChatCompletion({
          models: getTextModels(),
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.7,
        });

        const parsed = parseJsonResponse(response.choices?.[0]?.message?.content || '');
        const clean = normaliseRecipes(parsed.recommendations, { timeOfDay, season, culture });
        if (clean.length > 0) {
          const withPhotos = await attachRecipePhotos(clean);
          return res.status(200).json({
            success: true,
            source: 'groq-ai',
            model,
            data: withPhotos,
          });
        }
      } catch (err) {
        console.error('[Recommendations] Groq failed, using curated fallback:', err.message);
      }
    }

    const { selectCuratedRecipes } = await getCuratedRecipeEngine();
    const curated = selectCuratedRecipes({
      inventory: String(inventory)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      timeOfDay,
      season,
      culture,
    });
    const withPhotos = await attachRecipePhotos(curated);
    return res.status(200).json({
      success: true,
      source: 'curated-engine',
      data: withPhotos,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecommendations,
};
