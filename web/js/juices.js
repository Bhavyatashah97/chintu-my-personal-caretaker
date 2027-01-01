// Laddus without sugar, fresh juices and more fruits. Values are for one laddu, one glass or one serving.
// `group` is the tab on the menu. `good` is what a juice is good for, and it is the heading in the tab.
// A juice is made with the whole fruit and is not strained, so the fibre stays in.

// Per 100 g: calories, protein, carbs, fat, fibre. Indian Food Composition Tables 2017 and USDA.
export const JUICE_INGREDIENTS = {
  flaxseed: ['Alsi (flax seeds)', 534, 18.3, 1.6, 42.2, 27.3],
  gond: ['Gond', 200, 0, 0, 0, 90],
  methidana: ['Methi dana', 323, 23, 33.7, 6.4, 24.6],
  roastchana: ['Roasted chana, no skin', 369, 22.5, 47, 6, 14],
  poprajgira: ['Popped rajgira', 371, 13.6, 58.5, 7, 6.7],
  pumpkinseed: ['Pumpkin seeds', 559, 30.2, 4.7, 49, 6],
  sunseed: ['Sunflower seeds', 584, 20.8, 11.4, 51.5, 8.6],
  dryanjeer: ['Dry anjeer', 249, 3.3, 54.1, 0.9, 9.8],
  orange: ['Orange', 47, 0.9, 9.4, 0.1, 2.4],
  grapes: ['Grapes', 69, 0.7, 17.2, 0.2, 0.9],
  pineapple: ['Pineapple', 50, 0.5, 11.7, 0.1, 1.4],
  guava: ['Guava', 68, 2.6, 8.9, 1, 5.4],
  amla: ['Amla', 44, 0.9, 5.9, 0.6, 4.3],
  mosambi: ['Mosambi', 43, 0.8, 8.4, 0.2, 2],
  kiwi: ['Kiwi', 61, 1.1, 11.7, 0.5, 3],
  watermelon: ['Tarbuj', 30, 0.6, 7.1, 0.2, 0.4],
  muskmelon: ['Kharbuja', 34, 0.8, 7.3, 0.2, 0.9],
  jamun: ['Jamun, no seeds', 60, 0.7, 14, 0.2, 0.6],
  pear: ['Pear', 57, 0.4, 12.1, 0.1, 3.1],
  petha: ['Safed petha (ash gourd)', 13, 0.4, 2, 0.2, 2],
  karela: ['Karela', 17, 1, 1.9, 0.2, 2.8],
  litchi: ['Litchi, no seeds', 66, 0.8, 15.2, 0.4, 1.3],
  strawberry: ['Strawberries', 32, 0.7, 5.7, 0.3, 2],
  plumfruit: ['Plum', 46, 0.7, 10, 0.3, 1.4],
  peachfruit: ['Peach', 39, 0.9, 8, 0.3, 1.5],
};

