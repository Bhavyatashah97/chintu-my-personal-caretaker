import { clash } from './care.js';
import { MORE_INGREDIENTS, MORE_DISHES, MORE_SIMPLE, OLD } from './morefoods.js';
import { JUICE_INGREDIENTS, LADDUS, JUICES, MORE_FRUITS, SHOP_LADDUS } from './juices.js';

// Food values are for one serving as people eat it. Home cooking varies, so treat them as good estimates.
// Dishes with a recipe get their values from their ingredients, so the recipe and the numbers always agree.

import { NEW_INGREDIENTS, NEW_DISHES, NEW_FRUITS } from './newfoods.js';
import { HOME, homeRaw } from './homerecipes.js';
// Raw ingredients, per 100 g: calories, protein, carbs, fat, fibre. A dish has the energy of what goes into it, and its `grams` are the
// weight of the cooked serving, so all calories in the app are for food as it is on the plate.
export const INGREDIENTS = {
  atta: ['Wheat flour (atta)', 330, 11, 66, 1.6, 11],
  rice: ['Rice', 356, 7.9, 78, 0.5, 2.8],
  brownrice: ['Brown rice', 354, 8.5, 74, 2.5, 4.4],
  poha: ['Poha', 354, 7.4, 77, 1.1, 3.5],
  suji: ['Suji (rava)', 345, 11.4, 69, 0.8, 8],
  daliya: ['Daliya', 340, 11.5, 68, 1.5, 11],
  besan: ['Besan', 370, 22, 57, 6, 11],
  oats: ['Oats', 380, 13.5, 66, 7, 10],
  ragi: ['Ragi flour', 320, 7.2, 67, 1.9, 11],
  bajra: ['Bajra flour', 348, 11, 62, 5.4, 11.5],
  jowar: ['Jowar flour', 334, 10, 67.7, 1.7, 10.2],
  toor: ['Toor dal', 335, 21.7, 56, 1.6, 9],
  moongdal: ['Moong dal', 326, 23.9, 52.6, 1.4, 9.4],
  masoor: ['Masoor dal', 322, 24.4, 52.5, 0.8, 10.4],
  chanadal: ['Chana dal', 330, 21.6, 46.7, 5.3, 15],
  rajma: ['Rajma', 323, 19.9, 48.6, 1.8, 16.6],
  chana: ['Kabuli chana', 330, 18.8, 39.6, 5.1, 25],
  kalachana: ['Kala chana', 330, 18.8, 39.6, 5.1, 25],
  moong: ['Whole moong', 318, 22.5, 46, 1.1, 17],
  lobia: ['Lobia', 320, 21, 54, 1, 11],
  sattu: ['Sattu', 375, 22, 58, 6, 10],
  soya: ['Soya chunks', 345, 52, 33, 0.5, 13],
  paneer: ['Paneer', 289, 18.3, 3.5, 22.5, 0],
  tofu: ['Tofu', 120, 12.5, 3, 7, 1],
  curd: ['Curd', 61, 3.3, 4.7, 3.2, 0],
  milk: ['Toned milk', 58, 3.2, 4.8, 3, 0],
  egg: ['Egg', 143, 12.6, 0.7, 9.5, 0],
  chicken: ['Chicken, skinless', 120, 22.5, 0, 2.6, 0],
  fish: ['Fish', 100, 17.5, 0.5, 2.8, 0],
  prawn: ['Prawns', 85, 20, 0, 0.5, 0],
  mutton: ['Mutton, lean', 125, 20.5, 0, 4.6, 0],
  onion: ['Onion', 48, 1.5, 9.6, 0.2, 2.5],
  tomato: ['Tomato', 20, 0.9, 2.7, 0.5, 1.8],
  potato: ['Potato', 70, 1.5, 15, 0.2, 1.7],
  veg: ['Mixed vegetables', 35, 2, 5, 0.3, 3],
  spinach: ['Spinach', 24, 2.1, 2, 0.6, 2.4],
  methi: ['Methi leaves', 35, 3.7, 2.2, 0.8, 4.9],
  capsicum: ['Shimla mirch', 24, 1.2, 3.6, 0.3, 1.9],
  peas: ['Green peas', 81, 7.2, 12, 0.1, 6.3],
  cucumber: ['Cucumber', 16, 0.7, 3, 0.1, 1],
  peanut: ['Peanuts', 567, 25.8, 7.6, 49, 8.5],
  coconut: ['Fresh coconut', 409, 3.8, 6.3, 41.4, 10.4],
  oil: ['Oil', 884, 0, 0, 100, 0],
  ghee: ['Ghee', 897, 0, 0, 99.5, 0],
  jaggery: ['Jaggery', 354, 0, 88, 0, 0],
  banana: ['Banana', 95, 1.1, 22, 0.3, 2.2],
  urad: ['Urad dal', 324, 23, 51, 1.7, 12],
  carrot: ['Gajar', 38, 1, 7, 0.5, 4],
  gourd: ['Tori, tinda or parwal', 20, 1.2, 3, 0.2, 2.2],
  pumpkin: ['Kaddu', 25, 0.9, 4.6, 0.2, 2.2],
  arbi: ['Arbi', 95, 3, 19, 0.2, 3.2],
  kathal: ['Kathal, raw', 26, 2, 3.5, 0.3, 7.7],
  beans: ['French beans', 26, 2.5, 3, 0.3, 4],
  mushroom: ['Mushroom', 27, 3.1, 2.7, 0.4, 1.5],
  sev: ['Sev', 550, 14, 44, 35, 5],
  walnut: ['Walnuts', 670, 15, 10, 64, 6],
  eggwhite: ['Egg white', 52, 10.9, 0.7, 0.2, 0],
  bread: ['Brown bread', 245, 9, 43, 3.3, 5.3],
  apple: ['Apple', 52, 0.3, 11.4, 0.2, 2.4],
  corn: ['Sweet corn', 96, 3.4, 18.6, 1.5, 2.4],
  popmakai: ['Popcorn makai', 387, 12.9, 63.3, 4.5, 14.5],
  cocoa: ['Cocoa powder, no sugar', 228, 19.6, 24.7, 13.7, 33.2],
  darkchoc: ['Dark chocolate', 598, 7.8, 35, 42.6, 10.9],
  datefruit: ['Dates', 282, 2.5, 67, 0.4, 8],
  almond: ['Almonds', 579, 21.2, 9.1, 49.9, 12.5],
  til: ['Til (sesame)', 573, 17.7, 11.7, 49.7, 11.8],
  foxnut: ['Makhana', 347, 9.7, 70, 0.5, 7.6],
  maida: ['Maida', 351, 10.4, 74.3, 0.8, 2.8],
  dryn: ['Instant noodles, dry', 455, 10, 64, 17, 3.5],
  // Indian Food Composition Tables 2017; peanut butter, soya milk, papaya, mango and pomegranate from the USDA.
  peanutbutter: ['Peanut butter, no sugar', 598, 22.2, 17.3, 51.4, 5],
  soymilk: ['Soya milk, no sugar', 33, 2.9, 1.2, 1.6, 0.5],
  papaya: ['Ripe papaya', 43, 0.5, 9.1, 0.3, 1.7],
  mango: ['Ripe mango', 60, 0.8, 13.4, 0.4, 1.6],
  pomegranate: ['Pomegranate', 83, 1.7, 14.7, 1.2, 4],
  beetroot: ['Beetroot', 36, 1.9, 6.2, 0.1, 3.3],
  rawmango: ['Raw mango', 49, 0.7, 10.6, 0.1, 3],
  bel: ['Bel pulp', 136, 2.6, 28.2, 0.6, 6.3],
  kokum: ['Dry kokum', 110, 2, 25, 0, 14], // not in these tables, estimated from its sugar and acid
  seviyan: ['Wheat seviyan', 340, 10.4, 71.4, 0.5, 9.6],
  makki: ['Makki flour', 334, 8.8, 64.8, 3.8, 12.2],
  sarson: ['Sarson leaves', 30, 3.5, 2.4, 0.5, 3.9],
  ...MORE_INGREDIENTS, ...JUICE_INGREDIENTS, ...NEW_INGREDIENTS,
};

// What people can say they like. Vegetarians are never shown the `n` ones.
export const LIKES = [
  { id: 'paneer', name: 'Paneer', icon: 'paneercubes', type: 'v', kind: 'protein', flags: ['milk'] },
  { id: 'soya', name: 'Soya chunks', icon: 'soyaboiled', type: 'v', kind: 'protein', flags: ['soy'] },
  { id: 'tofu', name: 'Tofu', icon: 'tofusabzi', type: 'v', kind: 'protein', flags: ['soy'] },
  { id: 'dal', name: 'Dal', icon: 'toordal', type: 'v', kind: 'protein' },
  { id: 'rajma', name: 'Rajma, lobia', icon: 'rajmacurry', type: 'v', kind: 'protein' },
  { id: 'chana', name: 'Chole, chana, sattu', icon: 'chole', type: 'v', kind: 'protein' },
  { id: 'sprouts', name: 'Sprouts', icon: 'sproutschaat', type: 'v', kind: 'protein' },
  { id: 'besan', name: 'Besan', icon: 'besanchilla', type: 'v', kind: 'protein' },
  { id: 'curd', name: 'Curd', icon: 'curd', type: 'v', kind: 'protein', flags: ['milk'] },
  { id: 'egg', name: 'Egg', icon: '🥚', type: 'e', kind: 'protein', flags: ['egg'] },
  { id: 'chicken', name: 'Chicken', icon: 'grilledchicken', type: 'n', kind: 'protein' },
  { id: 'fish', name: 'Fish', icon: 'fishtawa', type: 'n', kind: 'protein', flags: ['fish'] },
  { id: 'prawn', name: 'Prawns', icon: 'prawnmasala', type: 'n', kind: 'protein', flags: ['fish'] },
  { id: 'mutton', name: 'Mutton', icon: 'muttoncurry', type: 'n', kind: 'protein' },
  { id: 'roti', name: 'Roti', icon: 'roti', type: 'v', kind: 'grain', flags: ['gluten'] },
  { id: 'rice', name: 'Rice', icon: 'rice', type: 'v', kind: 'grain' },
  { id: 'millet', name: 'Bajra, jowar, ragi', icon: 'bajraroti', type: 'v', kind: 'grain' },
  { id: 'poha', name: 'Poha', icon: 'pohabowl', type: 'v', kind: 'grain' },
  { id: 'upma', name: 'Upma', icon: 'upma', type: 'v', kind: 'grain', flags: ['gluten'] },
  { id: 'south', name: 'Idli and dosa', icon: 'idli', type: 'v', kind: 'grain' },
  { id: 'oats', name: 'Oats', icon: 'oatsmasala', type: 'v', kind: 'grain' },
  { id: 'bread', name: 'Bread', icon: '🍞', type: 'v', kind: 'grain', flags: ['gluten'] },
];

export const DIETS = {
  veg: { name: 'Veg', hint: 'No egg, no meat', types: ['v'] },
  nonveg: { name: 'Non-veg', hint: 'Meat, fish and egg too', types: ['v', 'e', 'n'] },
  egg: { name: 'Veg and egg', hint: 'Egg, but no meat', types: ['v', 'e'] },
  vegan: { name: 'Vegan', hint: 'No milk, no egg, no meat', types: ['v'], avoid: ['milk'] },
  jain: { name: 'Jain', hint: 'No onion, garlic, potato or root vegetables', types: ['v'], avoid: ['root'] },
};

export const ALLERGIES = { milk: 'Milk', gluten: 'Wheat (gluten)', nuts: 'Nuts and peanuts', soy: 'Soya', fish: 'Fish and prawns' };

// Recipes for one serving. `ing` is grams of each raw ingredient. `spice` is everything with almost no calories.
// `onion` in `ing` is left out for Jain cooking.
const R = (id, name, icon, type, tags, unit, grams, mins, ing, spice, steps, flags = []) =>
  ({ id, name, icon, type, tags, unit, grams, mins, ing, spice, steps, flags });

