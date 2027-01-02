// Builds the weekly diet plan only from foods the person said they like.
import { JUICE_GOALS } from './juices.js';
import { MORNING_DRINKS, HERB_TEAS, SMOOTHIES, FOOD, FOODS, allowed, suggestable, addUp, scaled, calories, isRice, SPOONS, cookable } from './foods.js';
import { MORE_DISHES, MORE_SIMPLE } from './morefoods.js';
import { NEW_DISHES, NEW_FRUITS } from './newfoods.js';
import { clash } from './care.js';

// The four meals the person picks food for. They share what is left of the day after the fixed meal before bed.
export const SLOTS = {
  breakfast: { name: 'Breakfast', title: 'Healthy breakfast', icon: '🌅', color: 'c-yel', share: 0.27 },
  lunch: { name: 'Lunch', title: 'Filling lunch', icon: '☀️', color: 'c-sun', share: 0.34 },
  snack: { name: 'Snack', title: 'Tasty snack', icon: '🍎', color: 'c-cor', share: 0.13 },
  dinner: { name: 'Dinner', title: 'Light dinner', icon: '🌙', color: 'c-lav', share: 0.26 },
};
// Everything of one day, in order. Detox water has almost no calories, so it has no share.
export const PARTS = { morning: { name: 'Detox water', title: 'Detox your body', icon: '🍵', color: 'c-mint' }, ...SLOTS, bed: { name: 'Before bed', title: 'Sleep well', icon: '🛌', color: 'c-sky' } };
// The meal before bed. The helper always takes haldi milk, almonds and walnuts. Soya milk or kiwi is there for people without milk.
export function nightFood(target, ok) {
  const much = target >= 1800 ? 1 : 0.5;
  return [{ id: ['haldimilk', 'soymilk', 'kiwi'].find(ok), qty: 1 }, { id: 'almonds', qty: much }, { id: 'walnuts', qty: much }].filter((i) => i.id && ok(i.id));
}
// Other small things for the night: foods with their amount and one line why. The second amount is for a smaller day.
const SLEEP = [
  { name: 'Chamomile tea and almonds', items: [['chamomiletea', 1, 1], ['almonds', 1, 0.5]], why: 'Better sleep in some studies' },
  { name: 'Chamomile tea and walnuts', items: [['chamomiletea', 1, 1], ['walnuts', 1, 0.5]], why: 'Warm, with some melatonin' },
  { name: 'Kiwi', items: [['kiwi', 2, 2]], why: 'Helped people sleep in a small study' },
  { name: 'Warm milk and dates', items: [['warmmilk', 1, 1], ['dates', 1, 0.5]], why: 'Sweet, no added sugar' },
  { name: 'Banana and pumpkin seeds', items: [['banana', 1, 1], ['pumpkinseeds', 1, 0.5]], why: 'A lot of magnesium' },
  { name: 'Hot milk with walnuts', items: [['milkwalnut', 1, 0]], why: 'Walnuts have some melatonin' },
  { name: 'Warm milk and banana', items: [['warmmilk', 1, 0], ['banana', 0.5, 0]], why: 'Soft and filling' },
  { name: 'Milk and makhana', items: [['warmmilk', 1, 1], ['makhana', 0.5, 0.25]], why: 'Light and crunchy' },
  { name: 'Ragi milk porridge', items: [['ragimilk', 0.5, 0.5]], why: 'When you are still hungry' },
  { name: 'Saunf water and almonds', items: [['saunfwater', 1, 1], ['almonds', 1, 0.5]], why: 'Light on the stomach' },
];
export function nightIdeas(plan, ok) {
  const max = nightKcal(plan);
  const own = plan.night || [];
  const usual = own.length ? [{ name: own.map((i, n) => (n ? FOOD[i.id].name.toLowerCase() : FOOD[i.id].name)).join(', '), items: own, why: FOOD[own[0].id].flags.includes('milk') ? 'Warm, without caffeine' : 'Light, without caffeine' }] : [];
  const more = SLEEP.map((s) => ({ ...s, items: s.items.map(([id, big, small]) => ({ id, qty: plan.target >= 1800 ? big : small })) }));
  return [...usual, ...more].map((s) => ({ ...s, kcal: mealTotal(s.items).kcal }))
    .filter((s, n, all) => s.items.every((i) => i.qty > 0 && ok(i.id)) && s.kcal <= max + 1 && all.findIndex((x) => x.name === s.name) === n);
}
const nightKcal = (plan) => Math.ceil(mealTotal(plan.night || []).kcal / 10) * 10;