const L = (id, name, grams, mins, ing, spice, steps, flags = [], more = {}) => ({ id, name, icon: 'laddu', type: 'v', tags: [], unit: 'laddu', grams, mins, ing, spice, steps, flags, group: 'Laddus', portion: [1, 2, 1], usual: 1, ...more });
const ROLL = 'Roll laddus while it is still warm.';
export const LADDUS = [
  L('coconutladdu', 'Coconut laddu', 28, 15, { coconut: 22, jaggery: 9 }, 'Elaichi', ['Roast the grated fresh coconut on low heat for 4 minutes.', 'Add the gud and stir till it comes together.', `Add elaichi. ${ROLL}`]),
  L('peanutladdu', 'Peanut gud laddu', 24, 15, { peanut: 15, jaggery: 8 }, 'Elaichi', ['Roast the peanuts and rub off the skins.', 'Grind them coarse with the gud.', 'Press and roll laddus. The oil of the peanuts holds them.'], ['nuts']),
  L('ragiladdu', 'Ragi laddu', 27, 20, { ragi: 15, jaggery: 8, ghee: 4 }, 'Elaichi', ['Roast the ragi flour in the ghee on low heat for 8 minutes.', 'Turn off the gas. Mix in the powdered gud and elaichi.', ROLL], ['ghee']),
  L('oatsladdu', 'Oats dates laddu', 26, 15, { oats: 11, datefruit: 11, peanut: 4 }, 'Dalchini', ['Roast the oats and peanuts dry for 5 minutes. Grind them coarse.', 'Mash the soft dates.', 'Mix all of it and roll laddus.'], ['gluten', 'nuts']),
  L('gondladdu', 'Gond laddu', 30, 30, { atta: 11, ghee: 6, jaggery: 8, gond: 2, almond: 3 }, 'Saunth, elaichi', ['Fry the gond in the ghee till it puffs up. Crush it.', 'Roast the atta in the same ghee till it smells nice.', `Mix in gud, almonds and gond. ${ROLL}`], ['gluten', 'ghee', 'nuts']),
  L('methiladdu', 'Methi dana laddu', 29, 30, { atta: 12, ghee: 6, jaggery: 8, methidana: 2, almond: 2 }, 'Saunth', ['Roast the methi dana lightly and grind it to a powder.', 'Roast the atta in the ghee till golden.', `Mix in the methi, gud and almonds. ${ROLL}`], ['gluten', 'ghee', 'nuts'], { careful: true, tip: 'Methi dana can lower blood sugar. With diabetes tablets, ask your doctor first.' }),
  L('alsiladdu', 'Alsi laddu', 27, 25, { flaxseed: 8, atta: 7, jaggery: 8, ghee: 4 }, 'Elaichi', ['Roast the alsi till it pops. Grind it.', 'Roast the atta in the ghee till golden.', `Mix in the alsi and gud. ${ROLL}`], ['gluten', 'ghee'], { tip: 'Drink a glass of water with it. Alsi needs water.' }),
  L('moongladdu', 'Moong dal laddu', 29, 30, { moongdal: 16, jaggery: 8, ghee: 5 }, 'Elaichi', ['Roast the moong dal dry till golden. Grind it fine.', 'Roast the powder in the ghee for 4 minutes.', `Turn off the gas and mix in the gud. ${ROLL}`], ['ghee']),
  L('sattuladdu', 'Sattu laddu', 28, 10, { sattu: 16, jaggery: 8, ghee: 4 }, 'Elaichi', ['Warm the ghee.', 'Mix the sattu, powdered gud and elaichi.', 'Pour in the ghee and roll laddus.'], ['ghee']),
  L('makhanaladdu', 'Makhana laddu', 24, 20, { foxnut: 7, datefruit: 13, almond: 4 }, 'Elaichi', ['Roast the makhana dry till crisp. Crush them.', 'Mash the soft dates.', 'Mix in the almonds and makhana. Roll laddus.'], ['nuts']),
  L('rajgiraladdu', 'Rajgira laddu', 20, 15, { poprajgira: 11, jaggery: 9 }, '', ['Melt the gud with a spoon of water till a drop turns firm.', 'Turn off the gas and mix in the popped rajgira.', 'Wet your hands and roll laddus fast.']),
  L('attaladdu', 'Atta gud laddu (pinni)', 31, 25, { atta: 16, jaggery: 8, ghee: 6, almond: 2 }, 'Elaichi', ['Roast the atta in the ghee on low heat till it is brown and smells nice.', 'Let it cool a little. Mix in gud and almonds.', ROLL], ['gluten', 'ghee', 'nuts']),
  L('murmuraladdu', 'Murmura laddu', 17, 15, { murmura: 8, jaggery: 9 }, '', ['Roast the murmura dry till crisp.', 'Melt the gud with a spoon of water till a drop turns firm.', 'Mix fast, wet your hands and roll laddus.']),
  L('chanaladdu', 'Roasted chana laddu', 27, 10, { roastchana: 16, jaggery: 8, ghee: 3 }, 'Elaichi', ['Grind the roasted chana to a powder.', 'Mix in the powdered gud and elaichi.', 'Add the warm ghee and roll laddus.'], ['ghee']),
  L('seedsladdu', 'Mixed seeds laddu', 26, 15, { datefruit: 14, pumpkinseed: 5, sunseed: 4, til: 3 }, 'Dalchini', ['Roast all the seeds dry for 3 minutes.', 'Mash the soft dates.', 'Mix in the seeds and roll laddus.']),
  L('besangudladdu', 'Besan gud laddu', 30, 25, { besan: 16, jaggery: 8, ghee: 6 }, 'Elaichi', ['Roast the besan in the ghee on low heat till it smells nice, about 12 minutes.', 'Let it cool a little and mix in the powdered gud.', ROLL], ['ghee']),
  L('bajraladdu', 'Bajra laddu', 28, 20, { bajra: 14, jaggery: 8, ghee: 4, til: 2 }, 'Saunth', ['Roast the bajra flour in the ghee for 8 minutes.', 'Mix in the gud, til and saunth.', ROLL], ['ghee']),
  L('uradladdu', 'Urad dal laddu', 31, 30, { urad: 15, jaggery: 8, ghee: 6, almond: 2 }, 'Saunth, elaichi', ['Roast the urad dal dry till light golden. Grind it fine.', 'Roast the powder in the ghee for 5 minutes.', `Mix in gud and almonds. ${ROLL}`], ['ghee', 'nuts']),
  L('anjeerladdu', 'Anjeer dates laddu', 24, 15, { dryanjeer: 10, datefruit: 8, almond: 3, walnut: 3 }, 'Elaichi', ['Soak the anjeer in warm water for 10 minutes. Dry them.', 'Mash anjeer and dates.', 'Mix in the crushed nuts and roll laddus.'], ['nuts']),
  L('soyaladdu', 'Soya protein laddu', 28, 20, { soya: 8, atta: 6, jaggery: 8, ghee: 4, almond: 2 }, 'Elaichi', ['Roast the dry soya chunks till crisp. Grind them fine.', 'Roast the atta in the ghee, then add the soya powder.', `Mix in gud and almonds. ${ROLL}`], ['gluten', 'ghee', 'nuts', 'soy']),
];