// Treats for a craving. Each one is small enough to take the place of a snack.
const TREATS = [
  R('warmapple', 'Warm cinnamon apple', '🍎', 'v', [], 'bowl', 150, 8, { apple: 150, jaggery: 5 }, 'Dalchini, a few drops of lemon',
    ['Cut the apple in small pieces.', 'Cook it with the gud and 3 spoons of water for 5 minutes, till soft.', 'Add dalchini and lemon. Eat it warm. It tastes like apple pie.']),
  R('almonddates', 'Dates with almonds', 'dates', 'v', [], '2 dates', 19, 2, { datefruit: 16, almond: 3 }, '',
    ['Open 2 dates and take out the seeds.', 'Put an almond or two in each one.'], ['nuts']),
  R('tilladdu', 'Til gud laddu', 'laddu', 'v', [], 'small laddu', 15, 15, { til: 9, jaggery: 6 }, 'Elaichi',
    ['Roast the til on low heat till it smells nice.', 'Melt the gud with a few drops of water.', 'Mix them, wet your hands, and roll small laddus while it is warm.']),
  R('makhanakheer', 'Small makhana kheer', 'kheer', 'v', [], 'small bowl', 150, 15, { milk: 140, foxnut: 10, jaggery: 6 }, 'Elaichi',
    ['Roast the makhana dry for 4 minutes. Crush half of it.', 'Cook it in the milk on low heat for 8 minutes.', 'Turn off the gas. Add elaichi, then the gud.'], ['milk']),
  R('hotcocoa', 'Hot chocolate', 'coffee', 'v', [], 'cup', 160, 6, { milk: 150, cocoa: 5, jaggery: 6 }, 'A pinch of dalchini',
    ['Mix the cocoa with 2 spoons of warm milk, so it has no lumps.', 'Boil the rest of the milk and stir it in.', 'Turn off the gas, then add the gud.'], ['milk']),
  R('chocbanana', 'Chocolate banana', '🍌', 'v', [], 'small plate', 60, 5, { banana: 50, darkchoc: 10 }, '',
    ['Cut half a banana in round pieces.', 'Melt 2 squares of dark chocolate in a bowl over hot water.', 'Dip each piece and enjoy it slowly.'], ['milk']),
  R('adrakchai', 'Adrak chai with a little gud', 'chai', 'v', [], 'cup', 150, 8, { milk: 75, jaggery: 4 }, 'Adrak, elaichi, tea leaves',
    ['Boil adrak, elaichi and tea leaves in half a cup of water for 3 minutes.', 'Add the milk and boil once more.', 'Turn off the gas, then add the gud. Strain and enjoy.'], ['milk', 'root']),
  R('popcorn', 'Homemade popcorn', '🍿', 'v', [], 'big bowl', 17, 6, { popmakai: 15, oil: 2.5 }, 'Haldi, chaat masala, a little salt',
    ['Heat the oil in a deep pan.', 'Add the makai and put the lid on.', 'Shake the pan till the popping stops. Add the masala.']),
  R('corncup', 'Masala corn cup', '🌽', 'v', [], 'small bowl', 130, 8, { corn: 100, onion: 15, tomato: 15 }, 'Lemon, chaat masala, red chilli',
    ['Boil the sweet corn for 6 minutes.', 'Mix with onion, tomato, lemon and the masala.', 'Eat it warm.']),
  R('tawachaat', 'Crispy aloo chaat', '🥔', 'v', [], 'plate', 150, 20, { potato: 110, onion: 20, tomato: 20, oil: 4 }, 'Lemon, chaat masala, coriander',
    ['Boil the potato and cut it in cubes.', 'Brown it on a hot tawa with the oil till crisp.', 'Mix with onion, tomato, lemon and chaat masala.'], ['root']),
  R('tawafries', 'Tawa fries', '🍟', 'v', [], 'plate', 110, 25, { potato: 130, oil: 4.5 }, 'Red chilli, black pepper, a little salt',
    ['Cut the potato in long pieces. Keep them in water for 10 minutes, then dry them well.', 'Spread them on a hot tawa with the oil. Cover for 5 minutes.', 'Turn them till they are crisp. Add the masala.'], ['root']),
  R('rotipizza', 'Roti pizza', '🍕', 'v', ['paneer'], 'roti pizza', 120, 15, { atta: 30, paneer: 25, capsicum: 30, onion: 15, tomato: 30, oil: 2.5 }, 'Garlic, chilli flakes, ajwain',
    ['Make a roti. Spread tomato, garlic and chilli flakes on it.', 'Add shimla mirch, onion and crumbled paneer.', 'Cover it on a low tawa for 5 minutes, till the bottom is crisp.'], ['milk', 'gluten']),
  R('vegnoodles', 'Masala noodles with sabzi', '🍜', 'v', [], 'bowl', 230, 12, { dryn: 35, veg: 90 }, 'Half of the noodle masala',
    ['Cook peas, gajar and shimla mirch in a little water.', 'Add half a packet of noodles and half of the masala.', 'Cook 3 minutes. A full bowl, with half of the noodles.'], ['gluten']),
  R('momos', 'Steamed veg momos', '🥟', 'v', [], '4 momos', 110, 40, { maida: 35, veg: 60, onion: 10, oil: 2.5 }, 'Garlic, black pepper, soy sauce, a little salt',
    ['Make a soft dough of maida and water. Rest it for 15 minutes.', 'Fry cabbage, gajar and onion for 2 minutes in the oil.', 'Roll small rounds, fill and close them. Steam for 10 minutes.'], ['gluten']),
];
export const TREAT_IDS = [...TREATS.map((f) => f.id), 'jaljeera', 'icecup', 'darkchocolate'];

