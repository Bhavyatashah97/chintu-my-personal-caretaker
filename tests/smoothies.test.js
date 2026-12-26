// Smoothies, cool drinks and the healthy dishes that came with them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD, FOODS, SMOOTHIES, INGREDIENTS, LIKES, DIETS, ALLERGIES, allowed, suggestable, recipeFor, freshNote, calories } from '../web/js/foods.js';
import { MENU, SLOTS, menuFor, optionsFor, groupsOf, mealCalories, mealTotal, buildDay, amounts, usual, isBread, needsBread, plate } from '../web/js/mealplan.js';
import { CARE, CARE_SOURCES, clash } from '../web/js/care.js';
import { dailyPlan } from '../web/js/health.js';

const person = (more = {}) => ({ sex: 'f', age: 30, height: 160, activity: 'light', goal: 'lose', pace: 0.5, diet: 'nonveg', conditions: [], allergies: [], dislikes: [], likes: LIKES.map((l) => l.id), ...more });
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Seven days in a row, each one different from the day before.
function buildWeekPlan(profile, plan, random) {
  const week = [];
  for (let i = 0; i < 7; i++) week.push(buildDay(profile, plan, { random, avoid: week[i - 1] ? Object.values(week[i - 1]).flat().map((item) => item.id) : [] }));
  return week;
}
const NEW = {
  breakfast: ['pesarattu', 'ravaidli', 'ragiidli', 'vegseviyan', 'vegappe', 'eggparatha'],
  lunch: ['makkiroti', 'sarsonsaag', 'rajmarice', 'soyaroll'],
  snack: ['chanasalad', 'fruitbowl', 'pomegranate', 'pear', 'grapes', 'chikki', 'dryfruitladdu', 'sunflowerseeds', 'beetcarrotjuice', 'kokumsharbat', 'belsharbat', 'aampanna'],
  dinner: ['makkiroti', 'paneerroll', 'eggroll', 'tomatosoup', 'lemoncoriandersoup'],
};
const ALL = [...new Set([...SMOOTHIES, ...Object.values(NEW).flat()])];
const tabs = (slot, p, target = 1500) => {
  const o = optionsFor(slot, mealCalories(slot, { target }), p);
  return Object.fromEntries(groupsOf(slot, [...o.main, ...o.light].map((x) => x.food).concat(o.along)));
};

test('breakfast and snack have a tab with all 11 smoothies, and they are in no other tab', () => {
  assert.equal(SMOOTHIES.length, 11);
  for (const target of [1200, 1500, 2300]) for (const slot of ['breakfast', 'snack']) {
    const { Smoothies, ...rest } = tabs(slot, person({ likes: [] }), target);
    assert.deepEqual(Smoothies.map((f) => f.id).sort(), [...SMOOTHIES].sort(), `${slot} ${target}`);
    assert.ok(!Object.values(rest).flat().some((f) => SMOOTHIES.includes(f.id)), slot);
  }
  assert.ok(!['lunch', 'dinner'].some((slot) => MENU[slot].some((id) => SMOOTHIES.includes(id))));
});

test('a smoothie is fresh, has no added sugar and no ice, and one glass is the usual amount', () => {
  for (const id of SMOOTHIES) {
    const f = FOOD[id];
    const steps = f.steps.join(' ');
    assert.ok(!f.ing.jaggery && !/sugar|honey|gud\b/i.test(f.spice), id);
    assert.ok(/mixer/.test(steps) && !/fridge|\bice\b|frozen|chilled|overnight/i.test(steps), id);
    if (f.ing.milk) assert.ok(/Boil the milk/.test(steps), id);
    if (f.ing.milk || f.ing.curd || f.ing.soymilk) assert.match(freshNote(f), /fresh and use it the same day/);
    assert.ok(f.kcal <= 260 && f.protein >= 4, `${id} ${f.kcal} ${f.protein}`);
    assert.equal(usual(f, 900), 1);
    assert.equal(amounts(f)[0], 0.5);
  }
});

