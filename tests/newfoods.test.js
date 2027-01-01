// The foods of 1.88.0: sandwiches, protein dishes, salads, raitas, chillas, khichdis, soups, cutlets, juices and fruits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, FOODS, INGREDIENTS, LIKES, allowed, calories } from '../web/js/foods.js';
import { NEW_DISHES, NEW_FRUITS } from '../web/js/newfoods.js';
import { SLOTS, fullMenu, tabsOf, amounts, usual, proteinFoods, sandwichKind } from '../web/js/mealplan.js';
import { pictureOf } from '../web/js/pics.js';
import { clash } from '../web/js/care.js';

const today = S.today();
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { sex: 'f', age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'nonveg', likes: LIKES.map((l) => l.id), ...extra }, { id: 'profile' });
}
const ALL = [...NEW_DISHES, ...NEW_FRUITS];
const menu = () => fullMenu(T.profile(), T.allFoods());
const tab = (name) => tabsOf(menu()).find(([n]) => n === name)?.[1] || [];

test('no food has the id of another, and every dish has a full recipe, a picture and a sensible amount', () => {
  assert.equal(FOODS.length, new Set(FOODS.map((f) => f.id)).size);
  for (const f of ALL) {
    const food = FOOD[f.id];
    assert.ok(existsSync(new URL(`../web/${pictureOf(food)}`, import.meta.url)), `${f.id} picture`);
    const [lo, hi, step] = amounts(food);
    assert.ok(lo > 0 && lo <= usual(food) && usual(food) <= hi && step > 0, f.id);
    assert.ok(calories(food, usual(food)) <= 500 && food.kcal >= 20, `${f.id} ${food.kcal}`);
    const energy = food.protein * 4 + food.carbs * 4 + food.fat * 9;
    assert.ok(Math.abs(energy - food.kcal) <= Math.max(25, food.kcal * 0.2), `${f.id} ${food.kcal} ${energy}`);
    if (!f.ing) continue;
    assert.ok(food.recipe && f.steps.length === 3 && f.steps.every((s) => s.length > 8) && f.mins > 0, `${f.id} recipe`);
    for (const [key, grams] of Object.entries(f.ing)) assert.ok(INGREDIENTS[key] && grams > 0, `${f.id} ${key}`);
    if (f.swap) assert.ok(FOOD[f.swap] && !FOOD[f.swap].better, `${f.id} swap`);
  }
});
test('vegetarians never see egg, chicken, fish or mutton in them, and allergies count', () => {
  const meat = /chicken|fish|prawn|mutton|turkey|squid|crab|tuna|salmon|bangda|rohu|liver|egg/;
  for (const diet of ['veg', 'vegan', 'jain']) { begin({ diet }); for (const f of menu()) assert.ok(f.type === 'v' && !Object.keys(f.ing || {}).some((k) => meat.test(k)), `${diet} ${f.id}`); }
  for (const [flag, keys] of [['milk', ['paneer', 'curd', 'milk', 'cheese', 'butter', 'ghee', 'hungcurd']], ['gluten', ['bread', 'atta', 'suji', 'oats', 'pasta']], ['nuts', ['peanut', 'almond', 'walnut', 'cashew', 'peanutbutter']], ['soy', ['soya', 'tofu', 'tempeh', 'edamame', 'soymilk']]]) {
    begin({ allergies: [flag] });
    for (const f of menu().filter((x) => ALL.some((n) => n.id === x.id))) assert.ok(!Object.keys(f.ing || {}).some((k) => keys.includes(k)), `${flag} ${f.id}`);
  }
});
test('the menu has places for sandwiches, chillas, salads and raitas, and protein food for both', () => {
  begin();
  assert.ok(tab('Sandwiches').length >= 46 && tab('Chilla').length >= 21 && tab('Salads').length >= 42 && tab('Raita').length === 15);
  for (const kind of ['Grilled', 'Not grilled']) assert.ok(tab('Sandwiches').filter((f) => sandwichKind(f) === kind).length >= 15, kind);
  const strong = proteinFoods(menu());
  assert.ok(strong.filter((f) => f.type === 'v').length >= 60 && strong.filter((f) => f.type !== 'v').length >= 50);
  assert.ok(strong.every((f) => !f.better));
  begin({ diet: 'veg' });
  assert.ok(proteinFoods(menu()).every((f) => f.type === 'v'));
});
test('foods that do not go with a health problem are hidden', () => {
  for (const [id, c] of [['grapefruit', 'cholesterol'], ['grapefruit', 'heart'], ['freshkhajoor', 'diabetes'], ['chickenliver', 'pregnant'], ['rawpapayasalad', 'pregnant'], ['wheybananashake', 'kidney'], ['crabcurry', 'uric']]) assert.ok(clash(id, [c]), `${id} ${c}`);
});
test('the app plans the new dishes too, but never a treat', () => {
  begin({ goalWeight: 50 });
  const days = T.datesFrom(today, 28);
  T.fillDates(days);
  const planned = new Set(days.flatMap((d) => Object.keys(SLOTS).flatMap((s) => T.mealOn(s, d).rows.map((r) => r.id))));
  assert.ok(NEW_DISHES.filter((f) => planned.has(f.id)).length >= 10);
  for (const f of NEW_DISHES.filter((x) => x.better)) assert.ok(!planned.has(f.id), f.id);
  assert.ok(allowed(FOOD.kachchasandwich, T.profile()));
});
