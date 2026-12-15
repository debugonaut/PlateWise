// Local dish photos for recipe cards.
// The photo is picked by dish type first (the model is asked for a dishType),
// then by dish keywords in the title and description. All images are stored in
// /public/recipes, so cards load fast and never show a random or stock photo.

const img = (type) => `/recipes/${type}.jpg`;

// Canonical dish type -> photo file. Used when the recipe carries a dishType.
const DISH_TYPE_IMAGE = {
  sabzi: img('sabzi'),
  bhindi: img('bhindi'),
  curry: img('curry'),
  soup: img('soup'),
  pasta: img('pasta'),
  noodles: img('noodles'),
  egg: img('egg'),
  dal: img('dal'),
  chickpea: img('chole'),
  rajma: img('rajma'),
  paneer: img('kadai-paneer'),
  salad: img('salad'),
  sandwich: img('sandwich'),
  dosa: img('dosa'),
  idli: img('idli'),
  flatbread: img('flatbread'),
  naan: img('naan'),
  kebab: img('kebab'),
  potato: img('aloo-masala'),
  biryani: img('biryani'),
  rice: img('rice'),
  'fried-rice': img('fried-rice'),
  poha: img('poha'),
  porridge: img('porridge'),
  chicken: img('chicken'),
  dessert: img('halwa'),
  'roasted-veg': img('roasted-veg'),
  momos: img('momos'),
  pizza: img('pizza'),
  burger: img('burger'),
  'pav-bhaji': img('pav-bhaji'),
  dhokla: img('dhokla'),
};

// Specific title/description keywords, checked in order.
const TITLE_RULES = [
  [['kebab', 'tikka', 'seekh', 'tandoori', 'kathi roll', 'shami'], img('kebab')],
  [['palak paneer', 'spinach paneer'], img('palak-paneer')],
  [['shahi paneer', 'paneer makhani', 'paneer butter masala'], img('shahi-paneer')],
  [['kadai paneer', 'karahi paneer', 'matar paneer', 'paneer'], img('kadai-paneer')],
  [['paratha', 'roti', 'chapati', 'flatbread', 'bhatura'], img('flatbread')],
  [['naan', 'kulcha'], img('naan')],
  [['gulab jamun'], img('gulab-jamun')],
  [['kheer', 'payasam', 'phirni'], img('kheer')],
  [['halwa', 'barfi', 'laddoo', 'laddu', 'modak', 'kulfi', 'jalebi', 'ras malai', 'ghevar', 'sweet', 'dessert'], img('halwa')],
  [['biryani'], img('biryani')],
  [['pav bhaji'], img('pav-bhaji')],
  [['dhokla'], img('dhokla')],
  [['idli'], img('idli')],
  [['dosa', 'uttapam', 'chilla', 'cheela', 'crepe'], img('dosa')],
  [['poha'], img('poha')],
  [['porridge', 'oats', 'oatmeal', 'upma'], img('porridge')],
  [['fried rice', 'risotto'], img('fried-rice')],
  [['rajma', 'kidney bean'], img('rajma')],
  [['chole', 'chana masala', 'chickpea', 'hummus', 'chana'], img('chole')],
  [['bhindi', 'okra', 'lady finger'], img('bhindi')],
  [['gobi', 'cauliflower'], img('sabzi')],
  [['dum aloo', 'kashmiri aloo'], img('dum-aloo')],
  [['aloo', 'potato', 'fries'], img('aloo-masala')],
  [['dal', 'daal', 'tadka', 'sambar', 'lentil', 'khichdi'], img('dal')],
  [['chicken', 'murgh', 'tandoori chicken'], img('chicken')],
  [['paneer'], img('kadai-paneer')],
  [['egg', 'bhurji', 'omelette', 'scramble', 'frittata', 'shakshuka', 'poached'], img('egg')],
  [['soup', 'shorba', 'broth', 'rasam', 'chowder'], img('soup')],
  [['pasta', 'spaghetti', 'penne', 'macaroni', 'carbonara', 'arrabbiata', 'alfredo', 'aglio'], img('pasta')],
  [['noodle', 'ramen', 'chow mein', 'pad thai', 'hakka', 'stir fry', 'stir-fry'], img('noodles')],
  [['salad', 'raita', 'slaw', 'kosambari'], img('salad')],
  [['sandwich', 'toast', 'wrap', 'taco', 'burrito', 'panini', 'roll'], img('sandwich')],
  [['pizza'], img('pizza')],
  [['burger'], img('burger')],
  [['momos', 'momo', 'dumpling'], img('momos')],
  [['ratatouille', 'roasted veg', 'roasted vegetable', 'grilled veg', 'confit', 'stuffed pepper', 'mediterranean', 'garden stew'], img('roasted-veg')],
  [['sabzi', 'bhaji', 'poriyal', 'thoran', 'sukka', 'stir-fried'], img('sabzi')],
  [['curry', 'masala', 'gravy', 'korma', 'kofta', 'jalfrezi', 'makhani', 'stew'], img('curry')],
  [['rice', 'pulao', 'jeera'], img('rice')],
];

const FALLBACK = img('sabzi');

const FALLBACK_IMAGE_POOL = [
  ...new Set([...Object.values(DISH_TYPE_IMAGE), ...TITLE_RULES.map(([, url]) => url), FALLBACK]),
];

/**
 * Pick the most accurate dish photo for a recipe.
 * Accepts a dishType chosen by the model, or falls back to title keywords.
 */
export function getAccurateRecipeImage(title = '', description = '', dishType = '') {
  const type = String(dishType || '').toLowerCase().trim();
  if (type && DISH_TYPE_IMAGE[type]) {
    // Refine broad types using the title (for example paneer -> palak paneer).
    const titleText = `${title}`.toLowerCase();
    if (type === 'paneer') {
      if (titleText.includes('kebab') || titleText.includes('tikka')) return img('kebab');
      for (const [keywords, url] of TITLE_RULES.slice(1, 4)) {
        if (keywords.some((keyword) => titleText.includes(keyword))) return url;
      }
    }
    if (type === 'dessert') {
      for (const [keywords, url] of TITLE_RULES) {
        if (!url.includes('kheer') && !url.includes('gulab') && !url.includes('halwa')) continue;
        if (keywords.some((keyword) => titleText.includes(keyword))) return url;
      }
    }
    return DISH_TYPE_IMAGE[type];
  }

  const text = `${title} ${description}`.toLowerCase();
  for (const [keywords, url] of TITLE_RULES) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return url;
    }
  }
  return FALLBACK;
}

/**
 * Return one photo per recipe in a grid, never repeating a photo.
 */
export function assignRecipeImages(recipes = []) {
  const used = new Set();

  return recipes.map((recipe) => {
    const ownImage =
      typeof recipe?.image === 'string' &&
      (recipe.image.startsWith('/recipes/') || recipe.image.startsWith('/api/recipe-images/'))
        ? recipe.image
        : null;
    const preferred = [
      ownImage,
      getAccurateRecipeImage(recipe?.title, recipe?.description, recipe?.dishType),
    ].filter(Boolean);

    const pick =
      preferred.find((url) => !used.has(url)) ||
      FALLBACK_IMAGE_POOL.find((url) => !used.has(url)) ||
      preferred[0] ||
      FALLBACK;

    used.add(pick);
    return pick;
  });
}