test('the new dishes are in their meal, with a recipe, and values that come from the ingredients', () => {
  for (const [slot, ids] of Object.entries(NEW)) for (const id of ids) {
    assert.ok(MENU[slot].includes(id), `${slot} ${id}`);
    assert.ok(menuFor(slot, person()).some((f) => f.id === id), `${slot} ${id}`);
  }
  for (const id of ALL) {
    const f = FOOD[id];
    if (!f.recipe) { assert.ok(['pomegranate', 'pear', 'grapes', 'sunflowerseeds'].includes(id), id); continue; }
    const sum = Object.entries(f.ing).reduce((n, [key, grams]) => n + (INGREDIENTS[key][1] * grams) / 100, 0);
    assert.equal(f.kcal, Math.round(sum), id);
    assert.ok(f.steps.length === 3 && f.mins > 0, id);
  }
  // Approved for one meal each. Only makki roti is for lunch and dinner.
  for (const id of Object.values(NEW).flat().filter((x) => x !== 'makkiroti')) assert.equal(Object.keys(MENU).filter((slot) => MENU[slot].includes(id)).length, 1, id);
});

test('every flag follows from what is in the food', () => {
  const has = {
    milk: ['milk', 'curd', 'paneer'], ghee: ['ghee'], nuts: ['peanut', 'peanutbutter', 'almond', 'walnut'], soy: ['soya', 'soymilk', 'tofu'],
    gluten: ['atta', 'suji', 'seviyan', 'maida', 'daliya', 'bread'], egg: ['egg', 'eggwhite'], root: ['potato', 'carrot', 'beetroot', 'arbi'],
  };
  for (const id of ALL.filter((x) => FOOD[x].recipe)) {
    const f = FOOD[id];
    for (const [flag, keys] of Object.entries(has)) assert.equal(f.flags.includes(flag), keys.some((key) => f.ing[key]), `${id} ${flag}`);
    assert.equal(f.type, f.ing.egg ? 'e' : 'v', id);
  }
});

test('nobody is offered a new food that breaks the diet or an allergy', () => {
  const shown = (p) => Object.keys(SLOTS).flatMap((slot) => menuFor(slot, p));
  for (const diet of Object.keys(DIETS)) {
    const ids = shown(person({ diet })).map((f) => f.id);
    for (const id of ['eggparatha', 'eggroll']) assert.equal(ids.includes(id), ['egg', 'nonveg'].includes(diet), `${diet} ${id}`);
    assert.equal(ids.includes('beetcarrotjuice'), diet !== 'jain', diet);
    if (diet === 'vegan') assert.deepEqual(SMOOTHIES.filter((id) => ids.includes(id)), ['soyabananashake']);
  }
  for (const allergy of Object.keys(ALLERGIES)) for (const f of shown(person({ allergies: [allergy] }))) assert.ok(!f.flags.includes(allergy) && !(allergy === 'milk' && f.flags.includes('ghee')), `${allergy} ${f.id}`);
  assert.ok(tabs('snack', person({ allergies: ['milk', 'nuts'] })).Smoothies.length === 1);
  assert.ok(!('Smoothies' in tabs('snack', person({ allergies: ['milk', 'soy'] }))));
  // A Jain kitchen leaves out onion, ginger and garlic.
  for (const id of ALL.filter((x) => FOOD[x].recipe && allowed(FOOD[x], person({ diet: 'jain' })))) {
    const r = recipeFor(FOOD[id], { diet: 'jain' });
    assert.ok(!r.ing.some(([key]) => ['onion', 'potato', 'carrot', 'beetroot'].includes(key)) && !/ginger|garlic/i.test(r.spice), id);
  }
});