export const RECIPES = [
  R('paneerbhurji', 'Paneer bhurji', '🧀', 'v', ['paneer'], 'bowl', 170, 15, { paneer: 80, onion: 40, tomato: 60, oil: 5 }, 'Jeera, haldi, red chilli, coriander, salt',
    ['Heat the oil. Fry jeera and onion till soft.', 'Add tomato and spices. Cook 4 minutes.', 'Crumble in the paneer. Cook 3 minutes and add coriander.'], ['milk']),
  R('palakpaneer', 'Palak paneer', '🥬', 'v', ['paneer'], 'bowl', 220, 25, { paneer: 80, spinach: 150, onion: 40, tomato: 40, oil: 5 }, 'Ginger, green chilli, garam masala, salt',
    ['Boil spinach 2 minutes, cool it and blend.', 'Fry onion, ginger and tomato in the oil.', 'Add spinach and spices. Cook 5 minutes.', 'Add paneer cubes and cook 2 minutes.'], ['milk']),
  R('matarpaneer', 'Matar paneer', '🫛', 'v', ['paneer'], 'bowl', 230, 25, { paneer: 70, peas: 60, onion: 40, tomato: 80, oil: 6 }, 'Jeera, haldi, garam masala, salt',
    ['Fry jeera and onion in the oil.', 'Add tomato and spices. Cook till thick.', 'Add peas and a cup of water. Cook 8 minutes.', 'Add paneer and cook 3 minutes.'], ['milk']),
  R('paneertikka', 'Paneer tikka', '🍢', 'v', ['paneer'], 'plate', 200, 25, { paneer: 100, curd: 30, veg: 70, oil: 4 }, 'Kashmiri chilli, garam masala, lemon, salt',
    ['Mix curd, spices and lemon.', 'Coat paneer, capsicum and tomato pieces. Rest 10 minutes.', 'Cook on a hot tawa, turning, till brown at the edges.'], ['milk']),
  R('soyacurry', 'Soya chunks curry', '🟤', 'v', ['soya'], 'bowl', 230, 25, { soya: 40, onion: 50, tomato: 80, oil: 6 }, 'Ginger, jeera, haldi, garam masala, salt',
    ['Boil soya chunks 5 minutes. Squeeze out the water.', 'Fry onion and ginger in the oil. Add tomato and spices.', 'Add soya and a cup of water. Cook 10 minutes.'], ['soy']),
  R('soyabhurji', 'Soya bhurji', '🥘', 'v', ['soya'], 'bowl', 180, 20, { soya: 40, onion: 40, tomato: 50, peas: 30, oil: 5 }, 'Jeera, haldi, chilli, coriander, salt',
    ['Boil soya chunks, squeeze and chop them small.', 'Fry jeera, onion and tomato in the oil.', 'Add peas, soya and spices. Cook 8 minutes.'], ['soy']),
  R('soyaboiled', 'Boiled soya chunks', '🟤', 'v', ['soya'], 'bowl', 150, 12, { soya: 40, onion: 15, tomato: 20 }, 'Black pepper, chaat masala, lemon, coriander, salt',
    ['Boil the soya chunks with salt for 7 minutes.', 'Rinse and squeeze out all the water.', 'Mix with onion, tomato, pepper, chaat masala and lemon.'], ['soy']),
  R('soyasaute', 'Sauteed soya chunks', '🟤', 'v', ['soya'], 'bowl', 180, 18, { soya: 40, onion: 30, capsicum: 50, oil: 5 }, 'Garlic, black pepper, red chilli, lemon, salt',
    ['Boil the soya chunks 7 minutes. Squeeze and cut in half.', 'Heat the oil. Fry garlic and onion for 2 minutes.', 'Add soya, shimla mirch and spices. Saute on high heat 5 minutes till brown. Add lemon.'], ['soy']),
  R('soyapulao', 'Soya pulao', '🍚', 'v', ['soya', 'rice'], 'plate', 280, 30, { rice: 55, soya: 25, veg: 60, onion: 30, oil: 6 }, 'Bay leaf, jeera, garam masala, salt',
    ['Boil soya 5 minutes and squeeze.', 'Fry whole spices and onion in the oil.', 'Add vegetables, soya, washed rice and double water.', 'Cover and cook till the rice is done.'], ['soy']),
  R('tofusabzi', 'Tofu shimla mirch', '🫑', 'v', ['tofu'], 'bowl', 220, 15, { tofu: 130, capsicum: 100, onion: 30, oil: 5 }, 'Black pepper, jeera, lemon, salt',
    ['Brown the tofu cubes in the oil.', 'Add onion and capsicum. Cook on high heat 4 minutes.', 'Add pepper, salt and lemon.'], ['soy']),
  R('tofubhurji', 'Tofu bhurji', '🍳', 'v', ['tofu'], 'bowl', 200, 12, { tofu: 130, onion: 40, tomato: 50, oil: 5 }, 'Haldi, chilli, coriander, salt',
    ['Fry onion and tomato in the oil.', 'Crumble in the tofu with the spices.', 'Cook 5 minutes and add coriander.'], ['soy']),
  R('toordal', 'Dal tadka', '🍲', 'v', ['dal'], 'bowl', 220, 25, { toor: 40, tomato: 40, onion: 20, ghee: 5 }, 'Jeera, haldi, hing, red chilli, salt',
    ['Pressure cook dal with haldi and water, 3 whistles.', 'Heat ghee. Fry jeera, hing, onion and tomato.', 'Pour over the dal and boil 3 minutes.'], ['ghee']),
  R('moongdalbowl', 'Moong dal', '🥣', 'v', ['dal'], 'bowl', 220, 20, { moongdal: 40, tomato: 30, oil: 4 }, 'Jeera, haldi, ginger, salt',
    ['Boil the dal with haldi till soft.', 'Fry jeera, ginger and tomato in the oil.', 'Mix into the dal and boil 2 minutes.']),
  R('dalpalak', 'Dal palak', '🥬', 'v', ['dal'], 'bowl', 240, 25, { masoor: 40, spinach: 80, tomato: 30, oil: 4 }, 'Jeera, haldi, hing, salt',
    ['Cook dal and chopped spinach together till soft.', 'Fry jeera, hing and tomato in the oil.', 'Mix in and boil 2 minutes.']),
  R('sambar', 'Sambar', '🍛', 'v', ['dal'], 'bowl', 230, 30, { toor: 25, veg: 80, tomato: 30, oil: 3 }, 'Sambar powder, tamarind, mustard seeds, curry leaves, salt',
    ['Boil dal till soft.', 'Cook vegetables with tamarind water and sambar powder.', 'Add the dal. Top with mustard and curry leaves fried in oil.']),
  R('rajmacurry', 'Rajma', '🫘', 'v', ['rajma'], 'bowl', 240, 40, { rajma: 50, onion: 40, tomato: 80, oil: 6 }, 'Ginger, jeera, rajma masala, salt',
    ['Soak rajma overnight. Pressure cook till soft.', 'Fry onion, ginger and tomato in the oil with spices.', 'Add rajma with its water. Boil 15 minutes.']),
  R('chole', 'Chole', '🥣', 'v', ['chana'], 'bowl', 240, 40, { chana: 50, onion: 40, tomato: 80, oil: 6 }, 'Ginger, chole masala, amchur, salt',
    ['Soak chana overnight. Pressure cook till soft.', 'Fry onion, ginger and tomato in the oil with spices.', 'Add chana with its water. Boil 15 minutes.']),
  R('kalachanachaat', 'Kala chana chaat', '🥗', 'v', ['chana'], 'bowl', 180, 10, { kalachana: 40, cucumber: 40, tomato: 40, onion: 20 }, 'Chaat masala, lemon, coriander, salt',
    ['Boil soaked kala chana till soft.', 'Mix with chopped vegetables.', 'Add chaat masala and lemon.']),
  R('sproutschaat', 'Sprouts chaat', '🌱', 'v', ['sprouts'], 'bowl', 180, 10, { moong: 40, cucumber: 40, tomato: 40, onion: 20 }, 'Chaat masala, lemon, coriander, salt',
    ['Steam the sprouts 5 minutes.', 'Mix with chopped vegetables.', 'Add chaat masala and lemon.']),
  R('besanchilla', 'Besan chilla', '🥞', 'v', ['besan'], 'chilla', 90, 12, { besan: 30, onion: 15, tomato: 15, oil: 3 }, 'Ajwain, haldi, green chilli, salt',
    ['Mix besan, vegetables, spices and water to a batter.', 'Spread on a hot tawa with a little oil.', 'Cook both sides till golden.']),
  R('paneerchilla', 'Paneer besan chilla', '🥞', 'v', ['besan', 'paneer'], 'chilla', 130, 15, { besan: 30, paneer: 35, onion: 15, tomato: 15, oil: 3 }, 'Ajwain, haldi, green chilli, coriander, salt',
    ['Mix besan, onion, tomato, spices and water to a batter.', 'Spread on a hot tawa with a little oil.', 'Put crumbled paneer on it, fold and cook both sides.'], ['milk']),
  R('adai', 'Mixed dal dosa (adai)', '🥞', 'v', ['dal'], 'dosa', 100, 15, { moongdal: 15, chanadal: 10, urad: 8, rice: 8, onion: 10, oil: 3 }, 'Ginger, red chilli, hing, curry leaves, salt',
    ['Soak the dals and rice overnight.', 'Grind with ginger, chilli and salt to a thick batter.', 'Spread on a hot tawa with a little oil. Cook both sides.']),
  R('soyapoha', 'Soya poha', '🍛', 'v', ['soya', 'poha'], 'plate', 220, 20, { poha: 35, soya: 25, veg: 50, onion: 30, oil: 5 }, 'Mustard seeds, haldi, curry leaves, lemon, salt',
    ['Boil soya chunks 5 minutes, squeeze and chop them small.', 'Fry mustard seeds, onion, vegetables and soya in the oil.', 'Add haldi and rinsed poha. Cook 3 minutes and add lemon.'], ['soy']),
  R('tofusandwich', 'Tofu sandwich', '🥪', 'v', ['bread', 'tofu'], 'sandwich', 170, 12, { bread: 60, tofu: 90, capsicum: 20, oil: 3 }, 'Black pepper, chilli flakes, green chutney, salt',
    ['Crumble the tofu and cook it with shimla mirch and spices for 4 minutes.', 'Fill 2 slices of bread.', 'Toast on a tawa till crisp.'], ['gluten', 'soy']),
  R('gattecurry', 'Gatte ki sabzi', '🍲', 'v', ['besan', 'curd'], 'bowl', 230, 35, { besan: 35, curd: 60, onion: 20, tomato: 40, oil: 7 }, 'Ajwain, jeera, haldi, red chilli, coriander, salt',
    ['Knead besan, ajwain, salt and 1 spoon of curd. Roll into thin logs.', 'Boil the logs 12 minutes and cut into pieces.', 'Fry jeera, onion, tomato and spices. Add curd slowly, then the pieces. Boil 5 minutes.'], ['milk']),
  R('besanshimla', 'Besan shimla mirch', '🫑', 'v', ['besan'], 'bowl', 160, 20, { capsicum: 120, besan: 20, onion: 20, oil: 6 }, 'Jeera, haldi, red chilli, amchur, salt',
    ['Dry roast the besan till it smells nice.', 'Fry jeera, onion and shimla mirch in the oil for 6 minutes.', 'Sprinkle besan and spices. Cover and cook 4 minutes.']),
  R('pitla', 'Besan pitla', '🥣', 'v', ['besan'], 'bowl', 200, 15, { besan: 35, onion: 40, oil: 6 }, 'Rai, jeera, hing, haldi, green chilli, salt',
    ['Mix besan with 1 cup of water, no lumps.', 'Fry rai, jeera, onion and chilli in the oil.', 'Pour in the besan and stir on low heat for 6 minutes till thick.']),
  R('ragisoup', 'Ragi vegetable soup', '🍵', 'v', [], 'bowl', 300, 20, { ragi: 20, veg: 90, onion: 15, oil: 3 }, 'Ginger, garlic, black pepper, salt',
    ['Mix ragi flour in half a cup of plain water.', 'Fry ginger, garlic and vegetables in the oil. Add 2 cups of water and boil 6 minutes.', 'Stir in the ragi mix and cook 5 minutes till smooth.']),
  R('moongsoup', 'Moong dal soup', '🍵', 'v', ['dal'], 'bowl', 300, 20, { moongdal: 25, veg: 50, ghee: 2 }, 'Jeera, haldi, black pepper, salt',
    ['Boil dal, vegetables and haldi till very soft.', 'Blend till smooth and add water.', 'Add jeera fried in ghee, then pepper.'], ['ghee']),
  R('vegbasket', 'Vegetable basket', '🧺', 'v', [], 'plate', 250, 15, { veg: 220, capsicum: 40, oil: 5 }, 'Black pepper, oregano, lemon, salt',
    ['Cut carrot, beans, broccoli, mushroom and shimla mirch into big pieces.', 'Steam for 6 minutes, or grill with the oil.', 'Add pepper, salt and lemon.']),
  R('moongchilla', 'Moong dal chilla', '🥞', 'v', ['dal'], 'chilla', 100, 15, { moongdal: 30, onion: 10, oil: 3 }, 'Ginger, green chilli, salt',
    ['Soak moong dal 3 hours and grind.', 'Spread on a hot tawa with a little oil.', 'Cook both sides till golden.']),
  R('mixsabzi', 'Mix veg sabzi', '🥦', 'v', [], 'bowl', 170, 15, { veg: 170, oil: 5 }, 'Jeera, haldi, coriander powder, salt',
    ['Heat the oil and add jeera.', 'Add vegetables and spices.', 'Cover and cook on low heat till soft.']),
  R('bhindi', 'Bhindi ki sabzi', '🫛', 'v', [], 'bowl', 150, 20, { bhindi: 150, onion: 30, oil: 6 }, 'Jeera, haldi, amchur, salt',
    ['Wash, dry and cut the bhindi.', 'Fry jeera and onion, then add bhindi.', 'Cook open on medium heat till soft. Add amchur.']),
  R('laukisabzi', 'Lauki ki sabzi', '🥒', 'v', [], 'bowl', 180, 20, { lauki: 200, tomato: 40, oil: 4 }, 'Jeera, hing, haldi, salt',
    ['Heat oil with jeera and hing.', 'Add lauki, tomato and spices.', 'Cover and cook 12 minutes.']),
  R('aloogobi', 'Aloo gobi', '🥔', 'v', [], 'bowl', 170, 20, { potato: 80, gobi: 110, oil: 6 }, 'Jeera, haldi, coriander powder, salt',
    ['Heat oil and add jeera.', 'Add potato and gobi with spices.', 'Cover and cook till soft.'], ['root']),
  R('kadaipaneer', 'Kadai paneer', '🧀', 'v', ['paneer'], 'bowl', 220, 20, { paneer: 80, veg: 70, onion: 40, tomato: 70, oil: 6 }, 'Coriander seeds, red chilli, garam masala, salt',
    ['Roast and crush coriander seeds and chilli.', 'Fry onion and tomato in the oil with the crushed spices.', 'Add capsicum, then paneer. Cook 5 minutes.'], ['milk']),
  R('palaksoya', 'Palak soya', '🥬', 'v', ['soya'], 'bowl', 230, 25, { soya: 35, spinach: 130, onion: 40, tomato: 40, oil: 5 }, 'Ginger, jeera, garam masala, salt',
    ['Boil soya chunks 5 minutes and squeeze.', 'Fry onion, ginger and tomato in the oil.', 'Add chopped palak and soya. Cook 8 minutes.'], ['soy']),
  R('soyamatar', 'Soya matar', '🟤', 'v', ['soya'], 'bowl', 230, 25, { soya: 35, peas: 50, onion: 40, tomato: 70, oil: 6 }, 'Jeera, haldi, garam masala, salt',
    ['Boil soya chunks 5 minutes and squeeze.', 'Fry jeera, onion and tomato in the oil with spices.', 'Add peas, soya and a cup of water. Cook 10 minutes.'], ['soy']),
  R('laukichana', 'Lauki chana dal', '🥒', 'v', ['dal'], 'bowl', 250, 30, { chanadal: 40, lauki: 120, tomato: 40, oil: 4 }, 'Jeera, hing, haldi, salt',
    ['Soak chana dal 1 hour.', 'Fry jeera, hing and tomato in the oil.', 'Add lauki, dal and water. Pressure cook 3 whistles.']),
  R('panchmel', 'Panchmel dal', '🍲', 'v', ['dal'], 'bowl', 230, 30, { toor: 15, moongdal: 10, masoor: 10, chanadal: 10, tomato: 40, ghee: 5 }, 'Jeera, hing, haldi, red chilli, salt',
    ['Pressure cook all the dals with haldi.', 'Heat ghee with jeera, hing, chilli and tomato.', 'Pour over the dal and boil 3 minutes.'], ['ghee']),
  R('lobiacurry', 'Lobia masala', '🫘', 'v', ['rajma'], 'bowl', 240, 35, { lobia: 45, onion: 40, tomato: 70, oil: 5 }, 'Ginger, jeera, haldi, garam masala, salt',
    ['Soak lobia 4 hours. Pressure cook till soft.', 'Fry onion, ginger and tomato in the oil with spices.', 'Add lobia with its water. Boil 10 minutes.']),
  R('kadhi', 'Kadhi', '🍲', 'v', ['curd', 'besan'], 'bowl', 250, 25, { curd: 120, besan: 15, oil: 4 }, 'Methi seeds, jeera, haldi, hing, curry leaves, salt',
    ['Whisk curd, besan, haldi and 2 cups of water.', 'Fry methi seeds, jeera and curry leaves in the oil.', 'Pour in the curd mix. Stir and boil 12 minutes.'], ['milk']),
  R('daldhokli', 'Dal dhokli', '🍲', 'v', ['dal', 'roti'], 'bowl', 300, 40, { toor: 30, atta: 35, peanut: 5, tomato: 40, ghee: 4 }, 'Haldi, jeera, tamarind, curry leaves, salt',
    ['Cook toor dal till soft and thin it with water.', 'Roll atta dough thin and cut into pieces.', 'Boil the pieces in the dal 10 minutes.', 'Top with jeera and curry leaves fried in ghee.'], ['gluten', 'nuts', 'ghee']),
  R('palaksabzi', 'Palak ki sabzi', '🥬', 'v', [], 'bowl', 180, 15, { spinach: 200, onion: 30, tomato: 30, oil: 5 }, 'Jeera, haldi, red chilli, salt',
    ['Heat the oil with jeera. Fry onion and tomato.', 'Add chopped palak and spices.', 'Cook open till the water dries.']),
  R('methisabzi', 'Methi ki sabzi', '🌿', 'v', [], 'bowl', 160, 20, { methi: 150, tomato: 40, onion: 30, oil: 5 }, 'Jeera, hing, haldi, red chilli, salt',
    ['Wash and chop the methi.', 'Fry jeera, onion and tomato in the oil.', 'Add methi and spices. Cook till dry.']),
  R('gobimatar', 'Gobi matar', '🥦', 'v', [], 'bowl', 180, 20, { gobi: 130, peas: 40, tomato: 30, oil: 5 }, 'Jeera, haldi, coriander powder, salt',
    ['Heat the oil and add jeera.', 'Add gobi, peas, tomato and spices.', 'Cover and cook on low heat till soft.']),
  R('pattagobi', 'Patta gobi matar', '🥬', 'v', [], 'bowl', 170, 15, { cabbage: 160, peas: 30, oil: 5 }, 'Mustard seeds, haldi, green chilli, salt',
    ['Heat the oil with mustard seeds.', 'Add patta gobi, peas and haldi.', 'Cook on medium heat 8 minutes.']),
  R('baingan', 'Baingan bharta', '🍆', 'v', [], 'bowl', 180, 30, { brinjal: 200, onion: 30, tomato: 50, oil: 6 }, 'Green chilli, garlic, coriander, salt',
    ['Roast the baingan on the flame, peel and mash.', 'Fry onion, garlic and tomato in the oil.', 'Add the mash and cook 6 minutes.']),
  R('karela', 'Karela sabzi', '🥒', 'v', [], 'bowl', 150, 25, { karela: 150, onion: 40, oil: 7 }, 'Saunf, haldi, amchur, salt',
    ['Slice karela thin, rub with salt and rinse.', 'Fry saunf and onion in the oil.', 'Add karela and spices. Cook till crisp.']),
  R('aloopalak', 'Aloo palak', '🥔', 'v', [], 'bowl', 200, 20, { spinach: 130, potato: 80, oil: 5 }, 'Jeera, haldi, red chilli, salt',
    ['Heat oil with jeera. Add small potato pieces.', 'Cover till half done.', 'Add chopped palak and spices. Cook till dry.'], ['root']),
  R('aloomatar', 'Aloo matar', '🥔', 'v', [], 'bowl', 220, 20, { potato: 90, peas: 45, onion: 30, tomato: 60, oil: 6 }, 'Jeera, haldi, coriander powder, garam masala, salt',
    ['Fry jeera, onion and tomato in the oil.', 'Add potato, peas, spices and a cup of water.', 'Cover and cook till the potato is soft.'], ['root']),
  R('alooshimla', 'Aloo shimla mirch', '🫑', 'v', [], 'bowl', 180, 20, { potato: 90, capsicum: 90, onion: 20, oil: 6 }, 'Jeera, haldi, red chilli, amchur, salt',
    ['Heat oil with jeera. Add small potato pieces and cover till half done.', 'Add onion, shimla mirch and spices.', 'Cook open for 6 minutes and add amchur.'], ['root']),
  R('gajarmatar', 'Gajar matar', '🥕', 'v', [], 'bowl', 180, 20, { carrot: 130, peas: 50, oil: 5 }, 'Jeera, haldi, coriander powder, salt',
    ['Heat the oil and add jeera.', 'Add gajar, peas and spices.', 'Cover and cook on low heat till soft.'], ['root']),
  R('beansaloo', 'Beans aloo', '🫛', 'v', [], 'bowl', 180, 20, { beans: 110, potato: 70, oil: 5 }, 'Jeera, haldi, coriander powder, salt',
    ['Heat the oil and add jeera.', 'Add chopped beans, potato and spices.', 'Cover and cook till soft.'], ['root']),
  R('matarmushroom', 'Matar mushroom', '🍄', 'v', [], 'bowl', 220, 20, { mushroom: 120, peas: 50, onion: 40, tomato: 60, oil: 5 }, 'Jeera, haldi, garam masala, salt',
    ['Fry jeera, onion and tomato in the oil with spices.', 'Add mushroom and peas.', 'Cover and cook 10 minutes.']),
  R('kathalsabzi', 'Kathal ki sabzi', '🍈', 'v', [], 'bowl', 200, 35, { kathal: 140, onion: 40, tomato: 50, oil: 7 }, 'Jeera, coriander powder, garam masala, salt',
    ['Boil the kathal pieces till half soft.', 'Fry jeera, onion and tomato in the oil with spices.', 'Add kathal and cook covered 12 minutes.']),
  R('arbisabzi', 'Arbi ki sabzi', '🥔', 'v', [], 'bowl', 160, 25, { arbi: 130, onion: 20, oil: 6 }, 'Ajwain, haldi, red chilli, amchur, salt',
    ['Boil the arbi, peel and press it flat.', 'Fry ajwain and onion in the oil.', 'Add arbi and spices. Cook till crisp.'], ['root']),
  R('sevtamatar', 'Sev tamatar', '🍅', 'v', [], 'bowl', 200, 15, { tomato: 150, onion: 30, sev: 20, oil: 5 }, 'Jeera, hing, haldi, red chilli, salt',
    ['Fry jeera, hing and onion in the oil.', 'Add tomato and spices. Cook till soft, with half a cup of water.', 'Add sev just before you eat.']),
  R('torisabzi', 'Tori ki sabzi', '🥒', 'v', [], 'bowl', 180, 15, { gourd: 200, onion: 30, tomato: 40, oil: 4 }, 'Jeera, hing, haldi, salt',
    ['Heat the oil with jeera and hing. Fry onion and tomato.', 'Add tori and spices.', 'Cover and cook 8 minutes. It leaves its own water.']),
  R('tindasabzi', 'Tinda masala', '🥒', 'v', [], 'bowl', 180, 25, { gourd: 180, onion: 30, tomato: 50, oil: 5 }, 'Jeera, haldi, coriander powder, garam masala, salt',
    ['Fry jeera, onion and tomato in the oil with spices.', 'Add tinda pieces.', 'Cover and cook 15 minutes till soft.']),
  R('kaddusabzi', 'Kaddu ki sabzi', '🎃', 'v', [], 'bowl', 180, 20, { pumpkin: 190, oil: 5, jaggery: 4 }, 'Methi seeds, haldi, red chilli, amchur, salt',
    ['Heat the oil with methi seeds.', 'Add kaddu and spices. Cover till soft.', 'Add a little jaggery and amchur.']),
  R('parwalsabzi', 'Parwal ki sabzi', '🥒', 'v', [], 'bowl', 160, 25, { gourd: 170, onion: 30, oil: 6 }, 'Jeera, haldi, coriander powder, amchur, salt',
    ['Cut the parwal into long pieces.', 'Fry jeera and onion in the oil. Add parwal and spices.', 'Cover and cook till soft, then open till dry.']),
  R('aloomethi', 'Aloo methi', '🌿', 'v', [], 'bowl', 180, 20, { methi: 110, potato: 90, oil: 6 }, 'Jeera, haldi, red chilli, salt',
    ['Heat oil with jeera. Add small potato pieces and cover till half done.', 'Add chopped methi and spices.', 'Cook open till dry.'], ['root']),
  R('chanadaltadka', 'Chana dal tadka', '🍲', 'v', ['dal'], 'bowl', 230, 35, { chanadal: 45, tomato: 40, onion: 20, ghee: 5 }, 'Jeera, haldi, hing, red chilli, salt',
    ['Soak chana dal 1 hour. Pressure cook with haldi, 4 whistles.', 'Heat ghee. Fry jeera, hing, onion and tomato.', 'Mix into the dal and boil 4 minutes.'], ['ghee']),
  R('uraddal', 'Urad dal', '🍲', 'v', ['dal'], 'bowl', 220, 30, { urad: 42, tomato: 30, onion: 20, ghee: 5 }, 'Jeera, ginger, haldi, red chilli, salt',
    ['Cook the dal with haldi till soft.', 'Heat ghee. Fry jeera, ginger, onion and tomato.', 'Mix into the dal and boil 3 minutes.'], ['ghee']),
  R('masoordal', 'Masoor dal', '🍲', 'v', ['dal'], 'bowl', 220, 20, { masoor: 42, tomato: 40, onion: 20, oil: 4 }, 'Jeera, haldi, coriander, salt',
    ['Boil the dal with haldi till soft.', 'Fry jeera, onion and tomato in the oil.', 'Mix into the dal and boil 2 minutes.']),
  R('aloocurry', 'Aloo tamatar curry', '🥔', 'v', [], 'bowl', 240, 20, { potato: 140, tomato: 80, oil: 6 }, 'Jeera, hing, haldi, coriander powder, salt',
    ['Boil and break the potatoes.', 'Fry jeera, hing and tomato in the oil with spices.', 'Add potato and 2 cups of water. Boil 8 minutes.'], ['root']),
  R('jeerarice', 'Jeera rice', '🍚', 'v', ['rice'], 'bowl', 150, 20, { rice: 53, ghee: 4 }, 'Jeera, bay leaf, salt',
    ['Heat ghee with jeera and bay leaf.', 'Add washed rice and double water.', 'Cover and cook till done.'], ['ghee']),
  R('lemonrice', 'Lemon rice', '🍋', 'v', ['rice'], 'plate', 220, 15, { rice: 60, peanut: 8, oil: 5 }, 'Mustard seeds, curry leaves, haldi, green chilli, lemon, salt',
    ['Fry mustard seeds, peanuts, chilli and curry leaves in the oil.', 'Add haldi and cooked rice. Mix well.', 'Turn off the heat and add lemon.'], ['nuts']),
  R('milkwalnut', 'Hot milk with walnuts', '🥛', 'v', [], 'cup', 160, 5, { milk: 150, walnut: 12 }, 'Elaichi or cinnamon',
    ['Heat the milk.', 'Crush 6 walnut halves and add them, or eat them with the milk.', 'Add elaichi. No sugar is needed.'], ['milk', 'nuts']),
  R('haldimilk', 'Haldi milk', '🥛', 'v', [], 'cup', 150, 5, { milk: 150 }, 'Haldi, black pepper, cinnamon',
    ['Heat the milk with a small pinch of haldi and pepper.', 'Boil 2 minutes and drink warm.'], ['milk']),
  R('ragimilk', 'Ragi milk porridge', '🥣', 'v', [], 'bowl', 250, 10, { ragi: 25, milk: 170 }, 'Elaichi, cinnamon',
    ['Mix the ragi flour in half a cup of plain water.', 'Boil the milk and pour in the ragi, stirring.', 'Cook 5 minutes on low heat till thick.'], ['milk']),
  R('palakkhichdi', 'Palak khichdi', '🥬', 'v', ['dal', 'rice'], 'bowl', 290, 25, { rice: 40, moongdal: 30, spinach: 80, ghee: 5 }, 'Jeera, hing, haldi, salt',
    ['Cook rice, dal and haldi with 4 cups of water till soft.', 'Fry jeera and hing in ghee. Add chopped palak.', 'Mix into the khichdi and cook 3 minutes.'], ['ghee']),
  R('masalakhichdi', 'Masala khichdi', '🍲', 'v', ['dal', 'rice'], 'bowl', 290, 25, { rice: 40, toor: 30, veg: 60, tomato: 30, ghee: 5 }, 'Mustard seeds, jeera, haldi, garam masala, salt',
    ['Heat ghee with mustard seeds and jeera.', 'Add vegetables, tomato and spices.', 'Add rice, dal and 3 cups of water. Pressure cook 3 whistles.'], ['ghee']),
  R('soyakhichdi', 'Soya khichdi', '🟤', 'v', ['soya', 'rice'], 'bowl', 290, 25, { rice: 40, moongdal: 15, soya: 20, veg: 50, ghee: 5 }, 'Jeera, haldi, garam masala, salt',
    ['Boil soya chunks 5 minutes, squeeze and chop.', 'Heat ghee with jeera. Add vegetables and soya.', 'Add rice, dal and 4 cups of water. Cook till soft.'], ['soy', 'ghee']),
  R('bajrakhichdi', 'Bajra khichdi', '🌾', 'v', ['millet', 'dal'], 'bowl', 290, 40, { bajra: 45, moongdal: 25, ghee: 5 }, 'Jeera, hing, haldi, salt',
    ['Soak crushed bajra overnight.', 'Pressure cook with moong dal and haldi, 5 whistles.', 'Top with jeera and hing fried in ghee.'], ['ghee']),
  R('thepla', 'Methi thepla', '🫓', 'v', ['roti'], 'thepla', 50, 20, { atta: 30, methi: 15, curd: 10, oil: 3 }, 'Haldi, red chilli, ajwain, salt',
    ['Knead atta, methi, curd and spices to a soft dough.', 'Roll thin.', 'Cook on a hot tawa with a little oil.'], ['gluten', 'milk']),
  R('missiroti', 'Missi roti', '🫓', 'v', ['roti', 'besan'], 'roti', 50, 15, { atta: 18, besan: 17, oil: 1 }, 'Ajwain, haldi, coriander, salt',
    ['Mix atta, besan and spices. Knead with water.', 'Roll into a round.', 'Cook on a hot tawa both sides.'], ['gluten']),
  R('sattudrink', 'Sattu sharbat', '🥤', 'v', ['chana'], 'glass', 280, 5, { sattu: 35 }, 'Lemon, roasted jeera, black salt, mint',
    ['Put sattu in a glass and add a little water. Mix with no lumps.', 'Fill the glass with plain or matka water.', 'Add lemon, jeera and black salt.']),
  R('khichdi', 'Moong dal khichdi', '🍲', 'v', ['dal', 'rice'], 'bowl', 280, 25, { rice: 40, moongdal: 30, veg: 50, ghee: 5 }, 'Jeera, haldi, hing, salt',
    ['Wash rice and dal.', 'Heat ghee with jeera and hing. Add vegetables.', 'Add rice, dal, haldi and 4 cups of water. Cook till soft.'], ['ghee']),
  R('vegpulao', 'Vegetable pulao', '🍚', 'v', ['rice'], 'plate', 240, 25, { rice: 60, veg: 80, onion: 20, oil: 6 }, 'Bay leaf, jeera, garam masala, salt',
    ['Fry whole spices and onion in the oil.', 'Add vegetables and washed rice.', 'Add double water, cover and cook.']),
  R('curdrice', 'Curd rice', '🍚', 'v', ['rice', 'curd'], 'bowl', 250, 15, { rice: 45, curd: 130, oil: 3 }, 'Mustard seeds, curry leaves, ginger, salt',
    ['Mash cooked rice while warm. Let it cool.', 'Mix in curd and salt.', 'Top with mustard and curry leaves fried in oil.'], ['milk']),
  R('pohabowl', 'Kanda poha', '🍛', 'v', ['poha'], 'plate', 180, 15, { poha: 50, veg: 40, onion: 30, peanut: 8, oil: 5 }, 'Mustard seeds, haldi, curry leaves, lemon, salt',
    ['Rinse the poha and drain it.', 'Fry mustard seeds, peanuts and onion in the oil.', 'Add vegetables, haldi and poha. Cook 3 minutes and add lemon.'], ['nuts']),
  R('upma', 'Vegetable upma', '🥘', 'v', ['upma'], 'plate', 220, 15, { suji: 50, veg: 50, onion: 20, oil: 6 }, 'Mustard seeds, curry leaves, ginger, salt',
    ['Roast the suji till it smells nutty.', 'Fry mustard, onion and vegetables in the oil.', 'Add water, boil, then stir in the suji till thick.'], ['gluten']),
  R('daliyaveg', 'Namkeen daliya', '🥣', 'v', [], 'bowl', 260, 20, { daliya: 50, veg: 70, moongdal: 10, oil: 4 }, 'Jeera, haldi, salt',
    ['Roast the daliya 3 minutes.', 'Fry jeera and vegetables in the oil.', 'Add daliya, dal and 3 cups of water. Cook till soft.'], ['gluten']),
  R('daliyakhichdi', 'Daliya khichdi', '🥣', 'v', [], 'bowl', 290, 25, { daliya: 40, moongdal: 25, veg: 60, tomato: 20, ghee: 4 }, 'Jeera, hing, haldi, salt',
    ['Dry roast the daliya 3 minutes.', 'Heat ghee with jeera and hing. Add vegetables and tomato.', 'Add daliya, dal, haldi and 4 cups of water. Pressure cook 3 whistles.'], ['gluten', 'ghee']),
  R('daliyamilk', 'Milk daliya', '🥣', 'v', [], 'bowl', 270, 20, { daliya: 35, milk: 180 }, 'Elaichi, cinnamon',
    ['Dry roast the daliya 3 minutes.', 'Boil it in 1 cup of water till soft.', 'Add milk and elaichi. Cook 5 minutes. No sugar is needed.'], ['gluten', 'milk']),
  R('oatsmilk', 'Oats with milk and banana', '🥣', 'v', ['oats'], 'bowl', 300, 8, { oats: 40, milk: 200, banana: 60 }, 'Cinnamon',
    ['Boil the oats in milk 4 minutes.', 'Top with banana slices and cinnamon.'], ['milk']),
  R('oatsmasala', 'Masala oats', '🥣', 'v', ['oats'], 'bowl', 260, 12, { oats: 45, veg: 70, onion: 20, oil: 4 }, 'Jeera, haldi, black pepper, salt',
    ['Fry jeera, onion and vegetables in the oil.', 'Add oats and 2 cups of water.', 'Cook 5 minutes till thick.']),
  R('ragidosa', 'Ragi dosa', '🫓', 'v', ['millet'], 'dosa', 90, 15, { ragi: 35, onion: 10, oil: 3 }, 'Jeera, green chilli, curry leaves, salt',
    ['Mix ragi flour, onion, spices and water to a thin batter.', 'Pour on a hot tawa.', 'Add a little oil and cook till crisp.']),
  R('eggbhurji', 'Egg bhurji', '🍳', 'e', ['egg'], 'plate', 170, 10, { egg: 100, onion: 40, tomato: 40, oil: 5 }, 'Haldi, chilli, coriander, salt',
    ['Fry onion and tomato in the oil.', 'Break in 2 eggs with the spices.', 'Stir till cooked. Add coriander.'], ['egg']),
  R('omelette', 'Masala omelette', '🍳', 'e', ['egg'], 'omelette', 130, 8, { egg: 100, onion: 20, tomato: 20, oil: 4 }, 'Green chilli, coriander, salt',
    ['Beat 2 eggs with chopped vegetables and salt.', 'Pour on a hot pan with oil.', 'Cook both sides.'], ['egg']),
  R('eggwhiteomelette', 'Egg white omelette', '🍳', 'e', ['egg'], 'omelette', 200, 8, { egg: 50, eggwhite: 100, onion: 25, tomato: 25, oil: 4 }, 'Green chilli, coriander, black pepper, salt',
    ['Beat 1 whole egg and 3 egg whites with the vegetables and salt.', 'Pour on a hot pan with oil.', 'Cook both sides.'], ['egg']),
  R('eggcurry', 'Egg curry', '🥚', 'e', ['egg'], 'bowl', 240, 25, { egg: 100, onion: 50, tomato: 80, oil: 6 }, 'Ginger, haldi, garam masala, salt',
    ['Boil 2 eggs and peel.', 'Fry onion, ginger and tomato in the oil with spices.', 'Add water and eggs. Cook 6 minutes.'], ['egg']),
  R('chickencurry', 'Ghar ka chicken curry', '🍗', 'n', ['chicken'], 'bowl', 250, 35, { chicken: 130, onion: 50, tomato: 80, oil: 7 }, 'Ginger, garlic, haldi, garam masala, salt',
    ['Fry onion, ginger and garlic in the oil.', 'Add tomato and spices. Cook till thick.', 'Add chicken and a cup of water. Cover and cook 20 minutes.']),
  R('chickentikka', 'Chicken tikka', '🍢', 'n', ['chicken'], 'plate', 170, 30, { chicken: 150, curd: 30, oil: 4 }, 'Kashmiri chilli, ginger, garlic, lemon, salt',
    ['Mix curd, spices and lemon. Coat the chicken.', 'Rest 15 minutes.', 'Cook on a hot tawa or grill till done inside.'], ['milk']),
  R('chickenpulao', 'Chicken pulao', '🍚', 'n', ['chicken', 'rice'], 'plate', 300, 40, { rice: 60, chicken: 100, onion: 40, oil: 7 }, 'Whole spices, ginger, garlic, salt',
    ['Brown the onion with whole spices in the oil.', 'Add chicken, ginger and garlic. Cook 6 minutes.', 'Add rice and double water. Cover and cook.']),
  R('fishcurry', 'Fish curry', '🐟', 'n', ['fish'], 'bowl', 240, 25, { fish: 140, onion: 40, tomato: 70, oil: 6 }, 'Mustard seeds, haldi, chilli, tamarind, salt',
    ['Rub fish with haldi and salt.', 'Fry mustard seeds, onion and tomato in the oil.', 'Add tamarind water and fish. Cook 8 minutes.'], ['fish']),
  R('fishtawa', 'Tawa fish', '🐟', 'n', ['fish'], 'plate', 150, 15, { fish: 150, oil: 6 }, 'Haldi, chilli, ginger, garlic, lemon, salt',
    ['Coat the fish with spices and lemon.', 'Rest 10 minutes.', 'Cook on a hot tawa 4 minutes each side.'], ['fish']),
  R('prawnmasala', 'Prawn masala', '🦐', 'n', ['prawn'], 'bowl', 200, 20, { prawn: 130, onion: 50, tomato: 70, oil: 6 }, 'Ginger, garlic, haldi, chilli, salt',
    ['Fry onion, ginger and garlic in the oil.', 'Add tomato and spices. Cook till thick.', 'Add prawns and cook 5 minutes.'], ['fish']),
  R('muttoncurry', 'Mutton curry', '🍖', 'n', ['mutton'], 'bowl', 250, 60, { mutton: 130, onion: 50, tomato: 70, oil: 7 }, 'Ginger, garlic, whole spices, haldi, salt',
    ['Fry onion, ginger and garlic in the oil.', 'Add mutton and spices. Cook 10 minutes.', 'Add tomato and water. Pressure cook 5 whistles.']),
];

