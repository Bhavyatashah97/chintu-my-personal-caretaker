// What has to be bought for the planned food: every dish is taken apart into what goes in, and the same things are added up.
import { INGREDIENTS, recipeFor } from './foods.js';
import { HOME } from './homerecipes.js';

export const SHOPS = { veg: ['Vegetables and fruits', '🥕'], grocery: ['Grocery shop', '🛍️'], dairy: ['Milk, curd, paneer, eggs', 'milk'], meat: ['Chicken, fish, mutton', '🍗'] };

const set = (text) => new Set(text.trim().split(/\s+/));
const DAIRY = set('paneer lowpaneer tofu curd hungcurd milk skimmilk soymilk cheese butter cream khoya egg eggwhite quailegg duckegg tempeh soyachaap');
const MEAT = set('chicken fish prawn mutton goat salmon bangda rohu tuna crab squid turkey liver pomfret surmai rawas katla hilsa basa tilapia sardine nethili bombil clam lobster oyster duck quail muttonliver');
// What every kitchen has is not on the list, the same as spices.
const KITCHEN = set('oil ghee sugar jaggery cocoa mayo til methidana');
const DRY = set(`atta rice brownrice poha suji daliya besan oats ragi bajra jowar makki maida riceflour rajgira kuttu samai sabudana seviyan pasta quinoa dryn lentilpasta toor moongdal masoor chanadal urad rajma chana kalachana moong lobia kulthi moth vatana val
  blacksoya soyaflour sattu soya seitan peanut walnut almond cashew pista til flaxseed pumpkinseed sunseed melonseed hempseed methidana datefruit raisin dryanjeer foxnut popmakai poprajgira roastchana murmura sev gond oil ghee sugar jaggery cocoa darkchoc peanutbutter mayo bread whitebread pav milkpowder wheypowder plantpowder kokum`);
// These stay good for a day without a fridge, so the list says how much for which day.
const DAILY = new Set([...DAIRY].filter((k) => !['egg', 'eggwhite', 'quailegg', 'duckegg', 'butter', 'cheese'].includes(k)).concat([...MEAT]));
const LIQUID = set('milk skimmilk soymilk oil');
// How much of what is bought can be eaten (USDA, refuse): the rest is peel, seeds and stalks.
const EATABLE = { banana: 0.64, pomegranate: 0.56, papaya: 0.62, mango: 0.69, rawmango: 0.7, pineapple: 0.51, watermelon: 0.52, muskmelon: 0.51, orange: 0.73, mosambi: 0.7, peas: 0.4, litchi: 0.6, avocadofruit: 0.74, onion: 0.9, drum: 0.6, kathal: 0.5, gobi: 0.6, coconut: 0.52, guava: 0.95, apple: 0.9, rawbanana: 0.64 };
// One piece as it lies in the shop, in grams
const PIECE = { onion: 100, tomato: 90, potato: 110, cucumber: 200, carrot: 80, capsicum: 100, banana: 155, apple: 165, orange: 180, mosambi: 210, guava: 105, pear: 160, kiwi: 75, amla: 50, rawbanana: 160, beetroot: 130, plumfruit: 65, peachfruit: 140 };
// Foods that are bought as they are
const SAME = { almonds: 'almond', walnuts: 'walnut', peanuts: 'peanut', raisins: 'raisin', flax: 'flaxseed', pumpkinseeds: 'pumpkinseed', sunflowerseeds: 'sunseed', dates: 'datefruit', cashews: 'cashew', anjeer: 'dryanjeer', plum: 'plumfruit', peach: 'peachfruit', avocado: 'avocadofruit', whey: 'wheypowder', gudpiece: 'jaggery', gheespoon: 'ghee', butterspoon: 'butter', darkchocolate: 'darkchoc', redbanana: 'banana', greenapple: 'apple' };

const READY = new Map([['curd', 'curd'], ['greekcurd', 'hungcurd'], ['paneercubes', 'paneer']]);