const BREAKFAST = [
  ['paneerchilla'], ['paneerchilla', 'curd'], ['adai', 'coconutchutney'], ['adai', 'curd'], ['soyapoha'], ['tofusandwich'], ['soyabhurji', 'roti'], ['kalachanachaat', 'curd'], ['eggwhiteomelette', 'bread'],
  ['pohabowl'], ['upma'], ['daliyaveg'], ['daliyamilk'], ['soyasaute', 'roti'], ['oatsmilk'], ['oatsmasala'], ['idli', 'sambar'], ['idli', 'coconutchutney'], ['dosa', 'sambar'], ['dosa', 'coconutchutney'],
  ['ragidosa', 'coconutchutney'], ['besanchilla', 'curd'], ['besanchilla'], ['moongchilla', 'curd'], ['moongchilla'], ['vegsandwich'], ['paneersandwich'],
  ['eggsandwich'], ['chickensandwich'], ['omelette', 'bread'], ['eggbhurji', 'roti'], ['boiledegg', 'bread'], ['paneerbhurji', 'roti'], ['tofubhurji', 'roti'],
  ['tofubhurji', 'bread'], ['paneerparatha', 'curd'], ['alooparatha', 'curd'], ['sproutschaat', 'bread'],
  ['thepla', 'curd'], ['thepla'], ['missiroti', 'curd'], ['missiroti', 'greekcurd'], ['sattudrink', 'banana'], ['uttapam', 'sambar'], ['uttapam', 'coconutchutney'], ['paratha', 'curd'],
  ['pesarattu', 'coconutchutney'], ['pesarattu'], ['sujichilla', 'curd'], ['gobiparatha', 'curd'], ['mooliparatha', 'curd'], ['methiparatha', 'curd'], ['sattuparatha', 'curd'], ['dalparatha', 'curd'], ['pongal', 'sambar'], ['ravadosa', 'coconutchutney'], ['paneerdosa', 'sambar'], ['appam', 'vegstew'], ['thalipeeth', 'curd'], ['sabudanakhichdi'], ['breadupma'], ['breadomelette'], ['ravaidli', 'sambar'], ['ravaidli', 'coconutchutney'], ['ragiidli', 'sambar'], ['ragiidli', 'coconutchutney'], ['vegseviyan'], ['vegappe', 'coconutchutney'], ['eggparatha', 'curd'], ['eggparatha'],
  ['kachchasandwich', 'boiledegg'], ['dietsandwich'], ['dahisandwich'], ['sproutssandwich'], ['chanasandwich'], ['rajmasandwich'], ['moongsandwich'], ['paneerproteinsandwich'], ['bananapbsandwich'], ['mushroomsandwich'], ['cornsandwich'], ['palakcornsandwich'], ['paneertikkasandwich'], ['paneerbhurjisandwich'], ['soyakeemasandwich'], ['soyaparatha', 'curd'], ['tofuparatha'], ['proteinpancake'], ['peanutoats'], ['rajgiraporridge'], ['besantoast'], ['eggbhurjisandwich'], ['chickentikkasandwich'],
  ['moongidli', 'sambar'], ['moongdhokla'], ['moongappe', 'coconutchutney'], ['moonguttapam', 'coconutchutney'], ['moongparatha', 'curd'], ['sproutspoha'], ['soyaupma'], ['quinoaupma'], ['eggdosa', 'sambar'], ['palakomelette', 'bread'], ['paneeromelette'], ['eggwhitebhurji', 'roti'],
  ...['vegchilla', 'palakchilla', 'methichilla', 'tomatochilla', 'laukichilla', 'oatschilla', 'beetchilla', 'mushroomchilla', 'mixdalchilla', 'sproutschilla', 'masoorchilla', 'sattuchilla', 'ragichilla', 'jowarchilla', 'quinoachilla'].map((id) => [id, 'curd']), ['paneermoongchilla'], ['soyachilla'],
  ['sattubananashake', 'sproutschaat'], ['oatsbananashake', 'sproutschaat'], ['soyabananashake', 'sproutschaat'], ['sattubananashake', 'boiledegg'], ['oatsbananashake', 'boiledegg'],
];
const BREAKFAST_SIDES = ['milk', 'soymilk', 'boiledegg', 'banana', 'papaya', 'apple', 'guava', 'orange', 'almonds', 'greekcurd'];
// Lunch is the bigger meal, dinner the lighter one. They have different dishes.
const MAINS = {
  lunch: ['toordal', 'chanadaltadka', 'uraddal', 'rajmacurry', 'chole', 'lobiacurry', 'panchmel', 'kulthidal', 'matkiusal', 'kalachanacurry', 'ghugni', 'kadhi', 'gattecurry', 'besanshimla', 'matarpaneer', 'kadaipaneer', 'soyacurry', 'soyamatar', 'soyasaute', 'soyaboiled', 'eggcurry', 'chickencurry', 'fishcurry', 'prawnmasala', 'muttoncurry', 'moongdalfry', 'moongcurry', 'mixsproutsusal', 'moongsprouts', 'gujaratikadhi', 'rajasthanikadhi', 'palakkadhi', 'methikadhi', 'matartofu', 'aloosoya', 'kadaichicken', 'rohucurry', 'crabcurry', 'valusal', 'bhattdal', 'threebeans', 'moringadal', 'chaapmasala', 'saaggosht', 'keemamatar', 'katlacurry', 'mathicurry', 'clamsukka'],
  dinner: ['moongdalbowl', 'masoordal', 'dalpalak', 'laukichana', 'sabutmoong', 'dalmethi', 'soyakeema', 'paneerbhurji', 'palakpaneer', 'paneertikka', 'palaksoya', 'soyabhurji', 'soyasaute', 'soyaboiled', 'tofusabzi', 'tofubhurji', 'pitla', 'eggbhurji', 'chickentikka', 'grilledchicken', 'fishtawa', 'palakmoong', 'laukimoong', 'drymoongdal', 'paneerpepper', 'tawapaneer', 'palaktofu', 'tofutikka', 'soyatikka', 'eggwhitebhurji', 'tawachicken', 'lemonpepperchicken', 'hariyalichicken', 'grilledfish', 'steamedfish', 'garlicprawns', 'tandoorichaap', 'palakchaap', 'pithla', 'eggveggies', 'chickenlegs', 'chickenbroccoli', 'chickensukka', 'muttonboti', 'pomfrettawa', 'surmaitawa', 'rawastikka', 'basalemon', 'tilapiatawa'],
};
const SABZI = {
  lunch: ['aloomatar', 'bhindi', 'aloogobi', 'gobimatar', 'baingan', 'alooshimla', 'gajarmatar', 'beansaloo', 'matarmushroom', 'aloopalak', 'karela', 'kathalsabzi', 'arbisabzi', 'sevtamatar', 'aloocurry', 'sarsonsaag', 'kachakela', 'gobimasala', 'jeeraaloo', 'aloobaingan', 'gawarphali', 'semsabzi', 'kamalkakdi', 'suransabzi', 'beansporiyal', 'mushroommasala', 'sahjan', 'aloobhindi', 'sukhialoo', 'aloopattagobi', 'alooparwal', 'aloomushroom'],
  dinner: ['laukisabzi', 'torisabzi', 'mixsabzi', 'palaksabzi', 'methisabzi', 'pattagobi', 'tindasabzi', 'kaddusabzi', 'parwalsabzi', 'aloomethi', 'moolisabzi', 'lalsaag', 'bathuasaag', 'cabbageporiyal', 'babycornmasala'],
};
const WHOLE = {
  lunch: ['khichdi', 'palakkhichdi', 'masalakhichdi', 'soyakhichdi', 'bajrakhichdi', 'daliyakhichdi', 'daliyaveg', 'vegpulao', 'soyapulao', 'curdrice', 'lemonrice', 'daldhokli', 'rajmarice', 'chickenpulao', 'matarpulao', 'bisibele', 'tomatorice', 'tehri', 'chilkakhichdi', 'sabutkhichdi', 'toorkhichdi', 'masoorkhichdi', 'mixdalkhichdi', 'sproutskhichdi', 'paneerkhichdi', 'brownricekhichdi', 'methikhichdi', 'bengalikhichdi', 'quinoapulao', 'chickenricebowl', 'tofufriedrice', 'lentilpastabowl', 'fishbiryani', 'prawnbiryani'],
  dinner: ['khichdi', 'palakkhichdi', 'masalakhichdi', 'soyakhichdi', 'bajrakhichdi', 'daliyakhichdi', 'daliyaveg', 'chilkakhichdi', 'laukikhichdi', 'oatskhichdi', 'quinoakhichdi', 'jowarkhichdi', 'mixdalkhichdi'],
};
// A roll is a whole meal by itself, without roti or rice.
const ROLLS = { lunch: ['soyaroll'], dinner: ['paneerroll', 'eggroll'] };
const LIGHT = { lunch: [], dinner: ['ragisoup', 'vegbasket', 'moongsoup', 'soup', 'tomatosoup', 'lemoncoriandersoup'] };
const CHILLA = ['besanchilla', 'moongchilla'];
// Roti and rice are there in every lunch and dinner, also when they were not ticked as liked.
const GRAINS = ['roti', 'rice', 'rotighee', 'jeerarice', 'bajraroti', 'jowarroti', 'makkiroti', 'missiroti', 'proteinroti', 'brownrice'];
// Small healthy foods that go with a meal. They are not a meal by themselves.
const EXTRAS = ['milkwalnut', 'warmmilk', 'haldimilk', 'flax', 'chia', 'pumpkinseeds', 'sunflowerseeds', 'til', 'raisins', 'amla', ...MORNING_DRINKS];
const SNACKS = [['roastedchana'], ['sattudrink'], ['makhana'], ['sproutschaat'], ['kalachanachaat'], ['apple', 'almonds'], ['banana', 'peanuts'], ['guava', 'peanuts'], ['curd', 'papaya'], ['greekcurd', 'apple'],
  ['buttermilk', 'roastedchana'], ['boiledegg', 'orange'], ['peanuts'], ['milk', 'banana'], ['soymilk', 'banana'], ['papaya', 'almonds'], ['paneertikka'], ['dhokla', 'buttermilk'], ['banana'], ['apple'], ['guava'],
  ['chanasalad'], ['fruitbowl', 'almonds'], ['pear', 'peanuts'], ['pomegranate', 'curd'], ['grapes', 'roastedchana'], ['soyabhel'], ['matarchaat'], ['seedmix'], ['sattumilk'], ['peanutchaat'], ['sproutsbhel'], ['moongtikki'], ['hummus'], ['edamame'], ['soyanuts'], ['eggchaat'], ['sproutssalad'], ['kalachanasalad'], ['proteinbar']];
// Cool drinks, one glass at a time.
const COOLERS = ['beetcarrotjuice', 'kokumsharbat', 'belsharbat', 'aampanna'];