// Simple foods: calories, protein, carbs, fat, fibre for one unit.
const F = (id, name, icon, type, tags, unit, grams, kcal, protein, carbs, fat, fibre, flags = []) =>
  ({ id, name, icon, type, tags, unit, grams, kcal, protein, carbs, fat, fibre, flags });

const SIMPLE = [
  F('roti', 'Roti', '🫓', 'v', ['roti'], 'roti', 40, 99, 3.3, 19.8, 0.5, 3.3, ['gluten']),
  F('rotighee', 'Roti with ghee', '🫓', 'v', ['roti'], 'roti', 43, 126, 3.3, 19.8, 3.5, 3.3, ['gluten', 'ghee']),
  F('bajraroti', 'Bajra roti', '🌾', 'v', ['millet'], 'roti', 55, 139, 4.4, 24.8, 2.2, 4.6),
  F('jowarroti', 'Jowar roti', '🌾', 'v', ['millet'], 'roti', 55, 134, 4, 27, 0.7, 4),
  F('paratha', 'Plain paratha', '🫓', 'v', ['roti'], 'paratha', 60, 200, 4.4, 26, 8, 4.4, ['gluten']),
  F('alooparatha', 'Aloo paratha', '🥔', 'v', ['roti'], 'paratha', 110, 250, 5.5, 36, 9, 5, ['gluten', 'root']),
  F('paneerparatha', 'Paneer paratha', '🧀', 'v', ['roti', 'paneer'], 'paratha', 110, 290, 10.5, 30, 14, 4.4, ['gluten', 'milk']),
  F('puri', 'Puri', '🫓', 'v', ['roti'], 'puri', 25, 100, 1.7, 11, 5.5, 1.5, ['gluten']),
  F('naan', 'Naan', '🫓', 'v', ['roti'], 'naan', 90, 260, 8, 45, 5, 2, ['gluten', 'milk']),
  F('rice', 'Cooked rice', '🍚', 'v', ['rice'], 'bowl', 150, 195, 4, 42, 0.4, 0.8),
  F('brownrice', 'Cooked brown rice', '🍚', 'v', ['rice'], 'bowl', 150, 177, 4.3, 37, 1.3, 2.2),
  F('vegbiryani', 'Veg biryani', '🍛', 'v', ['rice'], 'plate', 250, 390, 8, 58, 13, 6),
  F('chickenbiryani', 'Chicken biryani', '🍛', 'n', ['chicken', 'rice'], 'plate', 300, 480, 25, 56, 17, 4, ['milk']),
  F('muttonbiryani', 'Mutton biryani', '🍛', 'n', ['mutton', 'rice'], 'plate', 300, 520, 24, 56, 22, 4, ['milk']),
  F('idli', 'Idli', '⚪', 'v', ['south'], 'idli', 40, 55, 1.8, 11, 0.2, 0.8),
  F('dosa', 'Plain dosa', '🥞', 'v', ['south'], 'dosa', 80, 150, 3.5, 25, 4, 1.3),
  F('masaladosa', 'Masala dosa', '🥞', 'v', ['south'], 'dosa', 180, 300, 6, 45, 10.5, 3.5, ['root']),
  F('uttapam', 'Uttapam', '🥞', 'v', ['south'], 'uttapam', 130, 210, 5.5, 34, 5.5, 2.5),
  F('meduvada', 'Medu vada', '🍩', 'v', ['south'], 'vada', 50, 135, 4, 13, 7.5, 2.5),
  F('coconutchutney', 'Coconut chutney', '🥥', 'v', [], '2 spoons', 30, 60, 1.2, 3, 5, 1.5),
  F('bread', 'Brown bread', '🍞', 'v', ['bread'], 'slice', 30, 74, 2.7, 13, 1, 1.6, ['gluten']),
  F('vegsandwich', 'Vegetable sandwich', '🥪', 'v', ['bread'], 'sandwich', 130, 220, 7, 33, 6.5, 4.5, ['gluten', 'milk']),
  F('paneersandwich', 'Paneer sandwich', '🥪', 'v', ['bread', 'paneer'], 'sandwich', 140, 290, 14.5, 29, 13, 3.8, ['gluten', 'milk']),
  F('eggsandwich', 'Egg sandwich', '🥪', 'e', ['bread', 'egg'], 'sandwich', 140, 280, 14.5, 28, 12, 3.4, ['gluten', 'egg']),
  F('chickensandwich', 'Chicken sandwich', '🥪', 'n', ['bread', 'chicken'], 'sandwich', 150, 280, 20, 28, 9.5, 3.4, ['gluten']),
  F('peanutbutterbread', 'Peanut butter toast', '🥜', 'v', ['bread'], 'slice', 46, 168, 6.7, 16, 9, 2.6, ['gluten', 'nuts']),
  F('dhokla', 'Dhokla', '🟨', 'v', ['besan'], 'piece', 40, 65, 2.8, 9.5, 1.8, 1.2),
  F('curd', 'Curd', 'bowl #fdfcf6 #ece6d4', 'v', ['curd'], 'bowl', 150, 92, 5, 7, 4.8, 0, ['milk']),
  F('greekcurd', 'Hung curd', 'bowl #fdfcf6 #ece6d4', 'v', ['curd'], 'bowl', 120, 110, 10, 6, 5, 0, ['milk']),
  F('raita', 'Cucumber raita', '🥒', 'v', ['curd'], 'bowl', 150, 72, 3.8, 6.3, 3.5, 0.5, ['milk']),
  F('buttermilk', 'Chaas', '🥛', 'v', ['curd'], 'glass', 250, 40, 2, 3, 2, 0, ['milk']),
  F('lassi', 'Sweet lassi', '🥛', 'v', ['curd'], 'glass', 250, 190, 5.5, 29, 5.5, 0, ['milk']),
  F('warmmilk', 'Warm milk', '🥛', 'v', [], 'cup', 150, 87, 4.8, 7.2, 4.5, 0, ['milk']),
  F('milk', 'Toned milk', '🥛', 'v', [], 'glass', 250, 145, 8, 12, 7.5, 0, ['milk']),
  F('soymilk', 'Soya milk', '🥛', 'v', ['soya'], 'glass', 250, 110, 8, 9, 4.5, 1.5, ['soy']),
  F('paneercubes', 'Fresh paneer', '🧀', 'v', ['paneer'], '50 g', 50, 145, 9.2, 1.8, 11.3, 0, ['milk']),
  F('cheese', 'Cheese slice', '🧀', 'v', [], 'slice', 20, 62, 4, 0.8, 5, 0, ['milk']),
  F('boiledegg', 'Boiled egg', '🥚', 'e', ['egg'], 'egg', 50, 72, 6.3, 0.4, 4.8, 0, ['egg']),
  F('eggwhite', 'Egg white', '🥚', 'e', ['egg'], 'white', 33, 17, 3.6, 0.2, 0.1, 0, ['egg']),
  F('butterchicken', 'Butter chicken', '🍗', 'n', ['chicken'], 'bowl', 240, 400, 28, 11, 27, 2, ['milk', 'nuts']),
  F('tandoorichicken', 'Tandoori chicken', '🍗', 'n', ['chicken'], 'leg piece', 120, 190, 25, 3, 8.5, 0.5, ['milk']),
  F('grilledchicken', 'Grilled chicken breast', '🍗', 'n', ['chicken'], '100 g', 100, 165, 31, 0, 3.6, 0),
  F('dalmakhani', 'Dal makhani', '🍲', 'v', ['dal'], 'bowl', 230, 300, 11, 28, 16, 8, ['milk']),
  F('salad', 'Green salad', '🥗', 'v', [], 'plate', 150, 35, 1.8, 6, 0.4, 2.5),
  F('soup', 'Vegetable soup', '🍵', 'v', [], 'bowl', 250, 75, 2.5, 12, 1.8, 3),
  F('banana', 'Banana', '🍌', 'v', [], 'banana', 100, 95, 1.1, 22, 0.3, 2.2),
  F('kiwi', 'Kiwi', '🥝', 'v', [], 'kiwi', 70, 43, 0.8, 8.2, 0.4, 2.1),
  F('apple', 'Apple', '🍎', 'v', [], 'apple', 150, 78, 0.4, 17, 0.3, 3.6),
  F('orange', 'Orange', '🍊', 'v', [], 'orange', 130, 61, 1.2, 12.2, 0.1, 3),
  F('papaya', 'Papaya', '🧡', 'v', [], 'bowl', 150, 65, 0.8, 13.7, 0.4, 2.6),
  F('guava', 'Guava', '🍐', 'v', [], 'guava', 100, 68, 2.6, 8.9, 1, 5.4),
  F('mango', 'Mango', '🥭', 'v', [], 'bowl', 150, 90, 1.2, 20, 0.6, 2.4),
  F('watermelon', 'Watermelon', '🍉', 'v', [], 'bowl', 200, 60, 1.2, 14, 0.3, 0.8),
  F('almonds', 'Almonds', 'almonds', 'v', [], '10 almonds', 12, 70, 2.5, 1.1, 6, 1.5, ['nuts']),
  F('peanuts', 'Roasted peanuts', '🥜', 'v', [], 'handful', 25, 146, 6.2, 3.3, 12.3, 2.1, ['nuts']),
  F('walnuts', 'Walnuts', 'walnuts', 'v', [], '6 halves', 12, 80, 1.8, 1.2, 7.8, 0.8, ['nuts']),
  F('roastedchana', 'Roasted chana', 'roastedchana', 'v', ['chana'], 'handful', 30, 111, 6.7, 14.1, 1.8, 4.2),
  F('makhana', 'Roasted makhana', 'makhana', 'v', [], 'bowl', 20, 90, 1.9, 15, 2.2, 1.5),
  F('flax', 'Alsi (flax) powder', '🌾', 'v', [], 'spoon', 10, 45, 1.9, 1.1, 3.6, 2.6),
  F('pumpkinseeds', 'Pumpkin seeds', '🎃', 'v', [], 'spoon', 10, 57, 3, 1.1, 4.9, 0.6),
  F('til', 'Roasted til', '⚪', 'v', [], 'spoon', 9, 50, 1.8, 1, 4.3, 1.2),
  F('raisins', 'Soaked kishmish', '🍇', 'v', [], 'spoon', 15, 45, 0.5, 10.8, 0.1, 0.7),
  F('amla', 'Amla', '🟢', 'v', [], 'amla', 50, 20, 0.4, 2.8, 0.2, 2.2),
  F('sweetpotato', 'Boiled shakarkandi', '🍠', 'v', [], 'piece', 100, 105, 1.3, 23, 0.3, 3.5, ['root']),
  F('dates', 'Dates', '🌴', 'v', [], '2 dates', 16, 45, 0.4, 11.5, 0, 1.2),
  F('chai', 'Milk tea with sugar', '☕', 'v', [], 'cup', 150, 75, 2, 11, 2.2, 0, ['milk']),
  F('chainosugar', 'Milk tea, no sugar', '☕', 'v', [], 'cup', 150, 40, 2, 3, 2.2, 0, ['milk']),
  F('coffee', 'Milk coffee with sugar', '☕', 'v', [], 'cup', 150, 80, 2.4, 11.5, 2.4, 0, ['milk']),
  F('blackcoffee', 'Black coffee', '☕', 'v', [], 'cup', 200, 4, 0.2, 0, 0, 0),
  { ...F('coconutwater', 'Coconut water', '🥥', 'v', [], 'glass', 250, 48, 1.8, 9, 0.5, 2.5), careful: true, tip: 'It has a lot of potassium. With a kidney or heart problem, or blood pressure tablets, ask your doctor first.' },
  F('nimbupani', 'Nimbu pani, sweet', '🍋', 'v', [], 'glass', 250, 60, 0, 15, 0, 0),
  F('juice', 'Fruit juice', '🧃', 'v', [], 'glass', 250, 115, 1, 27, 0.3, 0.5),
  F('cola', 'Cola', '🥤', 'v', [], 'can', 300, 126, 0, 32, 0, 0),
  F('whey', 'Whey protein', '💪', 'v', [], 'scoop', 30, 120, 24, 3, 1.5, 0, ['milk']),
  F('samosa', 'Samosa', '🥟', 'v', [], 'samosa', 80, 260, 4.5, 28, 14.5, 3, ['gluten', 'root']),
  F('pakora', 'Pakora', '🧆', 'v', ['besan'], '4 pieces', 80, 230, 6, 21, 13.5, 3.5),
  F('vadapav', 'Vada pav', '🍔', 'v', ['bread'], 'vada pav', 140, 300, 8, 43, 11, 4, ['gluten', 'root']),
  F('pavbhaji', 'Pav bhaji', '🍛', 'v', ['bread'], 'plate', 300, 420, 11, 61, 15, 8, ['gluten', 'milk', 'root']),
  F('panipuri', 'Pani puri', '🫧', 'v', [], '6 pieces', 150, 210, 4.5, 33, 7, 3.5, ['gluten', 'root']),
  F('bhelpuri', 'Bhel puri', '🥗', 'v', [], 'plate', 120, 230, 6, 38, 6.5, 4, ['gluten', 'root', 'nuts']),
  F('momosveg', 'Veg momos', '🥟', 'v', [], '6 pieces', 150, 240, 7, 42, 5, 3, ['gluten']),
  F('momoschicken', 'Chicken momos', '🥟', 'n', ['chicken'], '6 pieces', 150, 280, 16, 36, 8, 2, ['gluten']),
  F('noodles', 'Instant noodles', '🍜', 'v', [], 'packet', 250, 320, 7, 46, 12, 2.5, ['gluten']),
  F('pizza', 'Veg pizza', '🍕', 'v', ['bread'], 'slice', 100, 250, 10, 31, 9.5, 2, ['gluten', 'milk']),
  F('burgerveg', 'Veg burger', '🍔', 'v', ['bread'], 'burger', 170, 390, 10, 53, 15, 4.5, ['gluten', 'milk', 'root']),
  F('burgerchicken', 'Chicken burger', '🍔', 'n', ['bread', 'chicken'], 'burger', 180, 430, 20, 43, 20, 2.5, ['gluten', 'milk']),
  F('fries', 'French fries', '🍟', 'v', [], 'medium', 110, 340, 3.7, 44, 16.5, 4, ['root']),
  F('chips', 'Potato chips', '🥔', 'v', [], 'small packet', 30, 161, 2, 16, 10, 1.2, ['root']),
  F('biscuit', 'Glucose biscuits', '🍪', 'v', [], '4 biscuits', 22, 100, 1.5, 17, 2.9, 0.4, ['gluten', 'milk']),
  F('gulabjamun', 'Gulab jamun', '🟤', 'v', [], 'piece', 45, 145, 2, 23, 5, 0.2, ['gluten', 'milk']),
  F('jalebi', 'Jalebi', '🥨', 'v', [], 'piece', 40, 150, 1.2, 25, 5, 0.3, ['gluten']),
  F('laddu', 'Besan laddu', '🟠', 'v', ['besan'], 'laddu', 40, 185, 3.5, 20, 10, 1.6, ['ghee']),
  F('kheer', 'Rice kheer', '🍚', 'v', ['rice'], 'bowl', 150, 215, 5.5, 33, 6.5, 0.4, ['milk']),
  F('icecream', 'Ice cream', '🍨', 'v', [], 'scoop', 65, 135, 2.3, 16, 7, 0.3, ['milk']),
  F('darkchocolate', 'Dark chocolate', '🍫', 'v', [], '2 squares', 10, 60, 0.8, 3.5, 4.3, 1.1),
  F('icecup', 'Small ice cream cup', '🍨', 'v', [], 'small cup', 50, 104, 1.8, 12, 5.5, 0.2, ['milk']),
  { ...F('jaljeera', 'Jaljeera', 'nimbupani', 'v', [], 'glass', 250, 15, 0.5, 3, 0.1, 0.8), mins: 5, ing: {}, spice: 'Roasted jeera powder, pudina, lemon, a pinch of black salt', recipe: true, steps: ['Crush the pudina with jeera powder and black salt.', 'Add lemon and a glass of cool water. Stir and drink.'] },
  F('chocolate', 'Milk chocolate', '🍫', 'v', [], '4 squares', 25, 134, 1.9, 15, 7.5, 0.8, ['milk']),
];

