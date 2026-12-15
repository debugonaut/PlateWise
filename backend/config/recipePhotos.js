const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Recipe photo fetcher.
 *
 * Looks for a matching open-licensed food photo on Openverse, caches it in
 * backend/cache/recipe-images, and returns a local URL plus credit details.
 * The frontend falls back to its built-in local photos when no match is found.
 */

const CACHE_DIR = path.join(__dirname, '..', 'cache', 'recipe-images');
const PUBLIC_PATH = '/api/recipe-images';
const USER_AGENT = 'PlateWise/1.0 (educational demo; contact: demo@platewise.app)';
const ALLOWED_LICENSES = 'cc0,pdm,by,by-sa';
const TOTAL_TIMEOUT_MS = 9000;
const QUERY_TIMEOUT_MS = 7000;
const IMAGE_TIMEOUT_MS = 6000;
const MIN_SCORE = 5;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'with', 'and', 'or', 'of', 'in', 'on', 'for', 'to', 'from',
  'fresh', 'quick', 'easy', 'spicy', 'tangy', 'hearty', 'simple', 'homemade',
  'style', 'best', 'delicious', 'crispy', 'roasted', 'sauteed', 'sautéed',
  'warm', 'hot', 'cold', 'classic', 'perfect', 'rich', 'creamy', 'smoky',
  'one', 'pot', 'pan', 'bowl', 'plate', 'recipe', 'indian', 'restaurant',
  'monsoon', 'summer', 'winter', 'spring', 'autumn', 'breakfast', 'lunch',
  'dinner', 'snack', 'medley', 'mix', 'combo', 'platter', 'special', 'festive',
  'royal', 'deluxe', 'street', 'homestyle', "chef's", 'chefs', 'medley',
  'green', 'red', 'yellow', 'white', 'black', 'mixed', 'extra', 'tangy',
]);

// Aromatic or garnish items. Prefer another ingredient for the search query.
const SECONDARY_INGREDIENTS = new Set([
  'cilantro', 'coriander', 'mint', 'parsley', 'garlic', 'ginger', 'chilli',
  'chili', 'lemon', 'lime', 'oil', 'salt', 'water', 'vinegar', 'sugar',
  'butter', 'ghee', 'cream', 'yogurt', 'curd',
]);

const INGREDIENT_PHRASES = [
  'green bell pepper', 'red bell pepper', 'yellow bell pepper',
  'bell pepper', 'green chilli', 'green chili', 'red chilli', 'red chili',
  'curry leaves', 'spring onion', 'olive oil', 'coconut milk', 'soy sauce',
  'peanut butter', 'basmati rice', 'kidney beans', 'black pepper',
  'green beans', 'sweet corn', 'sweet potato', 'cottage cheese',
];

const MEAT_WORDS = [
  'chicken', 'mutton', 'lamb', 'beef', 'pork', 'fish', 'prawn', 'shrimp',
  'bacon', 'ham', 'sausage', 'keema', 'meat', 'duck', 'crab', 'anchovy',
  'chorizo', 'salami', 'pepperoni', 'turkey', 'tuna', 'salmon', 'cod',
  'squid', 'goat', 'venison', 'steak', 'mince', 'kheema',
];