export const JUICE_GOALS = [['skin', 'Glowing skin', '✨'], ['energy', 'More energy', '⚡'], ['tummy', 'Happy tummy', '🌿'], ['vitc', 'Rich in vitamin C', '🍊'], ['cool', 'Light and cooling', '💧']];
const FRESH = 'Drink it fresh, with the pulp.';
const J = (good, id, name, ing, cut, spice = 'Lemon', more = {}) => ({ id, name, icon: 'juice', type: 'v', tags: [], unit: 'glass', grams: 250, mins: 8, ing, spice, flags: ['beetroot', 'carrot'].some((x) => ing[x]) ? ['root'] : [], group: 'Juices', good, careful: true, side: true, portion: [0.5, 1, 0.5], usual: 1,
  steps: [cut, `Blend with ${Object.values(ing).reduce((a, b) => a + b) > 190 ? 'a little' : 'half a glass of'} boiled and cooled water.`, spice ? `Add ${spice.charAt(0).toLowerCase()}${spice.slice(1)}. ${FRESH}` : FRESH], ...more });
const BITTER = 'Taste a small piece raw first. If it is bitter, throw it away. A bitter lauki can make you very sick.';
export const JUICES = [
  J('skin', 'abcjuice', 'ABC juice (apple, beetroot, carrot)', { apple: 80, beetroot: 50, carrot: 70 }, 'Wash and cut the apple, beetroot and gajar.', 'Lemon, a small piece of ginger', { tip: 'It can turn urine pink. That is harmless.' }),
  J('skin', 'carrotjuice', 'Carrot juice', { carrot: 200 }, 'Wash, peel and cut the gajar.', 'Lemon, a small piece of ginger'),
  J('skin', 'carrotorangejuice', 'Carrot orange juice', { carrot: 100, orange: 120 }, 'Peel the gajar and the orange. Take out the seeds.', 'A small piece of ginger'),
  J('skin', 'papayaorangejuice', 'Papaya orange juice', { papaya: 120, orange: 90 }, 'Cut the ripe papaya. Peel the orange and take out the seeds.', ''),
  J('skin', 'tomatojuice', 'Tomato carrot juice', { tomato: 150, carrot: 50 }, 'Wash and cut the tomatoes and gajar.', 'Black pepper, lemon'),
  J('energy', 'anarjuice', 'Anar juice', { pomegranate: 180 }, 'Take the pearls out of the anar.', '', { steps: ['Take the pearls out of the anar.', 'Blend them for a few seconds only, so the seeds do not turn bitter.', `Strain it once. ${FRESH}`] }),
  J('energy', 'beetjuice', 'Beetroot juice', { beetroot: 120 }, 'Peel and cut the beetroot.', 'Lemon, a small piece of ginger', { tip: 'With blood pressure tablets, ask your doctor before you drink it often. It can turn urine pink, that is harmless.' }),
  J('energy', 'beetanarjuice', 'Beetroot anar juice', { beetroot: 60, pomegranate: 110 }, 'Peel and cut the beetroot. Take the pearls out of the anar.', 'Lemon', { tip: 'It can turn urine pink. That is harmless.' }),
  J('energy', 'applejuice', 'Apple juice', { apple: 190 }, 'Wash the apple and cut it. Leave the skin on.', 'Lemon, dalchini'),
  J('energy', 'grapejuice', 'Black grape juice', { grapes: 170 }, 'Wash the grapes very well.', 'Lemon'),
  J('energy', 'mixfruitjuice', 'Mixed fruit juice', { orange: 80, apple: 60, pineapple: 60 }, 'Peel and cut all the fruit.', ''),
  J('tummy', 'palakjuice', 'Palak juice', { spinach: 70, cucumber: 120 }, 'Wash the palak three times. Cut the cucumber.', 'Lemon, pudina, a small piece of ginger', { tip: 'If you had kidney stones, do not drink it often.' }),
  J('tummy', 'greenjuice', 'Green juice (palak, apple, cucumber)', { spinach: 50, apple: 100, cucumber: 70 }, 'Wash the palak three times. Cut the apple and cucumber.', 'Lemon, pudina', { tip: 'If you had kidney stones, do not drink it often.' }),
  J('tummy', 'laukijuice', 'Lauki juice', { lauki: 200 }, 'Taste a small raw piece. Only if it is not bitter, peel and cut the lauki.', 'Pudina, roasted jeera, lemon', { tip: BITTER }),
  J('tummy', 'pethajuice', 'Safed petha juice', { petha: 200 }, 'Peel the petha, take out the seeds and cut it.', 'Lemon, pudina'),
  J('tummy', 'pearjuice', 'Pear juice', { pear: 180 }, 'Wash and cut the pears. Leave the skin on.', 'Lemon, a small piece of ginger'),
  J('tummy', 'karelajuice', 'Karela cucumber juice', { karela: 40, cucumber: 150 }, 'Take the seeds out of the karela. Cut both.', 'Lemon', { tip: 'It is bitter, and it can lower blood sugar. With diabetes tablets, ask your doctor first.' }),
  J('vitc', 'amlajuice', 'Amla juice', { amla: 40 }, 'Take the seeds out of 2 amla and cut them.', 'A small piece of ginger, a pinch of black salt'),
  J('vitc', 'amlabeetjuice', 'Amla beetroot carrot juice', { amla: 25, beetroot: 50, carrot: 80 }, 'Take the seed out of the amla. Peel and cut the rest.', 'A small piece of ginger', { tip: 'It can turn urine pink. That is harmless.' }),
  J('vitc', 'mosambijuice', 'Mosambi juice', { mosambi: 220 }, 'Peel the mosambi and take out the seeds.', ''),
  J('vitc', 'guavajuice', 'Guava juice', { guava: 140 }, 'Wash and cut the ripe guava.', 'Lemon', { steps: ['Wash and cut the ripe guava.', 'Blend with a glass of boiled and cooled water.', 'Strain out the hard seeds. Add lemon and drink it fresh.'] }),
  J('vitc', 'kiwijuice', 'Kiwi apple juice', { kiwi: 100, apple: 80 }, 'Peel the kiwi. Cut the kiwi and the apple.', ''),
  J('vitc', 'pineappleorangejuice', 'Pineapple orange juice', { pineapple: 100, orange: 100 }, 'Peel and cut the pineapple and the orange.', 'A small piece of ginger'),
  J('vitc', 'strawberryjuice', 'Strawberry orange juice', { strawberry: 120, orange: 90 }, 'Wash the strawberries well. Peel the orange.', ''),
  J('cool', 'cucumberjuice', 'Cucumber pudina juice', { cucumber: 220 }, 'Wash and cut the cucumber.', 'Lemon, pudina, roasted jeera'),
  J('cool', 'watermelonjuice', 'Tarbuj juice', { watermelon: 260 }, 'Cut the tarbuj and take out the seeds.', 'Lemon, pudina'),
  J('cool', 'muskmelonjuice', 'Kharbuja juice', { muskmelon: 230 }, 'Peel the kharbuja and cut it.', 'Elaichi'),
  J('cool', 'pineapplejuice', 'Pineapple juice', { pineapple: 180 }, 'Peel and cut the ripe pineapple.', 'Pudina, black pepper'),
  J('cool', 'litchijuice', 'Litchi juice', { litchi: 150 }, 'Peel the litchi and take out the seeds.', 'Lemon, pudina'),
  J('cool', 'jamunjuice', 'Jamun juice', { jamun: 130 }, 'Wash the jamun and take out the seeds.', 'Roasted jeera, a pinch of black salt'),
  J('skin', 'carrotapplejuice', 'Carrot apple juice', { carrot: 110, apple: 90 }, 'Wash and cut the gajar and the apple.', 'Lemon, a small piece of ginger'),
  J('skin', 'carrotgingerjuice', 'Carrot ginger juice', { carrot: 190 }, 'Wash, peel and cut the gajar.', 'A bigger piece of ginger, black pepper, lemon'),
  J('skin', 'plaintomatojuice', 'Tomato juice', { tomato: 210 }, 'Wash and cut the ripe tomatoes.', 'Black pepper, roasted jeera, a pinch of black salt'),
  J('skin', 'peachjuice', 'Peach juice', { peachfruit: 190 }, 'Wash the peaches, cut them and take out the seed.', 'Lemon'),
  J('energy', 'carrotbeetjuice', 'Carrot beetroot juice', { carrot: 120, beetroot: 70 }, 'Peel and cut the gajar and the beetroot.', 'Lemon, a small piece of ginger', { tip: 'It can turn urine pink. That is harmless.' }),
  J('energy', 'beetapplejuice', 'Beetroot apple juice', { beetroot: 70, apple: 110 }, 'Peel the beetroot. Cut it and the apple.', 'Lemon', { tip: 'It can turn urine pink. That is harmless.' }),
  J('energy', 'anarapplejuice', 'Anar apple juice', { pomegranate: 90, apple: 90 }, 'Take the pearls out of the anar. Cut the apple.', 'Lemon'),
  J('energy', 'mangojuice', 'Mango juice', { mango: 140 }, 'Peel a ripe mango and cut it.', 'Elaichi', { tip: 'The mango is sweet enough. Do not add sugar.' }),
  J('tummy', 'papayapineapplejuice', 'Papaya pineapple juice', { papaya: 110, pineapple: 80 }, 'Cut the ripe papaya and the pineapple.', 'Pudina'),
  J('tummy', 'palakpineapplejuice', 'Palak pineapple juice', { spinach: 50, pineapple: 120 }, 'Wash the palak three times. Peel and cut the pineapple.', 'Pudina, lemon', { tip: 'If you had kidney stones, do not drink it often.' }),
  J('tummy', 'plumjuice', 'Plum juice', { plumfruit: 170 }, 'Wash the plums and take out the seeds.', 'Roasted jeera, a pinch of black salt'),
  J('vitc', 'beetorangejuice', 'Beetroot orange juice', { beetroot: 60, orange: 130 }, 'Peel the beetroot and the orange. Take out the seeds.', 'A small piece of ginger', { tip: 'It can turn urine pink. That is harmless.' }),
  J('vitc', 'guavaorangejuice', 'Guava orange juice', { guava: 80, orange: 110 }, 'Cut the ripe guava. Peel the orange.', '', { steps: ['Cut the ripe guava. Peel the orange and take out the seeds.', 'Blend with half a glass of boiled and cooled water.', 'Strain out the hard guava seeds and drink it fresh.'] }),
  J('vitc', 'kiwicucumberjuice', 'Kiwi cucumber juice', { kiwi: 100, cucumber: 110 }, 'Peel the kiwi. Cut the kiwi and the cucumber.', 'Pudina'),
  J('cool', 'cucumberapplejuice', 'Cucumber apple juice', { cucumber: 130, apple: 80 }, 'Wash and cut the cucumber and the apple.', 'Lemon, pudina'),
  J('cool', 'pineapplemintjuice', 'Pineapple pudina juice', { pineapple: 150, cucumber: 40 }, 'Peel and cut the pineapple and the cucumber.', 'A lot of pudina, lemon'),
  J('cool', 'grapesmintjuice', 'Green grapes pudina juice', { grapes: 150 }, 'Wash the green grapes very well.', 'A lot of pudina, lemon'),
  J('cool', 'rawmangojuice', 'Raw mango pudina juice', { rawmango: 90 }, 'Peel the raw mango and cut it.', 'Pudina, roasted jeera, a pinch of black salt', { tip: 'It is sour. Drink it slowly.' }),
];
// Almost no fruit sugar in these.
const GREEN = ['tomatojuice', 'palakjuice', 'laukijuice', 'pethajuice', 'karelajuice', 'cucumberjuice', 'amlajuice', 'plaintomatojuice', 'rawmangojuice'];
export const JUICE_IDS = [...JUICES.map((f) => f.id), 'orangejuice', 'juice'];
export const FRUIT_JUICE_IDS = JUICE_IDS.filter((id) => !GREEN.includes(id));
export const LADDU_IDS = [...LADDUS.map((f) => f.id), 'dryfruitladdu', 'tilladdu'];