test('drinks that do not go with a health problem are nowhere, other foods are not offered', () => {
  const kidney = person({ conditions: ['kidney'] });
  for (const id of [...SMOOTHIES, 'coconutwater', 'beetcarrotjuice', 'belsharbat']) assert.ok(clash(id, ['kidney']) && !allowed(FOOD[id], kidney), id);
  // Coconut water has about 540 mg of potassium in a glass, and many tablets for the heart keep potassium in the body.
  assert.ok(!allowed(FOOD.coconutwater, person({ conditions: ['heart'] })) && FOOD.coconutwater.tip);
  const offered = (conditions) => Object.keys(SLOTS).flatMap((slot) => menuFor(slot, person({ conditions })).map((f) => f.id));
  const sweet = offered(['diabetes']);
  for (const id of ['datealmondshake', 'mangocurdsmoothie', 'beetcarrotjuice', 'kokumsharbat', 'belsharbat', 'aampanna', 'chikki', 'dryfruitladdu', 'dates', 'nimbupani']) assert.ok(!sweet.includes(id), id);
  assert.ok(allowed(FOOD.chikki, person({ conditions: ['diabetes'] }))); // the search still has it, so food that was eaten can be written down
  assert.ok(sweet.includes('sattubananashake') && sweet.includes('pear'));
  for (const id of ['tomatosoup', 'lemoncoriandersoup', 'chocobananashake', 'kokumsharbat', 'aampanna']) assert.ok(!offered(['acidity']).includes(id), id);
  assert.ok(!offered(['pregnant']).includes('belsharbat'));
  // The person decides: a dish they added themselves stays.
  assert.ok(menuFor('snack', person({ conditions: ['diabetes'], menu: { snack: { add: ['chikki'] } } })).some((f) => f.id === 'chikki'));
  // The app's own week never has a food that does not go with the problem.
  for (const c of ['diabetes', 'acidity', 'kidney', 'uric', 'fattyliver', 'heart']) {
    const p = person({ conditions: [c], diet: 'nonveg' });
    for (const day of buildWeekPlan(p, dailyPlan(p, 72), seeded(c.length * 7))) for (const { id } of Object.values(day).flat()) assert.ok(!clash(id, [c]), `${c} ${id}`);
  }
  for (const c of Object.values(CARE)) for (const id of c.avoid || []) assert.ok(FOOD[id], id);
  for (const c of Object.values(CARE)) for (const id of c.from) assert.ok(CARE_SOURCES[id], id);
});

test('no text promises that a drink melts fat or cleans the body', () => {
  for (const f of FOODS) assert.ok(!/detox|melt[s]? fat|burns? fat|cleans? (the|your) body|\bAI\b/i.test([f.name, f.tip, f.why, ...(f.steps || [])].join(' ')), f.id);
});

test('a roll is a meal by itself, saag comes with roti, and makki roti counts like a roti', () => {
  for (const [slot, id] of [['lunch', 'soyaroll'], ['dinner', 'paneerroll'], ['dinner', 'eggroll'], ['lunch', 'rajmarice']]) {
    assert.ok(!needsBread(id));
    assert.deepEqual(plate(FOOD[id], slot, 450, FOOD, ['roti']).items.map((i) => i.id), [id]);
  }
  assert.ok(needsBread('sarsonsaag') && isBread('makkiroti'));
  assert.deepEqual(plate(FOOD.sarsonsaag, 'lunch', 450, FOOD, ['makkiroti']).items.map((i) => i.id), ['sarsonsaag', 'makkiroti']);
  assert.ok(tabs('lunch', person()).Sabzi.some((f) => f.id === 'sarsonsaag'));
  const dinner = tabs('dinner', person({ diet: 'egg' }));
  assert.ok(dinner['Paneer, soya and tofu'].some((f) => f.id === 'paneerroll') && dinner.Egg.some((f) => f.id === 'eggroll') && dinner['Light dinner'].some((f) => f.id === 'tomatosoup'));
});

test('the week the app makes stays in its calories with the new foods', () => {
  let found = 0;
  for (let i = 1; i < 25; i++) for (const diet of ['veg', 'egg']) {
    const p = person({ diet });
    const plan = dailyPlan(p, 60 + i);
    for (const day of buildWeekPlan(p, plan, seeded(i * 31))) for (const slot of Object.keys(SLOTS)) {
      assert.ok(mealTotal(day[slot]).kcal <= mealCalories(slot, plan) + 1, `${diet} ${slot}`);
      for (const { id, qty } of day[slot]) { assert.ok(suggestable(FOOD[id], p) || slot === 'snack' || isBread(id), id); if (ALL.includes(id)) found += 1; if (SMOOTHIES.includes(id)) assert.ok(qty <= 1 && calories(FOOD[id], qty) <= 260, id); }
    }
  }
  assert.ok(found > 20, `${found}`);
});