// Dish word used to build a short search query, with fallback synonyms.
const DISH_WORDS = [
  ['biryani', ['biryani']],
  ['pav bhaji', ['pav bhaji']],
  ['dhokla', ['dhokla']],
  ['idli', ['idli']],
  ['dosa', ['dosa']],
  ['uttapam', ['uttapam', 'dosa']],
  ['chilla', ['chilla', 'besan chilla']],
  ['cheela', ['chilla']],
  ['poha', ['poha']],
  ['kheer', ['kheer']],
  ['payasam', ['payasam', 'kheer']],
  ['halwa', ['halwa']],
  ['gulab jamun', ['gulab jamun']],
  ['kebab', ['kebab']],
  ['tikka', ['tikka', 'kebab']],
  ['momos', ['momos']],
  ['pizza', ['pizza']],
  ['burger', ['burger']],
  ['paratha', ['paratha']],
  ['roti', ['roti', 'chapati']],
  ['chapati', ['chapati']],
  ['naan', ['naan']],
  ['paneer', ['paneer curry', 'paneer']],
  ['sabzi', ['sabzi', 'vegetable curry']],
  ['bhaji', ['bhaji', 'sabzi']],
  ['poriyal', ['poriyal', 'sabzi']],
  ['thoran', ['thoran']],
  ['sukka', ['sukka', 'dry curry']],
  ['soup', ['soup']],
  ['shorba', ['soup', 'shorba']],
  ['rasam', ['rasam', 'soup']],
  ['pasta', ['pasta']],
  ['spaghetti', ['spaghetti', 'pasta']],
  ['penne', ['penne pasta']],
  ['macaroni', ['macaroni']],
  ['noodles', ['noodles']],
  ['ramen', ['ramen', 'noodles']],
  ['fried rice', ['fried rice']],
  ['pulao', ['pulao', 'rice']],
  ['rice', ['rice']],
  ['risotto', ['risotto']],
  ['salad', ['salad']],
  ['raita', ['raita']],
  ['sandwich', ['sandwich']],
  ['toast', ['toast', 'sandwich']],
  ['wrap', ['wrap']],
  ['dal', ['dal']],
  ['daal', ['dal']],
  ['tadka', ['dal tadka', 'dal']],
  ['sambar', ['sambar']],
  ['chole', ['chole']],
  ['chana', ['chana masala']],
  ['chickpea', ['chickpea curry']],
  ['rajma', ['rajma']],
  ['aloo', ['aloo curry', 'potato curry']],
  ['potato', ['potato curry']],
  ['egg', ['egg curry', 'omelette']],
  ['bhurji', ['egg bhurji']],
  ['omelette', ['omelette']],
  ['chicken', ['chicken curry']],
  ['curry', ['curry']],
  ['masala', ['curry', 'masala']],
  ['korma', ['korma']],
  ['kofta', ['kofta']],
  ['jalfrezi', ['jalfrezi']],
  ['stew', ['stew']],
];

const DISH_TYPE_QUERY = {
  sabzi: ['sabzi', 'vegetable curry'],
  bhindi: ['bhindi', 'okra curry'],
  curry: ['curry'],
  soup: ['soup'],
  pasta: ['pasta'],
  noodles: ['noodles'],
  egg: ['omelette', 'egg curry'],
  dal: ['dal'],
  chickpea: ['chickpea curry'],
  rajma: ['rajma'],
  paneer: ['paneer curry'],
  salad: ['salad'],
  sandwich: ['sandwich'],
  dosa: ['dosa'],
  idli: ['idli'],
  flatbread: ['paratha'],
  naan: ['naan'],
  kebab: ['kebab'],
  potato: ['potato curry'],
  biryani: ['biryani'],
  rice: ['rice'],
  'fried-rice': ['fried rice'],
  poha: ['poha'],
  porridge: ['porridge'],
  chicken: ['chicken curry'],
  dessert: ['halwa', 'indian sweet'],
  'roasted-veg': ['roasted vegetables'],
  momos: ['momos'],
  pizza: ['pizza'],
  burger: ['burger'],
  'pav-bhaji': ['pav bhaji'],
  dhokla: ['dhokla'],
};

const toWords = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

const contentWords = (title = '') =>
  toWords(title).filter((word) => word.length > 2 && !STOP_WORDS.has(word));

const hashKey = (title, dishType) =>
  crypto.createHash('sha1').update(`${title}|${dishType || ''}`.toLowerCase()).digest('hex').slice(0, 20);

const ensureCacheDir = () => {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
};

const licenseLabel = (code = '', version = '') => {
  if (code === 'cc0') return `CC0 ${version || '1.0'}`;
  if (code === 'pdm') return 'Public Domain';
  if (code === 'by') return `CC BY ${version || '4.0'}`;
  if (code === 'by-sa') return `CC BY-SA ${version || '4.0'}`;
  return code ? code.toUpperCase() : 'Open licence';
};