// Drinks made with things every Indian kitchen has. All are made fresh and warm, so nothing goes in a fridge.
// `need` is what one glass takes, `tip` is what to be careful with, `most` is how many are enough in a meal.
const D = (id, name, kcal, mins, need, steps, tip, flags = []) =>
  ({ ...F(id, name, '🍵', 'v', [], 'glass', 250, kcal, 0, kcal > 3 ? 1 : 0, 0, 0, flags), mins, ing: {}, spice: '', need, steps, tip, most: 1, recipe: true });
const MORNING = [
  D('jeerawater', 'Jeera water', 4, 8, [['Jeera', '1 teaspoon'], ['Water', '1½ glasses']], ['Boil the jeera in the water for 5 minutes.', 'Strain it and drink it warm.']),
  D('cinnamonwater', 'Dalchini (cinnamon) water', 2, 10, [['Dalchini', '1 small piece, 1 inch'], ['Water', '1½ glasses']], ['Boil the dalchini in the water for 7 minutes.', 'Strain it and drink it warm.'],
    'One small piece a day is enough. The common dalchini can harm the liver in big amounts. Pregnant, liver problem or blood thinner tablets: ask your doctor first.'),
  D('lemonwater', 'Lemon water, no sugar', 5, 2, [['Lemon', 'half'], ['Warm water', '1 glass']], ['Warm the water. It should not be very hot.', 'Squeeze in the lemon and drink.'], 'Skip it if you have acidity. Rinse your mouth after it, lemon is hard on the teeth.'),
  D('saunfwater', 'Saunf water', 4, 8, [['Saunf', '1 teaspoon'], ['Water', '1½ glasses']], ['Boil the saunf in the water for 5 minutes.', 'Strain it and drink it warm.']),
  D('ajwainwater', 'Ajwain water', 3, 8, [['Ajwain', 'half a teaspoon'], ['Water', '1½ glasses']], ['Boil the ajwain in the water for 5 minutes.', 'Strain it and drink it warm.'], 'Half a teaspoon is enough. Skip it in pregnancy.'),
  D('dhaniawater', 'Dhania seed water', 3, 8, [['Dhania seeds', '1 teaspoon'], ['Water', '1½ glasses']], ['Boil the dhania seeds in the water for 5 minutes.', 'Strain it and drink it warm.']),
  D('methiwater', 'Methi seed water', 4, 5, [['Methi seeds', '1 teaspoon'], ['Water', '1 glass']], ['Soak the methi in the water at night. It can stay on the kitchen shelf.', 'In the morning warm it, strain it and drink.'], 'It can lower blood sugar. With diabetes tablets ask your doctor first. Skip it in pregnancy.'),
  D('gingerwater', 'Adrak (ginger) water', 3, 8, [['Adrak', '1 small piece, crushed'], ['Water', '1½ glasses']], ['Boil the adrak in the water for 5 minutes.', 'Strain it and drink it warm.'], 'Skip it if it gives you acidity.', ['root']),
  D('tulsiwater', 'Tulsi water', 2, 7, [['Tulsi leaves', '6 to 8'], ['Water', '1½ glasses']], ['Boil the leaves in the water for 5 minutes.', 'Strain it and drink it warm.']),
  D('haldiwater', 'Haldi water', 3, 5, [['Haldi', '1 small pinch'], ['Black pepper', '1 small pinch'], ['Water', '1 glass']], ['Boil the water with haldi and pepper for 2 minutes.', 'Drink it warm.'], 'A pinch is enough. Gallstones or blood thinner tablets: ask your doctor first.'),
];
// Teas for the morning or the snack. They have almost no calories, so they are a good swap for sweet chai and cold drinks.
const TEAS = [
  D('bluepeatea', 'Blue pea tea', 2, 6, [['Dried blue pea flowers (aparajita)', '5 to 6'], ['Hot water', '1 cup'], ['Lemon', 'a few drops']], ['Pour the hot water over the flowers.', 'Wait 5 minutes till it is deep blue, then strain it.', 'Add lemon and it turns purple.'], 'One or two cups a day are enough. Pregnant or breastfeeding: ask your doctor first.'),
  D('lemongrasstea', 'Lemongrass tea', 2, 8, [['Lemongrass', '2 long leaves, cut'], ['Water', '1½ cups']], ['Boil the lemongrass in the water for 5 minutes.', 'Strain it and drink it warm.'], 'Skip it in pregnancy. With a kidney problem ask your doctor first.'),
  D('pudinatea', 'Pudina (mint) tea', 2, 7, [['Pudina leaves', '10 to 12'], ['Hot water', '1 cup']], ['Pour the hot water over the leaves and cover the cup.', 'Wait 5 minutes, then strain it.'], 'Skip it if you have acidity.'),
  D('gurhaltea', 'Gurhal (hibiscus) tea', 3, 8, [['Dried hibiscus petals, sold for tea', '1 teaspoon'], ['Hot water', '1 cup']], ['Pour the hot water over the petals.', 'Wait 5 minutes till it is deep red, then strain it.'], 'It can lower blood pressure and sugar a little. With tablets for them, ask your doctor first. Skip it when pregnant or breastfeeding.'),
].map((f) => ({ ...f, unit: 'cup', grams: 200 }));
// Green tea has caffeine and is not for an empty stomach. Chamomile is for the evening. So they are not morning drinks.
const DAY_TEAS = [
  D('greentea', 'Green tea', 2, 4, [['Green tea', '1 teaspoon or 1 bag'], ['Hot water', '1 cup']], ['Let the boiled water stand for 2 minutes.', 'Pour it over the tea and wait 2 to 3 minutes.', 'Strain it. No sugar.'], 'It has a little caffeine, so not in the evening. Drink it 1 hour away from meals, because tea blocks iron.'),
  D('chamomiletea', 'Chamomile tea', 2, 6, [['Dried chamomile flowers', '1 teaspoon or 1 bag'], ['Hot water', '1 cup']], ['Pour the hot water over the flowers and cover the cup.', 'Wait 5 minutes, then strain it.'], 'Skip it if daisies or marigold give you an allergy. Pregnant, breastfeeding, or on blood thinner or birth control tablets: ask your doctor first.'),
].map((f) => ({ ...f, unit: 'cup', grams: 200 }));
// Home kadhas with a little gud. None is proven to do more than warm you, and every tip says who should leave it.
const NOT_NOW = 'One glass of kadha a day is enough. Not in pregnancy, or when you could be pregnant.';
export const KADHAS = [
  D('adrakgudkadha', 'Adrak, dalchini and gud kadha', 40, 10, [['Adrak', '1 inch, crushed'], ['Dalchini', '1 small piece, half an inch'], ['Gud', '2 teaspoons (10 g)'], ['Water', '1½ glasses']], ['Boil adrak and dalchini in the water for 8 minutes, till 1 glass is left.', 'Turn off the gas and stir in the gud.', 'Strain it and drink it warm.'], `${NOT_NOW} With a liver problem, diabetes or blood thinner tablets ask your doctor first. Skip it if you have acidity.`),
  D('ajwaingudkadha', 'Ajwain gud kadha', 40, 8, [['Ajwain', 'half a teaspoon'], ['Gud', '2 teaspoons (10 g)'], ['Water', '1½ glasses']], ['Boil the ajwain in the water for 5 minutes.', 'Turn off the gas and stir in the gud.', 'Strain it and drink it warm.'], NOT_NOW),
  { ...D('tilgudkadha', 'Til gud kadha', 91, 10, [['Til', '1 tablespoon (9 g)'], ['Gud', '2 teaspoons (10 g)'], ['Water', '1½ glasses']], ['Roast the til for 2 minutes and crush it.', 'Boil it in the water for 5 minutes.', 'Turn off the gas, stir in the gud and drink it warm with the til.'], NOT_NOW), protein: 1.8, fat: 4.3, fibre: 1.2 },
  D('suvawater', 'Suva (shepu seed) water', 4, 8, [['Suva seeds', '1 teaspoon'], ['Water', '1½ glasses']], ['Crush the seeds lightly.', 'Boil them in the water for 5 minutes.', 'Strain it and drink it warm.'], NOT_NOW),
].map((f) => ({ ...f, carbs: f.kcal > 9 ? 10 : 1, grams: 200 }));
export const HERB_TEAS = [...TEAS, ...DAY_TEAS, ...KADHAS].map((f) => f.id);
export const MORNING_DRINKS = [...MORNING, ...TEAS].map((f) => f.id);
// Meal 1 offers coconut water too. It has calories, so the app never picks it by itself.
export const FIRST_DRINKS = [...MORNING_DRINKS, 'coconutwater'];
const CHIA = { ...F('chia', 'Chia seeds in water', '🥛', 'v', [], 'glass', 255, 24, 0.8, 0.4, 1.5, 1.7), mins: 30, ing: {}, spice: '', recipe: true, most: 2,
  need: [['Chia seeds', '1 teaspoon (5 g)'], ['Water', '1 full glass']],
  steps: ['Mix the chia in a full glass of water. Stir again after 5 minutes.', 'Leave it for 30 minutes till it looks like jelly.', 'Drink it, then drink one more glass of plain water.'],
  tip: 'Chia without enough water can cause constipation. Start with 1 teaspoon a day, never dry. If your stomach gets hard, stop it. Do not take it if you have trouble swallowing.' };

