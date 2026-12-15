const { createChatCompletion, getVisionModels, parseJsonResponse } = require('../config/groq');

const VALID_CATEGORIES = [
  'Produce',
  'Dairy',
  'Proteins & Nuts',
  'Oils & Sauces',
  'Grains & Pulses',
  'Spices',
  'Frozen',
];

const CATEGORY_ALIASES = {
  produce: 'Produce',
  vegetable: 'Produce',
  vegetables: 'Produce',
  veggie: 'Produce',
  veggies: 'Produce',
  fruit: 'Produce',
  fruits: 'Produce',
  herb: 'Produce',
  herbs: 'Produce',
  greens: 'Produce',
  dairy: 'Dairy',
  egg: 'Dairy',
  eggs: 'Dairy',
  cheese: 'Dairy',
  'proteins & nuts': 'Proteins & Nuts',
  protein: 'Proteins & Nuts',
  proteins: 'Proteins & Nuts',
  meat: 'Proteins & Nuts',
  poultry: 'Proteins & Nuts',
  seafood: 'Proteins & Nuts',
  nuts: 'Proteins & Nuts',
  legumes: 'Grains & Pulses',
  legume: 'Grains & Pulses',
  grain: 'Grains & Pulses',
  grains: 'Grains & Pulses',
  pulse: 'Grains & Pulses',
  pulses: 'Grains & Pulses',
  pasta: 'Grains & Pulses',
  rice: 'Grains & Pulses',
  bread: 'Grains & Pulses',
  bakery: 'Grains & Pulses',
  'oils & sauces': 'Oils & Sauces',
  oil: 'Oils & Sauces',
  sauce: 'Oils & Sauces',
  sauces: 'Oils & Sauces',
  condiment: 'Oils & Sauces',
  spice: 'Spices',
  spices: 'Spices',
  seasoning: 'Spices',
  seasonings: 'Spices',
  frozen: 'Frozen',
};

const normaliseCategory = (raw) => {
  if (!raw) return 'Produce';
  const value = String(raw).trim();
  if (VALID_CATEGORIES.includes(value)) return value;
  return CATEGORY_ALIASES[value.toLowerCase()] || 'Produce';
};

const normaliseIngredients = (list = []) => {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item || typeof item.name !== 'string') continue;
    const name = item.name.trim().replace(/\s+/g, ' ');
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name,
      category: normaliseCategory(item.category),
      estimatedQuantity:
        item.estimatedQuantity === undefined || item.estimatedQuantity === null
          ? ''
          : String(item.estimatedQuantity).trim(),
    });
  }
  return out;
};

const VISION_PROMPT = `You are a culinary vision AI. Analyze this photo of a fridge, pantry, kitchen counter, or grocery haul.
Identify ALL visible food ingredients. Be specific. Do not list non-food items (plates, shelves, containers, hands).
Return ONLY valid JSON with no markdown fences and no extra text:
{
  "ingredients": [
    { "name": "Tomatoes", "category": "Produce", "estimatedQuantity": "4-5 medium" },
    { "name": "Eggs", "category": "Dairy", "estimatedQuantity": "~6" }
  ]
}
Categories to use (pick one): ${VALID_CATEGORIES.join(', ')}.
If no food is clearly visible, return {"ingredients": []}.`;

/**
 * POST /api/vision-scan
 * Accepts multipart file field "image" or JSON body { image: "data:image/..." }.
 */
const scanIngredients = async (req, res, next) => {
  try {
    let imageSource = null;
    if (req.file) {
      imageSource = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    } else if (req.body && req.body.image) {
      imageSource = req.body.image;
    }

    if (!imageSource) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error: Image file or base64 image string is required.',
      });
    }

    if (!imageSource.startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error: Image must be a base64 data URL (data:image/...).',
      });
    }

    try {
      const { response, model } = await createChatCompletion({
        models: getVisionModels(),
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: imageSource } },
              { type: 'text', text: VISION_PROMPT },
            ],
          },
        ],
        temperature: 0.2,
        max_tokens: 800,
      });

      const raw = response.choices?.[0]?.message?.content || '';
      const parsed = parseJsonResponse(raw);
      const data = normaliseIngredients(Array.isArray(parsed) ? parsed : parsed.ingredients);

      return res.status(200).json({
        success: true,
        source: 'groq-vision',
        model,
        detected: data.length > 0,
        data,
        message:
          data.length === 0
            ? 'No food items were clearly visible in that photo. Try a closer, brighter shot or add items manually.'
            : undefined,
      });
    } catch (err) {
      console.error('[Vision AI] Scan failed:', err.message);
      const status = err.status || err.statusCode;
      const message =
        status === 429
                      ? 'All Groq keys have reached their token limit. Try again later, or add more keys (GROQ_API_KEY_2, GROQ_API_KEY_3) in backend/.env and restart the server.'
          : 'The photo could not be analysed right now. Add items manually below or try again.';
      return res.status(200).json({
        success: false,
        source: 'vision-unavailable',
        detected: false,
        message,
        data: [],
      });
    }
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  scanIngredients,
};