// Return the dish keyword that appears in the title (longest match first).
// If the recipe carries a dishType, the matching keyword wins.
const findDishEntry = (title = '', dishType = '') => {
  const padded = ` ${toWords(title).join(' ')} `;
  const type = String(dishType || '').toLowerCase().trim();
  const matches = DISH_WORDS.filter(([keyword]) => padded.includes(` ${keyword} `));
  if (matches.length === 0) return null;
  if (type) {
    const typeMatch = matches.find(
      ([keyword, synonyms]) => keyword === type || synonyms.includes(type)
    );
    if (typeMatch) return typeMatch;
  }
  return matches.sort((a, b) => b[0].length - a[0].length)[0];
};

// Split a recipe title into ingredient phrases and dish words, keeping order.
const extractIngredients = (title = '', dishEntry = null) => {
  const tokens = toWords(title);
  const dishWords = new Set();
  if (dishEntry) {
    dishEntry[0].split(' ').forEach((w) => dishWords.add(w));
  }
  const dishSynonymWords = new Set();
  if (dishEntry) {
    dishEntry[1].forEach((q) => q.split(' ').forEach((w) => dishSynonymWords.add(w)));
  }

  const ingredients = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const two = `${tokens[i]} ${tokens[i + 1] || ''}`.trim();
    if (INGREDIENT_PHRASES.includes(two)) {
      if (!ingredients.includes(two)) ingredients.push(two);
      i += 1;
      continue;
    }
    const word = tokens[i];
    if (!word || word.length <= 2) continue;
    if (STOP_WORDS.has(word) || dishWords.has(word) || dishSynonymWords.has(word)) continue;
    if (!ingredients.includes(word)) ingredients.push(word);
  }
  return ingredients;
};

const pickMainIngredient = (ingredients = []) => {
  if (ingredients.length === 0) return '';
  const primary = ingredients.find((item) => !SECONDARY_INGREDIENTS.has(item));
  return primary || ingredients[0];
};

const buildQueries = (title, dishType) => {
  const dishEntry = findDishEntry(title, dishType);
  const ingredients = extractIngredients(title, dishEntry);
  const main = pickMainIngredient(ingredients);
  const typeQueries = DISH_TYPE_QUERY[String(dishType || '').toLowerCase()] || [];

  // Dish terms to pair with the main ingredient, most specific first.
  const dishTerms = [];
  if (dishEntry) {
    dishTerms.push(dishEntry[0]); // the exact word from the title (paneer, sabzi, soup...)
    dishEntry[1].forEach((q) => dishTerms.push(q));
  }
  typeQueries.forEach((q) => dishTerms.push(q));

  const queries = [];
  const push = (q) => {
    const clean = q.replace(/\s+/g, ' ').trim();
    if (clean && !queries.includes(clean)) queries.push(clean);
  };

  if (main) {
    for (const term of dishTerms) {
      if (term !== main && !term.includes(main)) push(`${main} ${term}`);
    }
    const second = ingredients.find((item) => item !== main);
    if (second && !SECONDARY_INGREDIENTS.has(second)) push(`${main} ${second}`);
    const rest = ingredients.slice(0, 2).join(' ');
    if (rest) push(rest);
  }
  // Fallback to the cleaned title.
  push(toWords(title).slice(0, 5).join(' '));

  return queries.slice(0, 3);
};

