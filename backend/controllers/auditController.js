const { getApiKeys, createChatCompletion, getTextModels, parseJsonResponse } = require('../config/groq');

// Salt and water are pantry staples assumed in every kitchen
const PANTRY_STAPLES = new Set(['salt', 'water']);
const isPantryStaple = (name = '') =>
  PANTRY_STAPLES.has(String(name).toLowerCase().trim());

const toName = (item) => (typeof item === 'string' ? item : item?.name || '');

/**
 * POST /api/audit-ingredients
 */
const auditIngredients = async (req, res, next) => {
  try {
    const { recipe, userInventory = [] } = req.body;
    const recipeIngredients = recipe.ingredients || [];
    const inventoryNames = userInventory
      .map((i) => toName(i).toLowerCase().trim())
      .filter(Boolean);

    const availableItems = [];
    const missingItems = [];

    recipeIngredients.forEach((item) => {
      const itemName = toName(item).toLowerCase().trim();
      const isAvailable =
        isPantryStaple(itemName) ||
        inventoryNames.some((inv) => inv.includes(itemName) || itemName.includes(inv));
      if (isAvailable) {
        availableItems.push(item);
      } else {
        missingItems.push(item);
      }
    });

    const matchPercentage =
      recipeIngredients.length === 0
        ? 0
        : Math.round((availableItems.length / recipeIngredients.length) * 100);

    const surplusItems = userInventory.filter((inv) => {
      const invName = toName(inv).toLowerCase().trim();
      if (!invName) return false;
      return !recipeIngredients.some((req) => {
        const reqName = toName(req).toLowerCase().trim();
        return reqName.includes(invName) || invName.includes(reqName);
      });
    });

    if (getApiKeys().length > 0 && missingItems.length > 0) {
      try {
        const prompt = `Recipe: ${recipe.title}
Missing: ${JSON.stringify(missingItems.map((m) => toName(m)))}
Surplus: ${JSON.stringify(surplusItems.map((s) => toName(s)))}
Return culinary advice in valid JSON:
{
  "substitutions": [
    { "missing": "Heavy Cream", "substitute": "3 tbsp Milk + 1 tsp Butter", "impact": "Maintains velvety texture." }
  ],
  "surplusAdvice": [
    { "surplusItem": "Extra Tomatoes", "action": "Blend into an instant side dip or tomato shorba." }
  ]
}`;

        const { response } = await createChatCompletion({
          models: getTextModels(),
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.5,
        });

        const parsed = parseJsonResponse(response.choices?.[0]?.message?.content || '');
        if (parsed.substitutions || parsed.surplusAdvice) {
          return res.status(200).json({
            success: true,
            data: {
              matchPercentage,
              availableItems,
              missingItems,
              substitutions: parsed.substitutions || [],
              surplusAdvice: parsed.surplusAdvice || [],
            },
          });
        }
      } catch (err) {
        console.error('[Audit] Groq failed, using fallback advice:', err.message);
      }
    }

    const fallbackSubstitutions = missingItems.map((item) => {
      const name = toName(item).toLowerCase();
      if (name.includes('cream')) {
        return { missing: item.name, substitute: 'Full-fat Milk + Butter or Cashew Paste', impact: 'Creamy texture without cream.' };
      }
      if (name.includes('butter') || name.includes('ghee')) {
        return { missing: item.name, substitute: 'Cooking Oil + tiny pinch of salt', impact: 'Clean heat transfer without dairy.' };
      }
      return { missing: item.name, substitute: 'Skip or use mild pantry spices', impact: 'Balanced taste.' };
    });

    const fallbackSurplus = surplusItems.slice(0, 2).map((item) => ({
      surplusItem: toName(item),
      action: 'Incorporate into a fresh side salad or save for tomorrow.',
    }));

    return res.status(200).json({
      success: true,
      data: {
        matchPercentage,
        availableItems,
        missingItems,
        substitutions: fallbackSubstitutions,
        surplusAdvice: fallbackSurplus,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  auditIngredients,
};