// 50 g of dry soya chunks is enough for one meal.
const PLAIN_SOYA = ['soyaboiled', 'soyasaute'];
// The most of a food that people usually eat in one meal, like 1 bowl of dal. The app never suggests more. The person can still take more.
// Only a very big meal, `kcal` over 700, gets larger portions.
export function usual(food, kcal = 0) {
  const big = kcal > 700;
  if (food.usual) return food.usual;
  if (['roti', 'rotighee', 'bajraroti', 'jowarroti', 'makkiroti', 'missiroti', 'proteinroti', 'idli', 'ragiidli'].includes(food.id)) return big ? 6 : 4;
  if (['sattudrink', 'milk', 'soymilk', 'greekcurd', 'buttermilk', 'almonds', 'peanuts', 'walnuts', 'coconutchutney', ...SMOOTHIES, ...COOLERS].includes(food.id)) return 1;
  const [lo, hi, step] = range(food);
  // A heavy piece or plate, like a stuffed paratha or a biryani: about 450 calories of it
  if (food.kcal > 205 && (food.portion || (step < 1 && !needsBread(food.id) && !WITH.includes(food.id)))) return Math.max(lo, Math.min(step === 1 ? hi : 1.5, Math.round(450 / food.kcal / (step === 1 ? 1 : 0.5)) * (step === 1 ? 1 : 0.5)));
  if (step === 1) return Math.min(hi, 3);
  return (needsBread(food.id) || WITH.includes(food.id) ? 1 : 1.5) + (big ? 0.5 : 0);
}
// How much of a food the app's own plans use: smallest, largest, step.
function limits(food, kcal) {
  const [lo, hi, step] = range(food);
  return [lo, Math.max(lo, Math.min(hi, usual(food, kcal))), step];
}
function range(food) {
  if (food.portion) return food.portion;
  if (PLAIN_SOYA.includes(food.id)) return [0.5, 1.25, 0.25];
  if (['roti', 'rotighee', 'bajraroti', 'jowarroti', 'makkiroti', 'missiroti', 'proteinroti', 'thepla'].includes(food.id)) return [1, 5, 1];
  if (['idli', 'ragiidli'].includes(food.id)) return [2, 6, 1];
  if (['bread', 'dosa', 'adai', 'paneerchilla', 'ragidosa', 'besanchilla', 'moongchilla', 'dhokla', 'uttapam', 'pesarattu', 'ravaidli'].includes(food.id)) return [1, 4, 1];
  if (['vegsandwich', 'paneersandwich', 'eggsandwich', 'chickensandwich', 'paneerparatha', 'alooparatha', 'tofusandwich', 'paratha', 'boiledegg', 'sattudrink', 'eggparatha', 'paneerroll', 'soyaroll', 'eggroll', 'chikki', 'dryfruitladdu'].includes(food.id)) return [1, 2, 1];
  if (food.id === 'salad') return [1, 1, 1];
  if (['coconutchutney', 'banana', 'apple', 'orange', 'guava', 'papaya', 'milk', 'soymilk', 'almonds', 'peanuts', 'buttermilk', 'greekcurd', 'walnuts', 'dates', 'flax', 'chia', 'pumpkinseeds', 'sunflowerseeds', 'til', 'raisins', 'amla', 'sweetpotato', 'lemonwater', 'pomegranate', 'pear', 'grapes', ...COOLERS].includes(food.id)) return [1, 2, 1];
  if (['omelette', 'eggwhiteomelette'].includes(food.id)) return [1, 1, 1];
  return [0.5, 2, 0.25];
}

// Protein dishes, khichdi and daliya are always offered in their meal. Diet and allergies still decide. Snacks always show everything.
const ALWAYS = {
  breakfast: ['soyaboiled', 'soyasaute', 'daliyaveg', 'daliyamilk', 'soyabhurji', 'sproutschaat', 'kalachanachaat', 'soyapoha', 'tofusandwich', 'besanchilla', 'moongchilla', 'adai', 'paneersandwich', 'sattudrink', 'tofubhurji', 'paneerchilla', 'paneerbhurji', 'eggwhiteomelette', 'omelette', 'eggbhurji', 'boiledegg', 'pesarattu', 'eggparatha', ...SMOOTHIES],
  lunch: ['khichdi', 'daliyakhichdi', 'daliyaveg', 'soyaboiled', 'soyasaute', 'soyacurry', 'soyamatar', 'soyapulao', 'chole', 'matarpaneer', 'rajmacurry', 'toordal', 'rajmarice', 'soyaroll', 'chickenwrap'],
  snack: [],
  dinner: ['khichdi', 'daliyakhichdi', 'daliyaveg', 'soyaboiled', 'soyasaute', 'soyabhurji', 'palaksoya', 'tofusabzi', 'dalpalak', 'moongdalbowl', 'palakpaneer', 'boiledegg', 'paneerroll', 'eggroll'],
};
// Milk before bed and a few nuts.
const NIGHT = ['warmmilk', 'milkwalnut', 'haldimilk', 'almonds', 'walnuts'];
// One glass or cup in a meal is enough.
const DRINKS = ['buttermilk', 'chai', 'chainosugar', 'coffee', 'blackcoffee', 'greentea', 'chamomiletea', 'coconutwater', 'nimbupani', ...COOLERS];
// Protein foods give 4.2 g or more in every 100 calories.
export const highProtein = (food) => food.protein >= 2 && food.protein / food.kcal >= 0.042;
const density = (food) => food.protein / Math.max(food.kcal, 1);

const lean = (ids) => { const t = mealTotal(ids.map((id) => ({ id, qty: 1 }))); return t.protein / Math.max(t.kcal, 1); };
const pick = (list, random) => list[Math.floor(random() * list.length)];

// Tries every sensible amount and keeps the one closest to the calories, with enough protein.
// Never goes over the calories.
export function fit(ids, kcal, protein) {
  let best = null;
  const foods = ids.map((id) => FOOD[id]);
  const walk = (i, qty, energy, prot, odd) => {
    if (i === foods.length) {
      const miss = Math.abs(energy - kcal) / kcal;
      const short = Math.max(0, protein - prot) / Math.max(protein, 1);
      const cost = miss * 3 + short * 0.9 + odd * 0.05;
      if (!best || cost < best.cost) best = { cost, items: ids.map((id, k) => ({ id, qty: qty[k] })) };
      return;
    }
    const [lo, hi, step] = limits(foods[i], kcal);
    for (let q = lo; q <= hi + 1e-9; q += step) {
      const more = calories(foods[i], q);
      if (energy + more > kcal + 0.5) break;
      walk(i + 1, [...qty, q], energy + more, prot + foods[i].protein * q, odd + Math.abs(q - 1));
    }
  };
  walk(0, [], 0, 0, 0);
  return best;
}

// Where the protein of a dish comes from. A good day takes it from different places: dal, beans, curd or paneer, and soya now and then.
export const isSoya = (id) => { const f = FOOD[id]; return !!f && (/^soy/.test(id) || f.tags.some((t) => ['soya', 'tofu'].includes(t))); };
const SOURCES = [['meat', ['chicken', 'fish', 'prawn', 'mutton']], ['egg', ['egg']], ['paneer', ['paneer']], ['beans', ['rajma', 'chana', 'sprouts']], ['dal', ['dal']], ['besan', ['besan']]];
export const sourceOf = (id) => (isSoya(id) ? 'soya' : SOURCES.find(([, tags]) => FOOD[id]?.tags.some((t) => tags.includes(t)))?.[0] || null);
const sources = (ids) => new Set(ids.map(sourceOf).filter(Boolean));