// Smoothies for breakfast and the snack: whole fruit, no added sugar, no ice. Milk is boiled and cooled the same day, because there may be no fridge.
// A `careful` food is nowhere in the app when it does not go with a health problem, like the teas.
const SHAKES = [
  R('pbbananashake', 'Banana peanut butter smoothie', '🍌', 'v', [], 'glass', 250, 5, { milk: 150, banana: 80, peanutbutter: 12 }, 'Dalchini',
    ['Boil the milk and let it cool.', 'Put the milk, banana and peanut butter in a mixer.', 'Blend till smooth. Drink it fresh.'], ['milk', 'nuts']),
  R('sattubananashake', 'Sattu banana smoothie', 'sattudrink', 'v', ['chana'], 'glass', 270, 5, { milk: 170, banana: 80, sattu: 20 }, 'Elaichi',
    ['Boil the milk and let it cool.', 'Put the milk, banana, sattu and elaichi in a mixer.', 'Blend till smooth. Drink it fresh.'], ['milk']),
  R('oatsbananashake', 'Oats banana smoothie', 'milk', 'v', ['oats'], 'glass', 270, 15, { milk: 170, banana: 80, oats: 20 }, 'Dalchini',
    ['Boil the milk. Soak the oats in it for 10 minutes while it cools.', 'Put it in a mixer with the banana and dalchini.', 'Blend till smooth. Drink it fresh.'], ['milk']),
  R('datealmondshake', 'Banana dates almond smoothie', 'dates', 'v', [], 'glass', 240, 35, { milk: 150, banana: 60, datefruit: 16, almond: 10 }, 'Elaichi',
    ['Soak 2 dates and 8 almonds in warm water for 30 minutes. Take out the date seeds.', 'Boil the milk and let it cool.', 'Blend all of it with the banana in a mixer till smooth. Drink it fresh.'], ['milk', 'nuts']),
  R('makhanabadamshake', 'Makhana badam smoothie', 'makhana', 'v', [], 'glass', 230, 35, { milk: 200, foxnut: 10, almond: 10, datefruit: 8 }, 'Elaichi, a little kesar',
    ['Soak 8 almonds and 1 date in warm water for 30 minutes. Take out the date seed.', 'Roast the makhana dry for 4 minutes. Boil the milk and let it cool.', 'Blend all of it in a mixer till smooth. Drink it fresh.'], ['milk', 'nuts']),
  R('chocobananashake', 'Chocolate banana smoothie', 'hotcocoa', 'v', [], 'glass', 270, 5, { milk: 180, banana: 80, cocoa: 6 }, 'Dalchini',
    ['Boil the milk and let it cool.', 'Put the milk, banana and cocoa in a mixer. The banana makes it sweet.', 'Blend till smooth. Drink it fresh.'], ['milk']),
  { ...R('soyabananashake', 'Soya milk banana smoothie', 'soymilk', 'v', ['soya'], 'glass', 280, 5, { soymilk: 200, banana: 80 }, 'Elaichi',
    ['Take plain soya milk without sugar.', 'Put it in a mixer with the banana and elaichi.', 'Blend till smooth. Drink it fresh.'], ['soy']), tip: 'With a thyroid tablet, drink it a few hours after the tablet.' },
  R('appleoatssmoothie', 'Apple cinnamon oats smoothie', '🍎', 'v', ['oats'], 'glass', 260, 15, { milk: 150, apple: 100, oats: 15 }, 'Dalchini',
    ['Boil the milk. Soak the oats in it for 10 minutes while it cools.', 'Cut the apple with its skin and take out the seeds.', 'Blend all of it with dalchini in a mixer till smooth. Drink it fresh.'], ['milk']),
  { ...R('papayacurdsmoothie', 'Papaya curd smoothie', 'papaya', 'v', ['curd'], 'glass', 260, 5, { papaya: 120, curd: 130 }, 'Elaichi, a few drops of lemon',
    ['Peel the papaya and take out the seeds.', 'Put it in a mixer with the curd and elaichi.', 'Blend till smooth. Add lemon and drink it fresh.'], ['milk']), tip: 'Take only a fully ripe papaya, above all in pregnancy.' },
  R('mangocurdsmoothie', 'Mango curd smoothie', 'mango', 'v', ['curd'], 'glass', 260, 5, { mango: 110, curd: 130 }, 'Elaichi',
    ['Cut the mango in pieces.', 'Put it in a mixer with the curd, elaichi and a little water.', 'Blend till smooth. The mango makes it sweet.'], ['milk']),
  { ...R('palakbananasmoothie', 'Palak banana smoothie', '🥬', 'v', ['curd'], 'glass', 260, 8, { spinach: 30, banana: 80, curd: 120 }, 'Roasted jeera, a few drops of lemon',
    ['Wash the palak well. Put it in boiling water for 1 minute.', 'Put it in a mixer with the banana, curd and a little water.', 'Blend till smooth. Add lemon and drink it fresh.'], ['milk']), tip: 'If you had kidney stones, ask your doctor first. Palak has a lot of oxalate.' },
].map((f) => ({ ...f, careful: true }));
export const SMOOTHIES = SHAKES.map((f) => f.id);