const scoreResult = (result, recipeTokens, dishWords, allowedDishWords = new Set(), importantTokens = new Set()) => {
  const rawTitle = String(result.title || '');
  const lower = rawTitle.toLowerCase();
  const titleSentence = ` ${toWords(rawTitle).join(' ')} `;

  // Reject a photo whose title names a different dish family (for example a
  // soup photo for a roasted vegetable recipe).
  for (const [keyword, synonyms] of DISH_WORDS) {
    for (const phrase of [keyword, ...synonyms]) {
      if (!titleSentence.includes(` ${phrase} `)) continue;
      const words = phrase.split(' ');
      if (!words.every((word) => allowedDishWords.has(word))) return -1;
    }
  }

  // Only match against the photo title (not tags). Tags are often broad and
  // can match an unrelated photo such as a bento box.
  if (/-step\s*\d|step\s*\d|steps\b|collage|diagram|logo|poster|screenshot|map\b|bento\b/i.test(lower)) return -1;

  // Do not show meat photos for vegetarian recipes.
  const recipeHasMeat = recipeTokens.some((t) => MEAT_WORDS.includes(t));
  if (!recipeHasMeat && MEAT_WORDS.some((word) => lower.includes(word))) return -1;

  const width = Number(result.width) || 0;
  const height = Number(result.height) || 0;
  if (width && height) {
    if (width < 500 || height < 350) return -1;
    const ratio = width / height;
    if (ratio < 0.65 || ratio > 2.4) return -1;
  }

  const titleContentWords = toWords(rawTitle).filter(
    (word) => word.length > 2 && !STOP_WORDS.has(word) && !['jpg', 'jpeg', 'png'].includes(word)
  );
  const titleSet = new Set(titleContentWords);
  const matched = recipeTokens.filter((token) => titleSet.has(token));
  if (matched.length === 0) return -1;

  // The photo title must match a main ingredient or the dish type, not only a
  // garnish (for example "Cilantro Garlic Fries" for a capsicum sabzi).
  if (importantTokens.size > 0 && !matched.some((token) => importantTokens.has(token))) return -1;

  let score = matched.length * 3;
  if (matched.length === recipeTokens.length && recipeTokens.length > 0) score += 3;
  const dishMatched = dishWords.filter((w) => w.split(' ').every((part) => titleSet.has(part)));
  if (dishMatched.length > 0) score += 3;

  // Prefer photos whose title is fully explained by the recipe name
  // (for example "Mushroom Curry" over "Sag Mushroom Curry Plate").
  if (titleContentWords.length > 0 && titleContentWords.every((word) => recipeTokens.includes(word))) {
    score += 2;
  }

  // Prefer shorter, focused titles (less likely to be a random roundup).
  const titleLength = toWords(rawTitle).length;
  if (titleLength > 0 && titleLength <= 7) score += 1;
  if (titleLength > 14) score -= 2;

  return score;
};