// The protein is spread over the whole day. The rest is in the milk and nuts before bed.
const PROTEIN = { breakfast: 0.25, lunch: 0.31, snack: 0.14, dinner: 0.25 };
// `avoid` are the dishes of today, `older` the ones of the last days, `had` the protein sources of today and `last` those of yesterday. Without `soya` he takes none.
export function buildMeal(slot, profile, plan, { random = Math.random, avoid = [], older = [], had = [...sources(avoid)], last = [], soya = !had.includes('soya'), wantNonVeg = false, extra = 0 } = {}) {
  const chosen = profile.menu?.[slot]?.add || [];
  const hidden = profile.menu?.[slot]?.hide || [];
  const free = (id) => soya || !isSoya(id);
  const ok = (id) => free(id) && !hidden.includes(id) && (suggestable(FOOD[id], profile) || (chosen.includes(id) && allowed(FOOD[id], profile) && !(profile.dislikes || []).includes(id)));
  const only = (ids) => ids.filter(ok);
  const kcal = mealCalories(slot, plan);
  const protein = plan.macros.protein * PROTEIN[slot] + extra; // `extra` is what the meals before did not reach
  // 0 when a normal plate has enough protein, 1 when nearly a third of the energy has to be protein (losing fast, toned, muscle).
  const keen = Math.min(1, Math.max(0, ((plan.macros.protein * 4) / plan.target - 0.19) / 0.08));
  const strongest = (list) => { const one = pick(list, random); if (random() >= keen) return one; return [one, pick(list, random), pick(list, random)].sort((a, b) => density(FOOD[b]) - density(FOOD[a]))[0]; };
  const tries = [];

  if (slot === 'breakfast') {
    let sets = BREAKFAST.filter((ids) => ids.every(ok));
    if (!sets.length) sets = [only(['roti', 'bajraroti', 'jowarroti', 'rice']).slice(0, 1).concat(only(['mixsabzi']))];
    const own = chosen.filter((id) => FOOD[id] && ok(id) && !WITH.includes(id) && !GRAINS.includes(id));
    sets = [...sets, ...own.map((id) => (NEEDS_BREAD.includes(id) ? [id, ...only(['roti'])] : [id]))].filter((ids) => ids.length);
    // Breakfast is built around a protein dish when the person likes enough of them.
    const strong = sets.filter((ids) => ids.some((id) => highProtein(FOOD[id]) && !WITH.includes(id)));
    if (new Set(strong.map((ids) => ids[0])).size >= 3) sets = strong;
    const sides = only(BREAKFAST_SIDES);
    for (let i = 0; i < 30; i++) {
      const base = [pick(sets, random), ...(random() < keen ? [pick(sets, random), pick(sets, random)] : [])].sort((a, b) => lean(b) - lean(a))[0];
      const side = pick(sides, random);
      tries.push(random() < 0.75 && side && !base.includes(side) && !(side === 'greekcurd' && base.includes('curd')) ? [...base, side] : base);
    }
  } else if (slot === 'snack') {
    const snacks = menuFor('snack', profile).map((f) => f.id).filter(free);
    const sets = [...SNACKS.filter((ids) => ids.every((id) => snacks.includes(id))), ...snacks.filter((id) => FOOD[id]?.kcal > 40 && !EXTRAS.includes(id)).map((id) => [id])];
    // A big snack is two small ones together, not a double portion.
    for (let i = 0; i < 20 && sets.length; i++) tries.push(kcal > 200 ? [...pick(sets, random), ...pick(sets, random)] : pick(sets, random));
  } else {
    const menu = menuFor(slot, profile).map((f) => f.id).filter((id) => FOOD[id] && (ok(id) || GRAINS.includes(id)));
    const milky = ['curd', 'greekcurd', 'raita'].filter(ok);
    const other = [...Object.values(WHOLE).flat(), ...Object.values(ROLLS).flat()];
    let mains = menu.filter((id) => MAINS[slot].includes(id) || (chosen.includes(id) && !WITH.includes(id) && !GRAINS.includes(id) && !other.includes(id) && !Object.values(SABZI).flat().includes(id)));
    if (wantNonVeg && mains.some((id) => FOOD[id].type === 'n')) mains = mains.filter((id) => FOOD[id].type === 'n');
    // Most dishes of the list are dal. Half of the tries take a dish with another protein than the meals before.
    const fresh = mains.filter((id) => !had.includes(sourceOf(id)));
    const staples = menu.filter((id) => GRAINS.includes(id));
    const likedGrains = staples.filter((id) => suggestable(FOOD[id], profile));
    // Plain roti and rice come most often, like in most homes.
    const grains = (likedGrains.length ? likedGrains : staples.filter((id) => ['roti', 'rice'].includes(id))).flatMap((id) => (['roti', 'rice'].includes(id) ? [id, id, id] : [id]));
    const both = slot === 'lunch' && ['roti', 'rice'].every((id) => grains.includes(id));
    let whole = menu.filter((id) => other.includes(id));
    if (wantNonVeg) whole = whole.filter((id) => FOOD[id].type === 'n');
    const sabzi = menu.filter((id) => Object.values(SABZI).flat().includes(id) || LIGHT[slot].includes(id));
    for (let i = 0; i < 48; i++) {
      if (whole.length && random() < 0.22) {
        tries.push([strongest(whole), ...only(['raita', 'salad'])]);
        tries.push([tries.at(-1)[0], ...only(['salad'])]);
        continue;
      }
      const set = [];
      if (mains.length) set.push(strongest(i % 2 && fresh.length ? fresh : mains));
      // Mostly dal and a sabzi. Sometimes a second protein dish of another kind, like dal with paneer.
      const other = mains.length && random() < 0.25 + 0.4 * keen && strongest(mains);
      if (other && sourceOf(other) !== sourceOf(set[0])) set.push(other);
      else if (sabzi.length && (random() < 0.8 || !mains.length)) set.push(pick(sabzi, random));
      if (grains.length && !(set.length && set.every((id) => CHILLA.includes(id)))) set.push(...(both && random() < 0.35 ? ['roti', 'rice'] : [pick(grains, random)]));
      if (milky.length && random() < (slot === 'lunch' ? 0.6 : 0.4)) set.push(strongest(milky));
      if (ok('salad')) set.push('salad');
      tries.push(set);
    }
  }

  let best = null;
  const big = slot === 'lunch' || slot === 'dinner';
  const greens = new Set([...Object.values(SABZI).flat(), ...Object.values(LIGHT).flat(), ...Object.values(WHOLE).flat()]);
  for (const ids of tries) {
    const unique = [...new Set(ids)];
    if (!unique.length) continue;
    // When all of it does not fit, the sabzi goes first. Roti and salad stay as long as they can.
    const salad = unique.filter((id) => id === 'salad');
    const bread = unique.filter((id) => GRAINS.includes(id)).slice(0, 1);
    const first = unique.filter((id) => id !== 'salad' && !bread.includes(id)).slice(0, 1);
    const smaller = [unique, [...first, ...bread, ...salad], [...first, ...salad], unique.slice(0, 2), unique.slice(0, 1)].filter((set) => set.length);
    let found = null;
    for (const set of smaller) if ((found = fit(set, kcal, protein))) break;
    if (!found) continue;
    const repeat = unique.filter((id) => avoid.includes(id) && !GRAINS.includes(id) && !['salad', 'curd', 'milk'].includes(id)).length;
    const alone = bread.length > 0 && !found.items.some((i) => GRAINS.includes(i.id)); // a dal or sabzi without roti or rice
    const again = unique.filter((id) => older.includes(id) && !avoid.includes(id) && !GRAINS.includes(id) && !WITH.includes(id)).length;
    const from = [...sources(found.items.map((i) => i.id))];
    const same = from.filter((x) => had.includes(x)).reduce((n, x) => n + (['dal', 'beans'].includes(x) ? 0.28 : 0.3), 0); // the protein of an earlier meal of the day once more
    const got = mealTotal(found.items);
    const weak = Math.max(0, protein - got.protein) / Math.max(protein, 1);
    const heavy = (profile.conditions || []).includes('kidney') ? Math.max(0, got.protein - protein * 1.1) / protein : 0; // too much is not good for weak kidneys
    const small = Math.max(0, 0.96 - got.kcal / kcal);
    const dry = big && ok('salad') && !found.items.some((i) => i.id === 'salad');
    const rich = from.includes('paneer') && last.includes('paneer'); // paneer has a lot of fat, so not day after day
    const none = big && !from.length; // lunch and dinner always have a protein dish
    const bare = big && !found.items.some((i) => greens.has(i.id)); // and a vegetable, next to the salad
    const cost = found.cost + (alone ? 1 : 0) + repeat * 0.6 + again * 0.3 + same + weak * (1.2 + 2 * keen) + heavy * 1.5 + small * 6 + (dry ? 1 : 0) + (rich ? 0.3 : 0) + (none ? 0.4 : 0) + (bare ? 0.15 : 0) + random() * 0.25;
    if (!best || cost < best.cost) best = { cost, items: found.items };
  }
  if (!best) return [];
  // A big meal that is still too small gets a fruit, curd or a few nuts on the side
  const items = [...best.items];
  for (let gap; kcal > 500 && items.length < MOST && (gap = kcal - mealTotal(items).kcal) > kcal * 0.07;) {
    const side = only(['curd', 'milk', 'boiledegg', 'banana', 'apple', 'guava', 'papaya', 'orange', 'peanuts', 'almonds'])
      .filter((id) => !items.some((i) => i.id === id) && calories(FOOD[id], 1) <= gap + 0.5).sort((x, y) => avoid.includes(x) - avoid.includes(y) || calories(FOOD[y], 1) - calories(FOOD[x], 1));
    if (!side.length) break;
    items.push({ id: pick(side.slice(0, 3), random), qty: 1 });
  }
  return items;
}