const NAMES = { 'wheat flour': 'atta', milk: 'milk', 'mixed vegetables': 'veg', 'boiled potato': 'potato', 'raw peanuts': 'peanut', 'broken wheat': 'daliya', 'roasted chana dal': 'roastchana', 'whole urad': 'urad', 'boiled rajma': 'rajma', 'boiled kala chana': 'kalachana', gajar: 'carrot', cabbage: 'cabbage', 'coconut oil': 'oil', 'powdered sugar': 'sugar', cream: 'cream', chicken: 'chicken', 'chicken with bone': 'chicken', mutton: 'mutton', 'dry noodles': 'dryn', pasta: 'pasta', macaroni: 'pasta', seviyan: 'seviyan', walnuts: 'walnut', 'melon seeds': 'melonseed', bread: 'bread', 'milk powder': 'milkpowder', peas: 'peas', pista: 'Pista', cocoa: 'cocoa', mango: 'mango', orange: 'orange', 'sweet corn': 'corn', cashew: 'cashew', 'curd to start': 'curd', capsicum: 'capsicum', vegetables: 'veg', 'dry fruits': 'almond', crumbs: 'bread', 'bread crumbs': 'bread', chana: 'chanadal', 'dry coconut': 'Dry coconut', honey: 'Honey', coconut: 'coconut', 'burger bun': 'Burger bun', shakarkandi: 'Shakarkandi' };
for (const [key, [name]] of Object.entries(INGREDIENTS)) { NAMES[name.toLowerCase()] ??= key; NAMES[name.toLowerCase().replace(/ \(.*\)$|,.*$/g, '')] ??= key; }
const keyOf = (name) => { const low = name.toLowerCase().replace(/ to fry$/, ''); return NAMES[low] || NAMES[low.split(' or ')[0]] || null; };

// Spices and herbs have no weight in the recipes. They are not on the list.
const ALIAS = { mint: 'pudina', adrak: 'ginger', cinnamon: 'dalchini', 'methi seeds': 'methi dana', saunth: 'sonth', 'green coriander': 'coriander', 'crushed black pepper': 'black pepper', pepper: 'black pepper', chilli: 'red chilli', 'mustard seeds': 'rai', 'soy sauce': 'soya sauce', 'soya sauce': 'soya sauce', tamarind: 'imli', 'roasted jeera powder': 'jeera', 'roasted jeera': 'jeera', 'tulsi leaves': 'tulsi', 'pudina leaves': 'pudina', gud: 'jaggery', 'whole coriander': 'coriander seeds', 'dhania seeds': 'coriander seeds' };
const spiceNames = (text) => text.split(/, | and | or /).map((x) => x.toLowerCase().replace(/^(a (small piece|pinch|little|lot|few drops|bigger piece) of |a (little|bigger piece of) |half of the )/, '').replace(/ (if you like|to fry|to taste)$/, '').trim())
  .filter((x) => x && !/water$|^salt$|^a$/.test(x)).map((x) => ALIAS[x] || x);

// What one food needs: [[name or key, grams]], and the names of its spices
export function needOf(food, qty, profile) {
  if (food.need) return { list: [], spices: food.need.flatMap(([name]) => spiceNames(name.replace(/^Dried |^Hot |, sold for tea| \(.*\)/g, ''))) };
  if (READY.has(food.id)) return { list: [[READY.get(food.id), food.grams * qty]], spices: [] }; // nobody makes curd from milk for one bowl
  if (food.ing) { const r = recipeFor(food, profile); return { list: r.ing.map(([key, g]) => [key, g * qty]), spices: spiceNames(r.spice || '') }; }
  if (food.cook && HOME[food.id]) {
    const out = { list: [], spices: [] };
    for (const [name, n, unit] of HOME[food.id].need) {
      if (/water$/i.test(name)) continue;
      const grams = n * (unit === 'pc' ? 50 : unit === 'tsp' ? 5 : 1) * qty;
      const parts = keyOf(name) || /chutney/i.test(name) ? [name] : name.split(/, | and /);
      if (n === null || /^lemon/i.test(name)) { out.spices.push(...spiceNames(name.replace(/ juice$/i, ''))); continue; }
      const known = parts.filter(keyOf);
      known.forEach((p) => out.list.push([keyOf(p), grams / known.length])); // "Onion and capsicum 40" is 20 and 20
      if (!known.length && parts.length === 1) out.list.push([name, grams]);
      else out.spices.push(...parts.filter((p) => !keyOf(p)).flatMap(spiceNames));
    }
    return out;
  }
  const key = SAME[food.id] || (INGREDIENTS[food.id] ? food.id : null);
  return { list: key ? [[key, food.grams * qty]] : [], spices: [], whole: !key && qty };
}

const up = (n, step) => Math.ceil(n / step - 0.05) * step;
export function amountText(key, grams) {
  const unit = LIQUID.has(key) ? ['ml', 'litre'] : ['g', 'kg'];
  const n = up(grams, grams < 100 ? 5 : grams < 500 ? 10 : 50) || 5;
  return n < 1000 ? `${n} ${unit[0]}` : `${Math.round(up(grams, 100) / 100) / 10} ${unit[1]}${unit[1] === 'litre' && up(grams, 100) > 1000 ? 's' : ''}`;
}
const shopOf = (key) => (DAIRY.has(key) ? 'dairy' : MEAT.has(key) || /^(chicken|egg|fish|mutton)\b/i.test(key) ? 'meat' : DRY.has(key) ? 'grocery' : 'veg');