const fruit = (id, name, unit, grams, kcal, protein, carbs, fat, fibre) => ({ id, name, icon: id, type: 'v', tags: [], unit, grams, kcal, protein, carbs, fat, fibre, flags: [], group: 'Fruits', side: true, portion: [0.5, 3, 0.5], usual: 1 });
export const MORE_FRUITS = [
  fruit('blackgrapes', 'Black grapes', 'bowl', 100, 69, 0.7, 17.2, 0.2, 0.9), fruit('kinnow', 'Kinnow (santra)', 'kinnow', 120, 64, 1, 13.8, 0.4, 2.2), fruit('phalsa', 'Phalsa', 'bowl', 100, 75, 1.3, 15.5, 0.6, 1.5), fruit('shahtoot', 'Shahtoot (mulberry)', 'bowl', 100, 43, 1.4, 8.1, 0.4, 1.7),
  fruit('tadgola', 'Tadgola (ice apple)', '3 pieces', 120, 35, 0.6, 5.9, 0.1, 1.2), fruit('khubani', 'Khubani (apricot)', '3 khubani', 105, 50, 1.5, 9.6, 0.4, 2.1), fruit('japaniphal', 'Japani phal (persimmon)', 'fruit', 140, 98, 0.8, 21, 0.3, 5), fruit('loquat', 'Loquat (lokat)', '6 loquat', 100, 47, 0.4, 10.4, 0.2, 1.7),
  fruit('kacchaaam', 'Raw mango', 'small bowl', 80, 39, 0.6, 8.5, 0.1, 2.4), fruit('passionfruit', 'Passion fruit', '2 fruits', 40, 39, 0.9, 5.2, 0.3, 4.2),
];
const SHOP = (id, name, grams, kcal, protein, carbs, fat, fibre, flags) => ({ id, name, icon: 'laddu', type: 'v', tags: [], unit: 'laddu', grams, kcal, protein, carbs, fat, fibre, flags, group: 'Sweets', portion: [0.5, 3, 0.5], usual: 1, better: ['Have it after a meal, not on an empty stomach', 'Eat it slowly, one piece'], swap: 'coconutladdu' });
export const SHOP_LADDUS = [SHOP('ravaladdu', 'Rava laddu', 35, 160, 2.2, 21, 7.2, 1, ['gluten', 'milk', 'ghee', 'nuts']), SHOP('boondiladdu', 'Boondi laddu', 40, 185, 2.5, 25, 8.3, 0.9, ['ghee']),
  SHOP('churmaladdu', 'Churma laddu', 40, 190, 2.8, 23, 9.4, 1.6, ['gluten', 'ghee']), SHOP('mawacoconutladdu', 'Coconut mawa laddu', 30, 140, 2.6, 14, 8.2, 1.4, ['milk'])];