// One day. `recent` are the days before it, the newest first, `next` the food of the day after, and `kept` the meals that are there already, like { lunch: [ids] }.
// Soya comes in one meal of a day at most, and never two days in a row.
export function buildDay(profile, plan, { recent = [], next = [], kept = {}, avoid = [], ...options } = {}) {
  const random = options.random || Math.random;
  const day = {};
  const slots = Object.keys(SLOTS);
  const there = Object.values(kept).flat();
  const yesterday = [...(recent[0] || []), ...avoid];
  const seen = [...there];
  const nonVegSlot = profile.diet === 'nonveg' ? pick(['lunch', 'dinner'], random) : null;
  const rest = [...there, ...yesterday, ...next].some(isSoya);
  const soyaSlot = rest ? null : pick(['breakfast', 'lunch', 'lunch', 'dinner'], random);
  const last = [...sources(yesterday)];
  let extra = 0;
  for (const slot of slots) {
    day[slot] = buildMeal(slot, profile, plan, { random, avoid: [...yesterday, ...seen], older: recent.slice(1).flat(), had: [...sources(seen)], last, extra, soya: slot === soyaSlot, wantNonVeg: slot === nonVegSlot });
    extra = Math.min(18, Math.max(0, extra + plan.macros.protein * PROTEIN[slot] - mealTotal(day[slot]).protein));
    if (!kept[slot]) seen.push(...day[slot].map((item) => item.id));
  }
  return strengthen(balance(day, plan), profile, plan, kept);
}

export const mealTotal = (items, foods = FOOD) => addUp(items.filter((i) => foods[i.id]).map((item) => scaled(foods[item.id], item.qty)));
export const dayTotal = (day, foods = FOOD) => addUp(Object.values(day).map((items) => mealTotal(items, foods)));

// When the day still has too little protein: a little more of a protein dish and a little less roti, rice or sabzi, or a protein side in
// place of some of them. The calories of the meal stay, and no portion gets bigger than usual.
const SIDES = ['greekcurd', 'skimmedmilk', 'lowfatpaneer', 'boiledegg', 'roastedchana'];
const PLAIN_SIDES = ['curd', 'raita', 'milk', 'buttermilk', 'banana', 'apple', 'guava', 'papaya', 'orange', 'almonds', 'walnuts', 'peanuts'];
function strengthen(day, profile, plan, kept) {
  const need = plan.macros.protein * 0.95 - mealTotal(plan.night || []).protein;
  for (let n = 0; n < 14 && dayTotal(day).protein < need; n++) {
    let best = null;
    for (const [slot, items] of Object.entries(day)) {
      if (kept[slot] || !items.length) continue;
      const cap = Math.max(mealCalories(slot, plan), mealTotal(items).kcal);
      const now = mealTotal(items);
      const more = items.filter((i) => highProtein(FOOD[i.id])).map((i) => { const [, hi, step] = limits(FOOD[i.id], cap); return i.qty + step <= hi + 1e-9 && [i.id, i.qty + step]; }).filter(Boolean);
      const sides = items.length < MOST ? SIDES.filter((id) => suggestable(FOOD[id], profile) && !(profile.menu?.[slot]?.hide || []).includes(id) && !items.some((i) => i.id === id || (id === 'greekcurd' && /curd|raita/.test(i.id) && i.id !== 'curd') || (id === 'skimmedmilk' && /milk|shake/.test(i.id))) && !Object.values(day).flat().some((i) => i.id === id)).map((id) => [id, 1]) : [];
      const less = [null, ...items.filter((i) => i.id !== 'salad').map((i) => { const [lo, , step] = limits(FOOD[i.id], cap); return i.qty - step >= lo - 1e-9 ? [i.id, i.qty - step] : PLAIN_SIDES.includes(i.id) && [i.id, 0]; }).filter(Boolean)];
      for (const up of [...more, ...sides]) for (const down of less) {
        if (down && down[0] === up[0]) continue;
        const next = items.map((i) => ({ ...i, qty: i.id === up[0] ? up[1] : down && i.id === down[0] ? down[1] : i.qty }));
        if (up[0] === 'greekcurd' && next.some((i) => i.id === 'curd' && i.qty)) continue;
        if (!next.some((i) => i.id === up[0])) next.push({ id: up[0], qty: up[1] });
        const t = mealTotal(next);
        const gain = t.protein - now.protein;
        if (t.kcal > cap + 0.5 || t.kcal < now.kcal - cap * 0.05 || gain < 1) continue;
        if (!best || gain > best.gain) best = { gain, slot, next };
      }
    }
    if (!best) break;
    day[best.slot] = best.next.filter((i) => i.qty);
  }
  return day;
}

// Small steps on roti, rice or the main dish, so the day lands near the target. A meal never goes over its own calories.
function balance(day, plan) {
  const target = plan.target - nightKcal(plan);
  for (let n = 0; n < 8; n++) {
    const gap = target - dayTotal(day).kcal;
    if (Math.abs(gap) < target * 0.03) break;
    let best = null;
    for (const [slot, items] of Object.entries(day)) {
      for (const item of items) {
        const [lo, hi, step] = limits(FOOD[item.id], mealCalories(slot, plan));
        const next = item.qty + Math.sign(gap) * step;
        if (next < lo || next > hi) continue;
        if (next > item.qty && mealTotal(items).kcal + step * FOOD[item.id].kcal > mealCalories(slot, plan) + 0.5) continue;
        const left = Math.abs(gap - Math.sign(gap) * step * FOOD[item.id].kcal);
        if (left < Math.abs(gap) - 5 && (!best || left < best.left)) best = { left, item, next };
      }
    }
    if (!best) break;
    best.item.qty = best.next;
  }
  return day;
}

// Picking a meal: the person sees what fits the calories of that meal, picks, and gets the amount of each food.
const WITH = ['curd', 'raita', 'salad', 'buttermilk', 'milk', 'soymilk', 'greekcurd', 'sambar', 'coconutchutney', 'chai', 'chainosugar', 'coffee', 'blackcoffee', 'greentea', 'chamomiletea', 'banana', 'apple', 'orange', 'papaya', 'guava', 'mango', 'watermelon', 'pomegranate', 'pear', 'grapes', 'almonds', 'peanuts', 'walnuts', 'dates', 'lassi', 'coconutwater', 'nimbupani', 'boiledegg', 'eggwhite', 'whey', ...COOLERS, ...EXTRAS, ...[...MORE_DISHES, ...MORE_SIMPLE, ...NEW_DISHES, ...NEW_FRUITS].filter((f) => f.side).map((f) => f.id)];
const NEEDS_BREAD = [...LIGHT.dinner, ...Object.values(MAINS).flat(), ...Object.values(SABZI).flat(), 'dalmakhani', 'butterchicken', 'tandoorichicken'];
export const isBread = (id) => GRAINS.includes(id) || id === 'bread' || !!FOOD[id]?.bread || String(id).startsWith('myroti');
export const MOST = 6; // foods in one meal