const PLAIN = { capsicum: 'Capsicum', carrot: 'Carrot' }; // the names people say in a shop
// Names to tap when a person writes an own list. Nobody sees what they do not eat.
const USUAL = 'onion tomato potato spinach capsicum carrot cucumber banana apple milk curd paneer egg chicken atta rice toor moongdal oats oil'.split(' ');
export function thingNames(text, profile) {
  const { diet } = profile;
  const ok = (key) => !(diet !== 'nonveg' && MEAT.has(key)) && !(!['egg', 'nonveg'].includes(diet) && /egg/.test(key)) && !(diet === 'vegan' && /^(.*paneer|(hung)?curd|(skim)?milk|milkpowder|wheypowder|cheese|butter|cream|khoya|ghee)$/.test(key)) && !(diet === 'jain' && /^(onion|potato|carrot|beetroot|mooli|arbi|suran)$/.test(key));
  const low = text.trim().toLowerCase();
  const all = Object.entries(INGREDIENTS).filter(([key]) => ok(key)).map(([key, [name]]) => [key, PLAIN[key] || name.replace(/,.*$/, '').replace(/ \(.*\)$/, '')]);
  if (!low) return USUAL.flatMap((key) => all.filter(([k]) => k === key)).map(([, name]) => name).slice(0, 12);
  const hits = all.filter(([key, name]) => `${name} ${INGREDIENTS[key][0]}`.toLowerCase().split(/[ (]+/).some((w) => w.startsWith(low)) || name.toLowerCase().startsWith(low));
  return [...new Set(hits.map(([, name]) => name))].filter((name) => name.toLowerCase() !== low).slice(0, 6);
}

// `days` are [{ day, items: [{ food, qty }] }]. Gives the shops with their things, each with the amount to buy.
const RAW = /^(chicken|fish|mutton|shakarkandi|singhara|bhutta|mixed fruits|garlic$|pudina$|coriander$|pista|dry coconut|boiled matar)\b/i;
export function shopFor(days, profile, people = 1) {
  const all = new Map();
  let now; // the dish and the day that are being taken apart
  const at = (key, first) => {
    if (!all.has(key)) all.set(key, { key, grams: 0, days: {}, dishes: {}, ...first });
    const thing = all.get(key);
    const on = (thing.dishes[now.dish] ??= []);
    if (!on.includes(now.day)) on.push(now.day);
    return thing;
  };
  for (const { day, items } of days) {
    for (const { food, qty } of items) {
      now = { dish: food.name, day };
      const { list, whole } = needOf(food, qty * people, profile);
      for (const [what, grams] of list) {
        const eggs = { egg: 50, eggwhite: 33 }[what]; // the white of one egg is 33 g
        const key = what === 'eggwhite' ? 'egg' : what;
        const known = INGREDIENTS[key];
        if (KITCHEN.has(key) || (!known && !RAW.test(what))) continue; // chutneys, tea leaves, yeast and the like
        const thing = at(key, { name: known ? (PLAIN[key] || known[0]).replace(/, (without the pod|skinless|lean|no sugar|no seeds|dry|raw)$/, '') : what, shop: known ? shopOf(key) : /^(chicken|fish|mutton)/i.test(what) ? 'meat' : /^(shakarkandi|singhara|bhutta|mixed fruits|garlic|pudina|coriander)$/i.test(what) ? 'veg' : 'grocery' });
        const buy = eggs ? grams / eggs : grams / (EATABLE[key] || 1);
        thing.grams += buy;
        thing.days[day] = (thing.days[day] || 0) + buy;
      }
      if (whole) { const thing = at(`food:${food.id}`, { name: food.name, shop: food.group === 'Fruits' ? 'veg' : 'grocery', unit: food.unit, count: 0 }); thing.count += whole; }
    }
  }
  for (const t of all.values()) {
    const pieces = PIECE[t.key] && Math.ceil(t.grams / PIECE[t.key] - 0.15);
    if (t.count) { const n = Math.ceil(t.count * 2 - 0.05) / 2; const heap = t.unit.match(/^(\d+) (.*)$/); t.amount = heap ? `${Math.ceil(n * heap[1])} ${heap[2]}` : `${n} ${t.unit}${n > 1 && !/s$/.test(t.unit) ? 's' : ''}`; } // `10 kaju` two times is `20 kaju`
    else if (t.key === 'egg') t.amount = String(Math.ceil(t.grams - 0.05));
    else t.amount = `${amountText(t.key, t.grams)}${pieces ? `, about ${Math.max(1, pieces)}` : ''}`;
    t.fresh = DAILY.has(t.key) && Object.keys(t.days).length > 1 ? Object.entries(t.days).map(([day, g]) => [day, amountText(t.key, g)]) : null;
  }
  const list = [...all.values()];
  return Object.keys(SHOPS).map((shop) => ({ shop, items: list.filter((t) => t.shop === shop).sort((a, b) => b.grams - a.grams) })).filter((s) => s.items.length);
}
