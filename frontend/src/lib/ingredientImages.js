// Local ingredient thumbnails.
// Photos are stored in /public/ingredients so they load fast and work offline.
// Rules are matched in order, so put specific items before generic ones
// (for example "cherry tomato" before "tomato", "chana dal" before "chana").

const img = (id) => `/ingredients/${id}`;

const RULES = [
  // leaves and herbs (before generic onion / tomato / peas / clove)
  [['curry leav', 'kadi patta'], img('curry-leaves.png')],
  [['kasuri methi', 'dried fenugreek'], img('methi.jpg')],
  [['methi', 'fenugreek'], img('methi.jpg')],
  [['coriander powder', 'ground coriander', 'dhania powder'], img('ground-coriander.png')],
  [['coriander', 'cilantro', 'dhania'], img('cilantro.png')],
  [['mint', 'pudina'], img('mint.png')],
  [['parsley'], img('parsley.png')],
  [['spring onion', 'scallion', 'green onion'], img('spring-onion.png')],
  [['celery'], img('celery.png')],

  // tomato family
  [['cherry tomato'], img('cherry-tomato.png')],
  [['ketchup', 'tomato sauce'], img('ketchup.png')],
  [['sun dried tomato', 'sun-dried tomato'], img('tomato.png')],
  [['tomato', 'tamatar'], img('tomato.png')],

  // onion family
  [['red onion'], img('red-onion.png')],
  [['onion', 'pyaz'], img('onion.png')],

  // potato and roots
  [['sweet potato', 'shakarkandi'], img('sweet-potato.png')],
  [['potato', 'aloo'], img('potato.png')],
  [['carrot', 'gajar'], img('carrot.png')],
  [['beetroot', 'beet'], img('beetroot.png')],

  // peppers and chillies
  [['green chilli', 'green chili', 'hari mirch', 'jalapeno', 'jalepeno'], img('green-chilli.png')],
  [['red chilli flakes', 'chilli flakes', 'chili flakes', 'red pepper flakes'], img('chilli-flakes.png')],
  [['red chilli powder', 'red chili powder', 'lal mirch'], img('red-chilli-powder.png')],
  [['chilli powder', 'chili powder'], img('chilli-powder.png')],
  [['red chilli', 'red chili'], img('red-chilli.png')],
  [['yellow pepper'], img('yellow-pepper.png')],
  [['red bell pepper', 'red pepper', 'red capsicum'], img('red-pepper.png')],
  [['bell pepper', 'capsicum', 'shimla mirch', 'sweet pepper', 'green pepper'], img('green-pepper.png')],
  [['black pepper', 'kali mirch', 'peppercorn'], img('black-pepper.png')],
  [['cayenne'], img('cayenne.png')],
  [['paprika'], img('paprika.png')],

  // garlic, ginger and spices
  [['garlic', 'lahsun'], img('garlic.png')],
  [['ginger', 'adrak'], img('ginger.png')],
  [['hing', 'asafoetida'], img('hing.png')],
  [['chaat masala', 'chat masala'], img('chaat-masala.png')],
  [['garam masala'], img('garam-masala.png')],
  [['turmeric', 'haldi'], img('turmeric.png')],
  [['cumin powder', 'ground cumin'], img('ground-cumin.png')],
  [['cumin', 'jeera'], img('cumin-seeds.png')],
  [['mustard seed', 'rai', 'sarson'], img('mustard-seeds.png')],
  [['cardamom', 'elaichi'], img('cardamom.png')],
  [['cinnamon', 'dalchini'], img('cinnamon.png')],
  [['cloves', 'laung'], img('cloves.png')],
  [['bay leaf', 'bay leaves', 'tej patta'], img('bay-leaves.png')],
  [['oregano', 'mixed herbs'], img('oregano.png')],
  [['curry powder'], img('curry-powder.png')],
  [['sesame', 'til'], img('sesame-seeds.png')],

  // vegetables
  [['cauliflower', 'gobi'], img('cauliflower.jpg')],
  [['cabbage', 'patta gobi'], img('cabbage.png')],
  [['broccoli'], img('broccoli.png')],
  [['spinach', 'palak'], img('spinach.png')],
  [['lettuce', 'salad greens', 'romaine'], img('lettuce.png')],
  [['green bean', 'french bean', 'haricot', 'lobia'], img('green-beans.png')],
  [['pea', 'matar'], img('peas.png')],
  [['sweetcorn', 'sweet corn', 'corn'], img('sweetcorn.png')],
  [['cucumber', 'kheera'], img('cucumber.png')],
  [['eggplant', 'aubergine', 'brinjal', 'baingan'], img('aubergine.png')],
  [['mushroom', 'cremini'], img('mushroom.png')],
  [['zucchini', 'courgette'], img('zucchini.png')],
  [['lemon', 'nimbu'], img('lemon.png')],
  [['lime'], img('lime.png')],

  // pulses (specific before generic)
  [['moong dal', 'mung dal', 'yellow moong', 'split moong'], img('moong-dal.jpg')],
  [['toor dal', 'arhar dal', 'toor', 'pigeon pea'], img('toor-dal.png')],
  [['chana dal', 'bengal gram'], img('chana-dal.jpg')],
  [['urad dal', 'urad', 'black gram'], img('urad-dal.png')],
  [['masoor', 'red lentil'], img('red-lentils.png')],
  [['brown lentil'], img('brown-lentils.png')],
  [['split pea'], img('split-peas.png')],
  [['lentil', 'dal', 'daal'], img('lentils.png')],
  [['chickpea', 'chole', 'chana', 'garbanzo'], img('chickpeas.png')],
  [['kidney bean', 'rajma'], img('kidney-beans.png')],
  [['black bean'], img('black-beans.png')],
  [['bean'], img('kidney-beans.png')],

  // grains, flour and pasta
  [['rice noodle', 'rice vermicelli'], img('rice-noodles.png')],
  [['egg noodle'], img('egg-noodles.png')],
  [['noodle', 'maggi', 'ramen'], img('noodles.png')],
  [['spaghetti'], img('spaghetti.png')],
  [['macaroni'], img('macaroni.png')],
  [['pasta', 'penne', 'fusilli', 'rigate'], img('penne.png')],
  [['poha', 'flattened rice', 'aval'], img('poha.png')],
  [['basmati'], img('basmati-rice.png')],
  [['rice', 'chawal'], img('rice.png')],
  [['whole wheat', 'wheat flour', 'atta'], img('whole-wheat-flour.png')],
  [['all purpose flour', 'all-purpose flour', 'maida', 'plain flour'], img('plain-flour.png')],
  [['besan', 'gram flour', 'chickpea flour'], img('besan.png')],
  [['semolina', 'rava', 'sooji'], img('semolina.png')],
  [['corn flour', 'cornflour', 'cornstarch'], img('corn-flour.png')],
  [['oats', 'oatmeal'], img('rolled-oats.png')],
  [['bread', 'pav', 'bun'], img('bread.png')],

  // dairy
  [['paneer', 'cottage cheese'], img('paneer.png')],
  [['mozzarella'], img('mozzarella.png')],
  [['cream cheese'], img('cream-cheese.png')],
  [['sour cream'], img('sour-cream.png')],
  [['coconut milk', 'coconut cream'], img('coconut-milk.png')],
  [['heavy cream', 'whipping cream', 'fresh cream', 'malai'], img('heavy-cream.png')],
  [['cheddar', 'cheese'], img('cheddar-cheese.png')],
  [['ghee', 'clarified butter'], img('ghee.png')],
  [['butter'], img('butter.png')],
  [['yogurt', 'yoghurt', 'curd', 'dahi'], img('yogurt.png')],
  [['tofu', 'bean curd'], img('tofu.png')],
  [['milk', 'doodh'], img('milk.png')],

  // proteins and nuts
  [['peanut', 'groundnut', 'moongphali'], img('peanuts.png')],
  [['cashew', 'kaju'], img('cashews.png')],
  [['almond', 'badam'], img('almonds.png')],
  [['walnut'], img('walnuts.png')],
  [['chicken', 'murgh'], img('chicken.png')],
  [['bacon'], img('bacon.png')],
  [['egg', 'anda'], img('eggs.png')],

  // oils, sauces and pantry basics
  [['olive oil'], img('olive-oil.png')],
  [['soy sauce', 'soya sauce'], img('soy-sauce.png')],
  [['chilli sauce', 'chili sauce', 'sriracha', 'schezwan'], img('chilli-sauce.png')],
  [['mayonnaise', 'mayo'], img('mayonnaise.png')],
  [['vinegar', 'sirka'], img('vinegar.png')],
  [['tamarind', 'imli'], img('tamarind.png')],
  [['honey'], img('honey.png')],
  [['sugar'], img('sugar.png')],
  [['oil'], img('vegetable-oil.png')],
  [['salt', 'namak'], img('salt.png')],
  [['water'], img('water.png')],
];

const PLACEHOLDER = '/ingredients/placeholder.svg';

export function getIngredientImage(name = '') {
  const text = String(name).toLowerCase().trim();
  if (!text) return PLACEHOLDER;
  for (const [keywords, url] of RULES) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return url;
    }
  }
  return PLACEHOLDER;
}