// What each meal offers. The person can add or take away dishes in every meal.
export const MENU = {
  breakfast: [...new Set([...BREAKFAST.flat().filter((id) => !['roti', 'banana'].includes(id)).sort((a, b) => WITH.includes(a) - WITH.includes(b)), 'soyaboiled', 'ragimilk', ...SMOOTHIES, 'milk', 'soymilk', 'chai', 'chainosugar', 'coffee', 'boiledegg', 'flax', 'chia', 'raisins'])],
  lunch: [...GRAINS, ...MAINS.lunch, ...SABZI.lunch, ...WHOLE.lunch, ...ROLLS.lunch, 'curd', 'raita', 'buttermilk', 'salad'],
  snack: ['roastedchana', 'makhana', 'sproutschaat', 'kalachanachaat', 'greekcurd', 'sattudrink', 'soyanuts', 'lobiachaat', 'makhanapeanuts', 'trailmix', 'curdfruit', 'fruitseedbowl', 'paneerfruit', 'paneertomato', 'applepb', 'seedmix', 'boiledpeanuts', 'apple', 'banana', 'guava', 'papaya', 'orange', 'watermelon', 'mango', 'pomegranate', 'pear', 'grapes', 'fruitbowl', 'almonds', 'peanuts', 'walnuts', 'pumpkinseeds', 'sunflowerseeds', 'dates', 'dryfruitladdu', 'peanutladdu', 'sattuladdu', 'makhanaladdu', 'chikki', 'sweetpotato', 'boiledegg', 'amla', 'chia'],
  dinner: [...GRAINS, ...MAINS.dinner, ...SABZI.dinner, ...LIGHT.dinner, ...CHILLA, ...ROLLS.dinner, ...WHOLE.dinner, 'boiledegg', 'salad'],
};
export function menuFor(slot, profile, all = FOOD) {
  const { add = [], hide = [] } = profile.menu?.[slot] || {};
  const mine = Object.values(all).filter((f) => f.mine && (!f.meals || f.meals.includes(slot))).map((f) => f.id);
  const fixed = (profile.always || []).filter((x) => x.slot === slot).map((x) => x.id);
  // Snacks, roti, rice and the protein dishes do not wait for a like. An added dish is wanted, so it always shows.
  // A dish that does not go with a health problem is not offered. The search still has it.
  const offered = (f) => !clash(f.id, profile.conditions || []);
  const fits = (f) => f && allowed(f, profile) && !(profile.dislikes || []).includes(f.id) && (f.mine || add.includes(f.id) || fixed.includes(f.id) || offered(f)) && (f.mine || slot === 'snack' || add.includes(f.id) || fixed.includes(f.id) || ALWAYS[slot].includes(f.id) || (slot !== 'breakfast' && GRAINS.includes(f.id)) || suggestable(f, profile));
  return [...new Set([...add, ...mine, ...fixed, ...MENU[slot]])].filter((id) => !hide.includes(id) && !(slot === 'breakfast' && MORNING_DRINKS.includes(id))).map((id) => all[id]).filter(fits);
}

// Every meal has its own fixed calories, and together they are exactly the day's target.
// `plan.shift` has the calories the person moved between the meals of one day.
export const DINNER_MAX = 400; // a light dinner, for everyone. Only the cheat meal may be bigger.
export const mealCalories = (slot, plan) => share(slot, plan) + (plan.shift?.[slot] || 0);
function share(slot, plan) {
  const night = nightKcal(plan);
  if (slot === 'bed') return night;
  const rest = plan.target - night;
  const usual = Math.floor((rest * SLOTS.dinner.share) / 10) * 10;
  const dinner = Math.min(DINNER_MAX, usual);
  // What a big dinner would have above its limit goes to the other three, in their own shares.
  const part = (id) => (id === 'dinner' ? dinner : Math.floor((dinner < usual ? ((rest - dinner) * SLOTS[id].share) / (1 - SLOTS.dinner.share) : rest * SLOTS[id].share) / 10) * 10);
  return slot === 'lunch' ? rest - part('breakfast') - part('snack') - part('dinner') : part(slot);
}

// Pieces are counted whole. Bowls, plates and glasses go in quarters.
export function amounts(food) {
  if (food.portion) return food.portion;
  if (food.id === 'salad') return [1, 1, 1];
  if (DRINKS.includes(food.id)) return [1, 1, 1];
  if (['almonds', 'walnuts'].includes(food.id)) return [0.5, 2, 0.5];
  if (food.most) return [1, food.id === 'chia' ? 1 : food.most, 1];
  if (EXTRAS.includes(food.id)) return food.unit === 'cup' ? [0.5, 1, 0.25] : [1, 1, 1];
  if (PLAIN_SOYA.includes(food.id)) return range(food);
  const [, hi, step] = range(food);
  const small = WITH.includes(food.id) || food.kcal * 0.5 > 260;
  return step === 1 ? [1, Math.max(hi, 3), 1] : [small ? 0.25 : 0.5, [...Object.values(SABZI).flat(), ...LIGHT.dinner].includes(food.id) ? 1.5 : 2.5, 0.25];
}

// The amounts of these foods that come closest to the calories without going over, in usual portions for a meal of `whole` calories. Nothing when they cannot fit.
export function amountsFor(ids, kcal, all = FOOD, whole = kcal) {
  const foods = ids.map((id) => all[id]);
  // A fair split: sides stay near one serving, the main dish gets more than the roti or rice.
  const side = (f) => WITH.includes(f.id) && foods.some((x) => !WITH.includes(x.id));
  const sides = foods.filter(side).reduce((sum, f) => sum + Math.min(f.kcal, kcal / (foods.length + 1)), 0);
  const weight = (f) => (isBread(f.id) ? 2 : 3);
  const weights = foods.filter((f) => !side(f)).reduce((sum, f) => sum + weight(f), 0);
  const ideal = foods.map((f) => (side(f) ? Math.min(f.kcal, kcal / (foods.length + 1)) : ((kcal - sides) * weight(f)) / weights));
  const find = (rough) => {
    let best = null;
    const walk = (i, qty, energy) => {
      if (i === foods.length) {
        const uneven = qty.reduce((sum, q, k) => sum + Math.abs(q * foods[k].kcal - ideal[k]), 0) / kcal;
        const cost = ((kcal - energy) / kcal) * 4 + uneven;
        if (!best || cost < best.cost) best = { cost, kcal: energy, items: ids.map((id, k) => ({ id, qty: qty[k] })) };
        return;
      }
      const [lo, most, step] = amounts(foods[i]);
      const hi = Math.min(most, Math.max(lo, usual(foods[i], whole)));
      const by = step < 1 ? step * rough : step;
      for (let q = step < 1 ? Math.max(lo, by) : lo; q <= hi + 1e-9; q += by) {
        const more = calories(foods[i], q);
        if (energy + more > kcal + 0.5) break;
        walk(i + 1, [...qty, q], energy + more);
      }
    };
    walk(0, [], 0);
    return best;
  };
  return find(foods.length > 4 ? 2 : 1) || find(1);
}

// About half of the meal's calories from roti or rice leaves room for dal and sabzi.
export function suggestBread(food, kcal) {
  const [lo, hi, step] = breadSteps(food);
  return Math.min(hi, usual(food, kcal), Math.max(lo, Math.floor((kcal * 0.5) / food.kcal / step) * step));
}
export const breadSteps = (food) => (amounts(food)[2] === 1 ? [1, 6, 1] : [0.5, 3, 0.5]);
// The suggested portion of a dish. It is the same whatever else is picked. `withIt` is kept free for roti, rice or salad.
export function portionFor(food, kcal, withIt = 0, all = FOOD) {
  if (WITH.includes(food.id)) return 1;
  const best = amountsFor([food.id], kcal - withIt, all, kcal);
  return best ? best.items[0].qty : amounts(food)[0];
}
// Fruit that is easy to cut: by hand it goes in halves, the helper takes whole ones.
const HALVES = ['apple', 'banana', 'guava', 'orange', 'papaya', 'pear', 'pomegranate', 'grapes', 'sweetpotato'];
export const byHand = (food) => (HALVES.includes(food.id) ? [0.5, amounts(food)[1], 0.5] : amounts(food));
// The most of a food, up to `want`, that fits in the calories that are left. 0 when nothing fits.
export function fitsIn(food, want, left) {
  const spoons = isRice(food) && want % 0.25;
  const [lo, , step] = spoons ? [1 / SPOONS, 0, 1 / SPOONS] : isBread(food.id) ? breadSteps(food) : byHand(food);
  for (let q = want; q >= lo - 1e-9; q -= step) if (calories(food, q) <= left) return Math.round(q * 10000) / 10000;
  return 0;
}

// The portion of a food that fits in `kcal` exactly: down to a spoon of a dish, a part of a fruit or a single almond. 0 when it would be tiny.
export function exactFit(food, want, kcal) {
  if (isRoti(food)) return smallRoti(food, rotiCount(want), kcal);
  const most = Math.min(want, (kcal + 0.5) / food.kcal);
  const down = (step, least = step) => { const q = Math.round(Math.floor(most / step + 1e-6) * step * 1e4) / 1e4; return q >= least - 1e-6 ? q : 0; };
  if (isRice(food)) return down(1 / SPOONS, 2 / SPOONS);
  const [count] = food.unit.match(/^\d+(?= [a-z]{2})/) || [];
  if (count) return down(1 / count, 2 / count);
  if (food.unit === 'bowl') { const quarters = down(0.25, 0); const spoons = Math.min(3, Math.floor((most - quarters) * SPOONS + 1e-6)); return quarters || spoons > 1 ? Math.round((quarters + spoons / SPOONS) * 1e4) / 1e4 : 0; }
  if (food.unit === 'egg' || DRINKS.includes(food.id)) return down(1);
  return amounts(food)[2] === 1 && !HALVES.includes(food.id) && !/glass|cup|plate/.test(food.unit) ? down(0.5) : down(0.25);
}