// Cool drinks for the snack.
const COOLERS = [
  { ...R('beetcarrotjuice', 'Beetroot gajar juice', 'juice', 'v', [], 'glass', 250, 8, { beetroot: 80, carrot: 100 }, 'Lemon, a small piece of ginger',
    ['Peel and cut the beetroot and gajar.', 'Blend them with a glass of water and the ginger.', 'Add lemon. Drink it with the pulp, so the fibre stays in.'], ['root']), tip: 'With blood pressure tablets, ask your doctor before you drink it often. It can turn urine pink, that is harmless.' },
  { ...R('kokumsharbat', 'Kokum sharbat', 'gurhaltea', 'v', [], 'glass', 250, 20, { kokum: 10, jaggery: 8 }, 'Roasted jeera, a pinch of black salt',
    ['Soak 5 pieces of dry kokum in a cup of hot water for 15 minutes.', 'Press them well and strain the water.', 'Stir in the gud and jeera. Fill the glass with cool matka water.']), tip: 'With high blood pressure, leave out the black salt.' },
  { ...R('belsharbat', 'Bel sharbat', 'lassi', 'v', [], 'glass', 280, 15, { bel: 80 }, 'Roasted jeera',
    ['Break a ripe bel and take out the pulp.', 'Mash it by hand in a glass of water and leave it for 10 minutes.', 'Strain it and add jeera. A ripe bel is sweet without sugar.']), tip: 'Take only a ripe bel. One glass a day is enough.' },
  { ...R('aampanna', 'Aam panna', 'nimbupani', 'v', [], 'glass', 250, 25, { rawmango: 60, jaggery: 8 }, 'Pudina, roasted jeera, a pinch of black salt',
    ['Boil the raw mango till soft. Let it cool and take out the pulp.', 'Blend the pulp with pudina, jeera and the gud.', 'Fill the glass with cool matka water and stir.']), tip: 'With high blood pressure, leave out the black salt.' },
].map((f) => ({ ...f, careful: true }));

const DISHES = [
  // Breakfast
  R('pesarattu', 'Pesarattu (moong dosa)', 'moongchilla', 'v', ['dal'], 'dosa', 100, 15, { moong: 35, rice: 5, onion: 10, oil: 3 }, 'Ginger, green chilli, jeera, salt',
    ['Soak whole moong and a spoon of rice overnight.', 'Grind it with ginger, chilli and salt to a thin batter.', 'Spread it on a hot tawa. Add onion and a little oil, cook till crisp.']),
  R('ravaidli', 'Rava idli', 'idli', 'v', ['south'], 'idli', 50, 25, { suji: 20, curd: 15, oil: 1 }, 'Mustard seeds, curry leaves, a pinch of eno, salt',
    ['Roast the suji with mustard seeds and curry leaves in the oil.', 'Mix it with curd, salt and water. Leave it for 15 minutes.', 'Stir in the eno and steam for 10 minutes.'], ['gluten', 'milk']),
  R('ragiidli', 'Ragi idli', 'idli', 'v', ['south'], 'idli', 45, 20, { ragi: 9, rice: 5, urad: 4 }, 'Methi seeds, salt',
    ['Soak rice, urad dal and methi seeds for 5 hours. Grind them smooth.', 'Mix in the ragi flour and salt. Leave it overnight till it rises.', 'Steam for 12 minutes.']),
  R('vegseviyan', 'Vegetable seviyan', 'vegnoodles', 'v', [], 'plate', 220, 15, { seviyan: 45, veg: 70, onion: 20, oil: 5 }, 'Mustard seeds, curry leaves, haldi, lemon, salt',
    ['Roast the seviyan till light brown.', 'Fry mustard seeds, onion and vegetables in the oil.', 'Add a cup of water and the seviyan. Cook till dry and add lemon.'], ['gluten']),
  R('vegappe', 'Vegetable appe', 'meduvada', 'v', ['south'], '4 pieces', 130, 25, { suji: 35, curd: 30, veg: 35, onion: 10, oil: 4 }, 'Mustard seeds, green chilli, a pinch of eno, salt',
    ['Mix suji, curd, vegetables and salt with a little water. Leave it for 15 minutes.', 'Stir in the eno. Oil the appe pan and fill it.', 'Cover and cook 3 minutes on each side.'], ['gluten', 'milk']),
  R('eggparatha', 'Egg paratha', 'paratha', 'e', ['roti', 'egg'], 'paratha', 130, 15, { atta: 40, egg: 50, onion: 15, oil: 5 }, 'Green chilli, coriander, black pepper, salt',
    ['Knead the atta and roll a paratha. Cook it halfway on a hot tawa.', 'Beat the egg with onion and spices. Pour it on top.', 'Turn it, add the oil and cook till the egg is firm.'], ['gluten', 'egg']),
  // Lunch and dinner
  R('makkiroti', 'Makki ki roti', 'missiroti', 'v', ['millet'], 'roti', 65, 15, { makki: 40, oil: 1.5 }, 'Ajwain, salt',
    ['Knead makki flour with hot water till soft.', 'Press it round with wet hands.', 'Cook it slowly on a hot tawa, both sides.']),
  R('sarsonsaag', 'Sarson ka saag', 'palaksabzi', 'v', [], 'bowl', 220, 45, { sarson: 150, spinach: 40, makki: 5, onion: 25, ghee: 5 }, 'Ginger, garlic, green chilli, salt',
    ['Wash and cut sarson and palak. Pressure cook with chilli, 4 whistles.', 'Mash it with the makki flour. Cook 10 minutes on low heat.', 'Fry onion, ginger and garlic in the ghee and mix it in.'], ['ghee']),
  R('rajmarice', 'Rajma rice', 'rajmacurry', 'v', ['rajma', 'rice'], 'bowl', 350, 40, { rajma: 35, rice: 45, onion: 30, tomato: 70, oil: 5 }, 'Ginger, garlic, haldi, garam masala, salt',
    ['Soak rajma overnight. Pressure cook till soft.', 'Fry onion, ginger, garlic and tomato in the oil. Add spices and rajma, cook 10 minutes.', 'Cook the rice and put the rajma on top.']),
  R('paneerroll', 'Paneer roll', 'thepla', 'v', ['roti', 'paneer'], 'roll', 140, 20, { atta: 28, paneer: 40, capsicum: 30, onion: 20, oil: 2 }, 'Haldi, red chilli, pudina chutney, lemon, salt',
    ['Make a soft roti.', 'Fry onion, shimla mirch and paneer with spices in the oil for 4 minutes.', 'Spread pudina chutney on the roti. Add the filling and lemon, and roll it.'], ['gluten', 'milk']),
  R('soyaroll', 'Soya roll', 'thepla', 'v', ['roti', 'soya'], 'roll', 160, 25, { atta: 30, soya: 25, capsicum: 30, onion: 20, oil: 4.5 }, 'Haldi, red chilli, pudina chutney, lemon, salt',
    ['Boil the soya chunks 5 minutes, squeeze and cut them.', 'Fry onion, shimla mirch and soya with spices in the oil for 5 minutes.', 'Make a soft roti. Add chutney, the filling and lemon, and roll it.'], ['gluten', 'soy']),
  R('eggroll', 'Egg roll', 'thepla', 'e', ['roti', 'egg'], 'roll', 135, 15, { atta: 30, egg: 50, capsicum: 20, onion: 20, oil: 4 }, 'Green chilli, pudina chutney, lemon, salt',
    ['Roll a thin roti and cook one side.', 'Pour 1 beaten egg on a hot tawa with the oil. Put the roti on top and cook till firm.', 'Add onion, shimla mirch, chutney and lemon, and roll it.'], ['gluten', 'egg']),
  R('tomatosoup', 'Tomato soup', 'soup', 'v', [], 'bowl', 280, 20, { tomato: 250, onion: 20, oil: 2 }, 'Tulsi or coriander, black pepper, a little salt',
    ['Fry the onion in the oil. Add cut tomatoes and cook till soft.', 'Blend it and strain it.', 'Add a cup of water and pepper. Boil 3 minutes.']),
  R('lemoncoriandersoup', 'Lemon coriander soup', 'moongsoup', 'v', [], 'bowl', 280, 15, { veg: 100, oats: 10, oil: 2 }, 'Green coriander, lemon, black pepper, a little salt',
    ['Fry small cut vegetables in the oil for 2 minutes.', 'Add 2 cups of water. Boil 5 minutes, then stir in powdered oats.', 'Turn off the gas. Add a lot of coriander, lemon and pepper.']),
  // Snack
  R('chanasalad', 'Chana salad', 'kalachanachaat', 'v', ['chana'], 'bowl', 210, 10, { chana: 35, cucumber: 50, tomato: 40, onion: 20, capsicum: 20 }, 'Lemon, roasted jeera, coriander, a little salt',
    ['Soak chana overnight and boil till soft.', 'Cut the vegetables small.', 'Mix everything with lemon and jeera.']),
  R('fruitbowl', 'Mixed fruit', 'papaya', 'v', [], 'bowl', 170, 5, { papaya: 60, apple: 50, banana: 40, pomegranate: 20 }, 'Lemon, a pinch of chaat masala',
    ['Wash and cut the fruit.', 'Add pomegranate and lemon.', 'Mix it and eat it fresh.']),
  R('chikki', 'Peanut chikki', 'til', 'v', [], 'piece', 25, 20, { peanut: 15, jaggery: 10 }, 'Elaichi',
    ['Roast the peanuts and rub off the skins.', 'Melt the gud on low heat till a drop turns hard in water.', 'Mix in the peanuts. Spread it thin on an oiled plate and cut pieces.'], ['nuts']),
  R('dryfruitladdu', 'Dry fruit laddu', 'laddu', 'v', [], 'laddu', 21, 15, { datefruit: 14, almond: 4, walnut: 3 }, 'Elaichi',
    ['Roast almonds and walnuts for 3 minutes. Crush them.', 'Take the seeds out of the dates. Mash the dates on low heat till soft.', 'Mix, and roll small laddus. The dates make them sweet, no sugar.'], ['nuts']),
];
const FRUITS = [
  F('pomegranate', 'Pomegranate (anar)', '🍎', 'v', [], 'bowl', 100, 83, 1.7, 14.7, 1.2, 4),
  F('pear', 'Pear', '🍐', 'v', [], 'pear', 150, 86, 0.5, 18.2, 0.2, 4.7),
  F('grapes', 'Grapes', '🍇', 'v', [], 'bowl', 100, 69, 0.7, 17.2, 0.2, 0.9),
  F('sunflowerseeds', 'Sunflower seeds', 'pumpkinseeds', 'v', [], 'spoon', 10, 58, 2.1, 1.1, 5.1, 0.9),
];