const searchOpenverse = async (query, timeoutMs = QUERY_TIMEOUT_MS) => {
  const url =
    'https://api.openverse.org/v1/images/?q=' +
    encodeURIComponent(query) +
    '&page_size=15&license=' +
    ALLOWED_LICENSES +
    '&mature=false';

  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Openverse returned HTTP ${res.status}`);
  const json = await res.json();
  return Array.isArray(json.results) ? json.results : [];
};

const downloadImage = async (candidate, destBase, timeoutMs = IMAGE_TIMEOUT_MS) => {
  const urls = [candidate.thumbnail, candidate.url].filter(Boolean);
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(Math.max(800, timeoutMs)),
      });
      if (!res.ok) continue;
      const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!type.startsWith('image/') || type.includes('svg')) continue;
      const buffer = Buffer.from(await res.arrayBuffer());
      if (buffer.length < 3000 || buffer.length > 6 * 1024 * 1024) continue;

      const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
      const fileName = `${destBase}.${ext}`;
      fs.writeFileSync(path.join(CACHE_DIR, fileName), buffer);
      return fileName;
    } catch {
      // try the next URL
    }
  }
  return null;
};

const creditFromResult = (result) => ({
  author: String(result.creator || result.source || 'Openverse contributor').slice(0, 60),
  license: licenseLabel(result.license, result.license_version),
  licenseUrl: result.license_url || '',
  source: result.source || 'Openverse',
  sourceUrl: result.foreign_landing_url || '',
});

const findCached = (key) => {
  const metaPath = path.join(CACHE_DIR, `${key}.json`);
  if (!fs.existsSync(metaPath)) return null;
  try {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (!meta.file || !fs.existsSync(path.join(CACHE_DIR, meta.file))) return null;
    return meta;
  } catch {
    return null;
  }
};

/**
 * Find (or load from cache) one open-licensed dish photo.
 * Returns { image, imageCredit } or null.
 */
const resolveRecipePhoto = async (recipe) => {
  const title = String(recipe?.title || '').trim();
  if (!title) return null;

  const dishType = String(recipe?.dishType || '').toLowerCase().trim();
  const key = hashKey(title, dishType);

  const cached = findCached(key);
  if (cached) {
    return {
      image: `${PUBLIC_PATH}/${cached.file}`,
      imageCredit: cached.credit || creditFromResult(cached),
    };
  }

  const recipeTokens = contentWords(title);
  const dishEntry = findDishEntry(title, dishType);
  const dishWords = dishEntry ? dishEntry[1] : [];
  const allowedDishWords = new Set();
  toWords(title).forEach((word) => allowedDishWords.add(word));
  String(dishType || '')
    .split('-')
    .filter(Boolean)
    .forEach((word) => allowedDishWords.add(word));
  if (dishEntry) {
    [dishEntry[0], ...dishEntry[1]].forEach((phrase) =>
      phrase.split(' ').forEach((word) => allowedDishWords.add(word))
    );
  }
  (DISH_TYPE_QUERY[dishType] || []).forEach((phrase) =>
    phrase.split(' ').forEach((word) => allowedDishWords.add(word))
  );
  const ingredients = extractIngredients(title, dishEntry);
  const primary = pickMainIngredient(ingredients);
  const importantTokens = new Set([
    ...toWords(primary),
    ...(dishEntry ? toWords(dishEntry[0]) : []),
    ...toWords(String(dishType || '').replace(/-/g, ' ')),
  ]);
  const queries = buildQueries(title, dishType);
  if (queries.length === 0) return null;

  const deadline = Date.now() + TOTAL_TIMEOUT_MS;

  for (const query of queries) {
    const remaining = deadline - Date.now();
    if (remaining < 800) break;
    try {
      const results = await searchOpenverse(query, Math.min(QUERY_TIMEOUT_MS, remaining));
      const ranked = results
        .map((result) => ({
          result,
          score: scoreResult(result, recipeTokens, dishWords, allowedDishWords, importantTokens),
        }))
        .filter((item) => item.score >= MIN_SCORE)
        .sort((a, b) => b.score - a.score);

      for (const candidate of ranked.slice(0, 3)) {
        const downloadBudget = deadline - Date.now();
        if (downloadBudget < 500) break;
        ensureCacheDir();
        const fileName = await downloadImage(candidate.result, key, Math.min(IMAGE_TIMEOUT_MS, downloadBudget));
        if (!fileName) continue;
        const credit = creditFromResult(candidate.result);
        const meta = { file: fileName, title: candidate.result.title || title, credit, query, fetchedAt: new Date().toISOString() };
        try {
          fs.writeFileSync(path.join(CACHE_DIR, `${key}.json`), JSON.stringify(meta, null, 2));
        } catch {
          // still return the image even if metadata write fails
        }
        return {
          image: `${PUBLIC_PATH}/${fileName}`,
          imageCredit: credit,
        };
      }
    } catch (err) {
      // Network timeout or upstream error: try the next query, then fall back.
    }
  }

  return null;
};

/**
 * Attach fetched photos to a list of recipes in parallel.
 * Recipes without a match keep no image; the frontend uses its local photo.
 */
const attachRecipePhotos = async (recipes = []) => {
  if (!Array.isArray(recipes) || recipes.length === 0) return recipes;
  const photos = await Promise.all(
    recipes.map((recipe) => resolveRecipePhoto(recipe).catch(() => null))
  );
  return recipes.map((recipe, index) => {
    const photo = photos[index];
    if (!photo) return recipe;
    return { ...recipe, image: photo.image, imageCredit: photo.imageCredit };
  });
};

module.exports = {
  attachRecipePhotos,
  resolveRecipePhoto,
  buildQueries,
  // exposed for tests
  _internal: { contentWords, scoreResult, licenseLabel },
  CACHE_DIR,
};