// Ways to make room when a food does not fit in a meal.
// Eating a little less of one other food. Gives { id, from, to } for every food that can free `need` calories, the smallest change first.
export function lessOf(items, need, all = FOOD) {
  return items.filter((i) => all[i.id]).map(({ id, qty }) => {
    const food = all[id];
    const spoons = isRice(food) && qty % 0.25;
    const [lo, , step] = spoons ? [1 / SPOONS, 0, 1 / SPOONS] : isBread(id) ? breadSteps(food) : byHand(food);
    for (let to = Math.round((qty - step) * 1e4) / 1e4; to >= lo - 1e-9; to = Math.round((to - step) * 1e4) / 1e4) if (calories(food, qty) - calories(food, to) >= need) return { id, from: qty, to };
    return null;
  }).filter(Boolean).sort((a, b) => b.to / b.from - a.to / a.from);
}
// The same with a little of several foods, when one alone is not enough.
export function lessTogether(items, need, all = FOOD) {
  const now = new Map(items.filter((i) => all[i.id]).map((i) => [i.id, i.qty]));
  const step = (id) => (isBread(id) ? breadSteps(all[id]) : byHand(all[id]));
  const freed = () => items.reduce((sum, i) => sum + (now.has(i.id) ? calories(all[i.id], i.qty) - calories(all[i.id], now.get(i.id)) : 0), 0);
  while (freed() < need) {
    const [id] = [...now].filter(([x, qty]) => qty - step(x)[2] >= step(x)[0] - 1e-9).sort((a, b) => calories(all[b[0]], b[1]) - calories(all[a[0]], a[1]))[0] || [];
    if (!id) return [];
    now.set(id, now.get(id) - step(id)[2]);
  }
  return items.filter((i) => now.has(i.id) && now.get(i.id) < i.qty).map((i) => ({ id: i.id, from: i.qty, to: now.get(i.id) }));
}
// A smaller roti. All of them get the same size in steps of 5 g, so they fit in `kcal` together. Nothing when they would be tiny.
export const isRoti = (food) => food?.unit === 'roti';
export function smallRoti(food, count, kcal) {
  const grams = Math.min(food.grams - 1, Math.floor((kcal / count / food.kcal) * food.grams));
  const size = Math.floor(grams / 5) * 5;
  return size >= food.grams * 0.37 ? Math.round(((count * size) / food.grams) * 1e4) / 1e4 : 0;
}
// "2.25" roti are 3 pieces of 30 g.
export const rotiCount = (qty) => Math.ceil(qty - 1e-6);

// Lunch and dinner in the groups people think in. Breakfast and snacks show protein foods first.
const KINDS = [
  ['Smoothies', (f) => SMOOTHIES.includes(f.id)],
  ['Roti and rice', (f) => isBread(f.id)],
  ['Egg, chicken and fish', (f) => f.type !== 'v'],
  ['Paneer, soya and tofu', (f) => f.tags.some((t) => ['paneer', 'soya', 'tofu'].includes(t)) && !Object.values(WHOLE).flat().includes(f.id)],
  ['Khichdi, daliya and pulao', (f) => Object.values(WHOLE).flat().includes(f.id)],
  ['Sabzi', (f) => Object.values(SABZI).flat().includes(f.id)],
  ['Light dinner', (f) => LIGHT.dinner.includes(f.id) || CHILLA.includes(f.id)],
  ['Milk and dry fruits', (f) => NIGHT.includes(f.id)],
  ['Have with it', (f) => WITH.includes(f.id)],
  ['Dal and curry', () => true],
];
const ORDER = ['Roti and rice', 'Dal and curry', 'Sabzi', 'Paneer, soya and tofu', 'Egg, chicken and fish', 'Khichdi, daliya and pulao', 'Light dinner', 'Milk and dry fruits', 'Smoothies', 'Have with it'];
export function groupsOf(slot, foods) {
  const smoothies = SMOOTHIES.map((id) => foods.find((f) => f.id === id)).filter(Boolean); // always in the same order
  if (slot === 'breakfast') {
    const isDish = (f) => !WITH.includes(f.id) || f.id === 'boiledegg';
    const dishes = foods.filter((f) => isDish(f) && !SMOOTHIES.includes(f.id));
    return [
      ['High in protein', dishes.filter(highProtein).sort((a, b) => density(b) - density(a))],
      ['Other breakfast dishes', dishes.filter((f) => !highProtein(f))],
      ['Smoothies', smoothies],
      ['Have with it', foods.filter((f) => !isDish(f)).sort((a, b) => highProtein(b) - highProtein(a))],
    ].filter(([, list]) => list.length);
  }
  if (slot === 'snack') {
    const own = [...SMOOTHIES, ...HERB_TEAS];
    return [
      ['High in protein', foods.filter((f) => highProtein(f) && !own.includes(f.id)).sort((a, b) => density(b) - density(a))],
      ['Fruits, nuts and more', foods.filter((f) => !highProtein(f) && !own.includes(f.id))],
      ['Smoothies', smoothies],
      ['Teas', foods.filter((f) => HERB_TEAS.includes(f.id))],
    ].filter(([, list]) => list.length);
  }
  const kind = (f) => (f.mine ? 'Dal and curry' : KINDS.find(([, is]) => is(f))[0]);
  return ORDER.map((title) => [title, foods.filter((f) => kind(f) === title)]).filter(([, list]) => list.length)
    .map(([title, list]) => [title === 'Egg, chicken and fish' && list.every((f) => f.type === 'e') ? 'Egg' : title, list]);
}
// The menu is the same for every meal, because nobody knows what a person eats in the morning or at night. The app shows everything the person may eat.
const TABS = ['Roti and rice', 'Dal and curry', 'Sabzi', 'Paneer, soya and tofu', 'Egg, chicken and fish', 'Khichdi, daliya and pulao', 'Sandwiches', 'Chilla', 'Breakfast dishes', 'Snacks', 'Salads', 'Raita', 'Fruits', 'Juices', 'Smoothies', 'Laddus', 'Junk food', 'Sweets', 'Drinks', 'Soups', 'Teas', 'Milk and dry fruits', 'Have with it'];
export const CHEAT_TABS = ['Junk food', 'Sweets', 'Drinks'];
// Older foods that now stand with the others of their kind
const MOVED = { Sandwiches: ['vegsandwich', 'paneersandwich', 'tofusandwich', 'eggsandwich', 'chickensandwich', 'grilledsandwich'], Chilla: ['besanchilla', 'paneerchilla', 'moongchilla', 'sujichilla'], Salads: ['salad', 'kachumber', 'beetsalad', 'chanasalad'], Raita: ['raita', 'laukiraita', 'boondiraita'] };
export const sandwichKind = (f) => (f.grill || f.id === 'grilledsandwich' ? 'Grilled' : 'Not grilled');
const tabOf = (f) => (isBread(f.id) ? 'Roti and rice' : Object.keys(MOVED).find((name) => MOVED[name].includes(f.id)) || tabBefore(f));
const tabBefore = (f) => (isBread(f.id) ? 'Roti and rice' : f.group || (HERB_TEAS.includes(f.id) ? 'Teas' : LIGHT.dinner.includes(f.id) ? 'Soups' : KINDS.find(([, is]) => is(f))[0]));
// The snack meal is the exception, asked for on 2 January 2027: only real, healthy snacks there, never a breakfast, lunch or dinner dish.
const isGroup = (name) => (f) => f.group === name || (name === 'Fruits' && tabOf(f) === 'Fruits');
// Only simple ones, easy to buy and quick to make. The easiest stand first.
const SNACK_TABS = [
  ['Protein snacks', ['roastedchana', 'sproutschaat', 'paneercubes', 'boiledegg', 'greekcurd', 'peanutchaat', 'kalachanachaat', 'curdfruit', 'curdnutsbowl', 'paneertomato', 'paneerfruit', 'sattudrink', 'cholechaat', 'lobiachaat', 'rajmachaat', 'soyanuts', 'trailmix', 'fruitseedbowl']],
  ['Fruits', ['banana', 'apple', 'guava', 'papaya', 'orange', 'watermelon', 'mango', 'grapes', 'pomegranate', 'pear', 'pineapple', 'mosambi', 'chikoo', 'kiwi', 'muskmelon', 'fruitbowl', 'fruitchaat'], isGroup('Fruits')],
  ['Healthy laddus', ['dryfruitladdu', 'coconutladdu', 'peanutladdu', 'tilladdu', 'chanaladdu', 'sattuladdu'], isGroup('Laddus')],
  ['Roasted snacks', ['roastedchana', 'makhana', 'popcorn', 'makhanapeanuts', 'bhutta', 'sweetpotato', 'chanajor', 'murmurachivda', 'pohachivda', 'khakhra', 'soyanuts']],
  ['Seeds and nuts', ['almonds', 'peanuts', 'walnuts', 'cashews', 'pista', 'mixednuts', 'trailmix', 'dates', 'raisins', 'anjeer', 'applepb', 'datespb', 'pumpkinseeds', 'sunflowerseeds', 'seedmix', 'til', 'chia', 'boiledpeanuts', 'chikki']],
].map(([name, ids, more]) => [name, (f) => ids.includes(f.id) || !!more?.(f), (f) => (ids.includes(f.id) ? ids.indexOf(f.id) : 99)]);
export const isSnack = (f) => !f.treat && SNACK_TABS.some(([, is]) => is(f));
export function fullMenu(profile, all = FOOD, slot) {
  const no = profile.dislikes || [];
  const herbal = (f) => MORNING_DRINKS.includes(f.id) && !HERB_TEAS.includes(f.id);
  return Object.values(all).filter((f) => (slot !== 'snack' || f.mine || isSnack(f)) && !herbal(f) && f.id !== 'icecup' && allowed(f, profile) && !no.includes(f.id) && (f.mine || !clash(f.id, profile.conditions || [])));
}
// The foods of the menu in their tabs. In Junk food the best loved come first and the homemade ones last.
const LOVED = ['pizza', 'burgerveg', 'pastared', 'noodles', 'momosveg', 'fries', 'pavbhaji', 'panipuri', 'samosa'];
const goalNo = (f) => JUICE_GOALS.findIndex(([id]) => id === f.good);
const loved = (f) => (f.home ? 99 : LOVED.includes(f.id) ? LOVED.indexOf(f.id) : 50);
// Every meal has the same menu. What people often eat in that meal only comes first.
const COMES_FIRST = { breakfast: ['Breakfast dishes', 'Juices', 'Fruits'] };
// Foods where at least a fifth of the energy is protein, and a serving has 7 g or more. The most protein stands first.
// Food from the kitchen comes first, protein powders last.
const powder = (f) => Object.keys(f.ing || {}).some((k) => /^(whey|plant|pea|soy)[a-z]*powder$/.test(k));
export const proteinFoods = (foods) => foods.filter((f) => !f.better && f.protein >= 7 && (f.protein * 4) / f.kcal >= 0.2).sort((a, b) => powder(a) - powder(b) || b.protein - a.protein);
export function tabsOf(foods, slot) {
  if (slot === 'snack') return SNACK_TABS.map(([name, is, place]) => [name, foods.filter((f) => !f.treat && is(f)).sort((a, b) => place(a) - place(b))]).filter(([, list]) => list.length);
  const tabs = new Map(TABS.map((name) => [name, []]));
  for (const f of foods) tabs.get(tabOf(f)).push(f);
  tabs.get('Junk food').sort((a, b) => loved(a) - loved(b));
  tabs.get('Juices').sort((a, b) => goalNo(a) - goalNo(b));
  const first = COMES_FIRST[slot] || [];
  return [...first.map((name) => [name, tabs.get(name)]), ...[...tabs].filter(([name]) => !first.includes(name))].filter(([, list]) => list.length).map(([name, list]) => [name === 'Egg, chicken and fish' && list.every((f) => f.type === 'e') ? 'Egg' : name, list]);
}
export const needsBread = (id) => NEEDS_BREAD.includes(id) || !!FOOD[id]?.curry;