// What a Jain kitchen leaves out of a recipe.
const JAIN_OUT = ['onion', 'potato'];
export function recipeFor(food, profile) {
  const jain = profile.diet === 'jain';
  return {
    ing: Object.entries(food.ing).filter(([key]) => !(jain && JAIN_OUT.includes(key))),
    spice: jain ? food.spice.split(', ').filter((x) => !/ginger|garlic/i.test(x)).join(', ') : food.spice,
    note: jain ? 'Jain cooking: leave out onion, garlic and ginger in the steps.' : '',
  };
}

const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'fibre'];

function fromIngredients(recipe) {
  const sum = [0, 0, 0, 0, 0];
  for (const [key, grams] of Object.entries(recipe.ing)) {
    INGREDIENTS[key].slice(1).forEach((value, i) => { sum[i] += (value * grams) / 100; });
  }
  const values = {};
  NUTRIENTS.forEach((name, i) => { values[name] = i ? Math.round(sum[i] * 10) / 10 : Math.round(sum[i]); });
  return { ...recipe, ...values, recipe: true };
}

// How much oil or ghee goes in the pan, in spoons people have at home. One teaspoon holds about 4.5 g.
const spoons = (grams) => {
  const small = Math.max(0.25, Math.round((grams / 4.5) * 4) / 4);
  if (small <= 4) return [small, 'teaspoon'];
  return [Math.round((grams / 13.5) * 2) / 2, 'tablespoon'];
};
export function oilFor(food, qty = 1) {
  const kind = ['oil', 'ghee'].find((key) => food?.ing?.[key]);
  if (!kind) return null;
  const grams = Math.round(food.ing[kind] * qty * 10) / 10;
  const [count, spoon] = spoons(grams);
  const whole = Math.floor(count);
  const text = `${whole || ''}${{ 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[count - whole]}`;
  return { kind, grams, text: `${text} ${spoon}${count > 1 ? 's' : ''} ${kind}` };
}

// These go bad in a day without a fridge.
const FRESH = { paneer: 'paneer', tofu: 'tofu', curd: 'curd', milk: 'milk', soymilk: 'soya milk', chicken: 'chicken', fish: 'fish', prawn: 'prawns', mutton: 'mutton', goat: 'mutton keema', cream: 'cream', lowpaneer: 'paneer', skimmilk: 'milk', hungcurd: 'curd', tempeh: 'tempeh', salmon: 'fish', bangda: 'fish', rohu: 'fish', crab: 'crab', squid: 'squid', turkey: 'turkey', liver: 'chicken liver' };
export function freshNote(food) {
  const names = [...new Set(Object.keys(food.ing || {}).filter((key) => FRESH[key]).map((key) => FRESH[key]))];
  return names.length ? `No fridge? Buy the ${names.join(' and ')} fresh and use it the same day.${names.includes('milk') ? ' Boil the milk as soon as you bring it.' : ''}` : '';
}

// Drawn pictures for Indian dishes: what it is served in, its colour, and the colour of the pieces.
export const FOODS = [...RECIPES.map(fromIngredients), ...TREATS.map(fromIngredients), ...SIMPLE, ...MORNING, ...TEAS, ...DAY_TEAS, ...KADHAS, CHIA,
  ...[...SHAKES, ...COOLERS, ...DISHES].map(fromIngredients), ...FRUITS].map((f) => ({ ...f, ...OLD[f.id] })).concat([...MORE_DISHES, ...LADDUS, ...JUICES, ...NEW_DISHES].map(fromIngredients), MORE_SIMPLE, MORE_FRUITS, NEW_FRUITS, SHOP_LADDUS).map((f) => (f.recipe || !HOME[f.id] ? f : { ...f, cook: true, mins: HOME[f.id].mins, steps: HOME[f.id].steps }));
// Somebody can cook it at home, and the app says how.
export const cookable = (food) => !!(food?.recipe || food?.cook);
export const FOOD = Object.fromEntries(FOODS.map((food) => [food.id, food]));

// ghee counts as milk for vegans and milk allergy
const blocked = (food, flag) => food.flags.includes(flag) || (flag === 'milk' && food.flags.includes('ghee'));

// Can this person eat it at all? Diet and allergies decide.
export function allowed(food, profile) {
  const diet = DIETS[profile.diet];
  if (!diet.types.includes(food.type)) return false;
  // A tea, herb water or smoothie that does not go with a health problem is nowhere in the app, also not in the search.
  if ((food.need || food.careful) && clash(food.id, profile.conditions || [])) return false;
  return ![...(diet.avoid || []), ...(profile.allergies || [])].some((flag) => blocked(food, flag));
}

// Should we suggest it? Only when they said they like everything in it.
export function suggestable(food, profile) {
  if (!allowed(food, profile)) return false;
  if ((profile.dislikes || []).includes(food.id) || clash(food.id, profile.conditions || [])) return false;
  return food.tags.every((tag) => (profile.likes || []).includes(tag));
}

export const likesFor = (profile) => {
  const diet = DIETS[profile.diet];
  const avoid = [...(diet.avoid || []), ...(profile.allergies || [])];
  return LIKES.filter((like) => diet.types.includes(like.type) && !(like.flags || []).some((flag) => avoid.includes(flag)));
};

export const isNonVeg = (food) => food.type !== 'v';

// Rice can be counted in bowls or in spoons. A bowl is 150 g, and a level tablespoon of cooked rice is 10 g (USDA: a cup of 16 spoons is 158 g).
export const SPOONS = 15;
export const isRice = (food) => ['rice', 'brownrice', 'jeerarice'].includes(food?.id);

// A roti of the person's own flour mix: { atta: 20, besan: 10 } in grams for one roti
export const FLOURS = { atta: 'Wheat', besan: 'Besan', makki: 'Makki', bajra: 'Bajra', jowar: 'Jowar', ragi: 'Ragi', sattu: 'Sattu', rajgira: 'Rajgira' };
export const mixName = (mix) => { const names = Object.keys(FLOURS).filter((k) => mix[k] > 0).map((k, i) => (i ? FLOURS[k].toLowerCase() : FLOURS[k])); return `${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || 'My'} roti`; };
export function mixRoti(mix, name = mixName(mix)) {
  const ing = Object.fromEntries(Object.keys(FLOURS).filter((k) => mix[k] > 0).map((k) => [k, mix[k]]));
  const flour = Object.values(ing).reduce((a, b) => a + b, 0);
  return fromIngredients({ name, icon: ing.makki || ing.besan ? 'missiroti' : ing.bajra ? 'bajraroti' : ing.jowar ? 'jowarroti' : ing.ragi ? 'ragiroti' : 'roti', type: 'v', tags: ['roti'], unit: 'roti', grams: Math.round((flour * 4) / 3), mins: 15, ing, spice: 'Salt', flags: ing.atta ? ['gluten'] : [],
    steps: ['Mix the flours with salt. Knead a soft dough with warm water and rest it 10 minutes.', ing.atta ? 'Roll it round with a little dry flour.' : 'Pat it round between wet hands, because there is no wheat to hold it.', 'Cook both sides on a hot tawa on medium heat.'], group: 'Roti and rice', bread: true, portion: [1, 5, 1], usual: 4 });
}
const GRAINS = 'atta besan makki rajgira kuttu riceflour maida rice brownrice poha suji daliya oats ragi bajra jowar toor moongdal masoor chanadal urad rajma chana kalachana moong lobia soya kulthi moth vatana quinoa sabudana samai pasta seviyan dryn'.split(' ');
// What goes into the pot raw: the dry grain or dal of a dish and its meat, egg or paneer, or its vegetables. No oil, spice, onion or tomato.
// Plain bread and rice have no recipe here, so their flour or rice is worked out from the carbs.
const FROM = { alooparatha: { atta: 40, potato: 60 }, paneerparatha: { atta: 45, paneer: 40 }, idli: { rice: 11, urad: 4 }, dosa: { rice: 26, urad: 9 }, uttapam: { rice: 35, urad: 12 }, masaladosa: { rice: 30, urad: 10, potato: 100 }, dalmakhani: { urad: 42, rajma: 10 }, butterchicken: { chicken: 130 }, grilledchicken: { chicken: 135 } };
const MADE_OF = { rice: 'rice', brownrice: 'brownrice', roti: 'atta', rotighee: 'atta', tandooriroti: 'atta', rumaliroti: 'maida', bajraroti: 'bajra', jowarroti: 'jowar', bhakri: 'jowar', paratha: 'atta', lachhaparatha: 'atta', puri: 'atta', kuttupuri: 'kuttu', naan: 'maida', butternaan: 'maida', kulcha: 'maida', idiyappam: 'riceflour', vegbiryani: 'rice', chickenbiryani: 'rice', muttonbiryani: 'rice', friedrice: 'rice', chickenfriedrice: 'rice', eggfriedrice: 'rice', macaroni: 'pasta', pastared: 'pasta', pastawhite: 'pasta', noodles: 'dryn', puttu: 'riceflour' };
const FILLS = 'chicken fish prawn mutton goat paneer tofu egg eggwhite'.split(' ');
const SIDE = 'oil ghee butter cream onion tomato coconut jaggery sugar curd milk lemon peanut cashew walnut almond til khoya corn popmakai bread whitebread pav sev kokum rawmango tamarind'.split(' ');
const HEAT = /cook|brown the|brown a|hot ghee|flame|boil|fry|steam|roast|bake|heat|simmer|whistle|tawa/i;
export function rawOf(food) {
  if (!food || ['glass', 'cup'].includes(food.unit)) return [];
  // A salad, raita or chaat is eaten as it is weighed, and paneer or curd is made of milk
  if (food.steps && !food.steps.some((step) => HEAT.test(step))) return [];
  if (food.cook) return ['paneercubes', 'greekcurd', 'eggwhite'].includes(food.id) ? [] : homeRaw(food.id);
  if (FROM[food.id]) return Object.entries(FROM[food.id]);
  const plain = MADE_OF[food.id];
  if (plain) return [[plain, Math.round(food.carbs / INGREDIENTS[plain][3] * 20) * 5]];
  if (!food.ing) return [];
  const all = Object.entries(food.ing).filter(([key]) => !SIDE.includes(key)).sort((x, y) => y[1] - x[1]);
  const dry = all.filter(([key, g]) => g >= 8 && GRAINS.includes(key));
  const heavy = (list) => list.reduce((sum, [, g]) => sum + g, 0) >= 18;
  const main = [[...dry, ...(dry.length ? all.filter(([key, g]) => g >= 20 && FILLS.includes(key)) : [])], all.filter(([key, g]) => g >= 15 && !GRAINS.includes(key)), dry.filter(([, g]) => g >= 15)];
  const found = main.slice(0, 2).find(heavy) || main[2];
  // Laddus, salads and the like: everything that goes in, without fat and spice
  return !/laddu/.test(food.unit) && found?.length ? found : Object.entries(food.ing).filter(([key, g]) => g >= 3 && !['oil', 'ghee', 'butter'].includes(key)).sort((x, y) => y[1] - x[1]);
}

// Calories are always whole numbers, so the sum on the screen is exactly the sum of the foods on the screen.
export const calories = (food, qty) => Math.round(food.kcal * qty);
export function scaled(food, qty) {
  const out = {};
  for (const name of NUTRIENTS) out[name] = Math.round(food[name] * qty * 10) / 10;
  out.kcal = calories(food, qty);
  return out;
}

export function addUp(list) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 };
  for (const item of list) for (const name of NUTRIENTS) total[name] += (name === 'kcal' ? Math.round(item.kcal) : item[name]) || 0;
  for (const name of NUTRIENTS) total[name] = Math.round(total[name] * 10) / 10;
  return total;
}