// What to offer for a meal. `main` foods nearly fill the calories, `light` ones leave room.
// A dal or sabzi is counted with the roti or rice the person picked in `eatWith`.
export function optionsFor(slot, kcal, profile, all = FOOD, eatWith) {
  const menu = menuFor(slot, profile, all);
  const breads = ['lunch', 'dinner'].includes(slot) ? menu.filter((f) => isBread(f.id)) : [];
  const along = slot === 'snack' ? [] : menu.filter((f) => WITH.includes(f.id));
  const found = menu.filter((f) => !isBread(f.id) && !along.includes(f)).map((food) => {
    const best = plate(food, slot, kcal, all, eatWith || usualBread(slot, profile, all));
    return best && { food, ...best };
  }).filter(Boolean);
  return { main: found.filter((o) => o.kcal >= kcal * 0.8), light: found.filter((o) => o.kcal < kcal * 0.8), bread: breads, along };
}
// One dish with its roti or rice, as much as the calories allow.
export function plate(food, slot, kcal, all = FOOD, eatWith = []) {
  const breads = needsBread(food.id) && slot !== 'snack' ? eatWith.filter((id) => id !== food.id) : [];
  return (breads.length && (amountsFor([food.id, ...breads], kcal, all) || amountsFor([food.id, breads[0]], kcal, all))) || amountsFor([food.id], kcal, all);
}
// Roti when it is eaten, else the first one that is.
export function usualBread(slot, profile, all = FOOD) {
  const breads = menuFor(slot === 'breakfast' ? 'lunch' : slot, profile, all).filter((f) => isBread(f.id));
  const first = breads.find((f) => suggestable(f, profile)) || breads[0];
  return first ? [first.id] : [];
}

// Puts one food in a planned meal. Other foods get smaller when there is no room. Nothing when it cannot fit.
export function addFixed(items, { id, qty }, kcal, all = FOOD) {
  const rest = items.filter((i) => i.id !== id && all[i.id]);
  const own = all[id].kcal * qty;
  if (mealTotal(rest, all).kcal + own <= kcal + 0.5) return [...rest, { id, qty }];
  if (own > kcal + 0.5 || !rest.length || rest.length >= MOST) return null;
  const less = amountsFor(rest.map((i) => i.id), kcal - own, all, kcal);
  return less && [...less.items, { id, qty }];
}
// The same, but takes away as few foods as it can: first the small side foods, then a sabzi, then the rest.
export function makeRoom(items, fixed, kcal, all = FOOD) {
  const direct = addFixed(items, fixed, kcal, all);
  if (direct || all[fixed.id].kcal * fixed.qty > kcal + 0.5) return direct;
  const rank = ({ id }) => (WITH.includes(id) ? 0 : Object.values(SABZI).flat().includes(id) ? 1 : isBread(id) ? 3 : 2);
  const order = items.filter((i) => i.id !== fixed.id).sort((a, b) => rank(a) - rank(b));
  for (const item of order) { const next = addFixed(items.filter((i) => i !== item), fixed, kcal, all); if (next) return next; }
  return makeRoom(items.filter((i) => i !== order[0]), fixed, kcal, all);
}
// The most of a food that fits in a meal by itself.
export const mostOf = (food, kcal) => (food.kcal ? Math.floor((kcal + 0.5) / food.kcal / 0.25) * 0.25 : 5);

// Foods the person wants on fixed days, like walnuts with milk every night, stay in every new plan.
export function withAlways(day, dayIndex, always, kcalOf, all = FOOD) {
  const out = { ...day };
  for (const fixed of always.filter((x) => all[x.id] && x.days.includes(dayIndex))) {
    const kcal = kcalOf(fixed.slot);
    const qty = Math.min(fixed.qty, mostOf(all[fixed.id], kcal));
    if (qty < 0.25) continue;
    out[fixed.slot] = makeRoom(out[fixed.slot], { id: fixed.id, qty }, kcal, all) || out[fixed.slot];
  }
  return out;
}

// Recipes a person can be shown, best protein first.
export const recipesFor = (profile) => FOODS.filter((f) => cookable(f) && suggestable(f, profile))
  .sort((a, b) => b.protein / b.kcal - a.protein / a.kcal);
