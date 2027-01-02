// All foods in every meal, the cheat meal, and changing a full meal from the Health page.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, FOODS, LIKES, allowed, calories } from '../web/js/foods.js';
import { MORE_DISHES, MORE_SIMPLE } from '../web/js/morefoods.js';
import { SLOTS, CHEAT_TABS, fullMenu, tabsOf, amounts, usual, mealCalories } from '../web/js/mealplan.js';
import { JUICE_GOALS } from '../web/js/juices.js';
import { CARE, clash } from '../web/js/care.js';
import { borrow, dateFor } from '../web/js/cheat.js';
import { addDays } from '../web/js/cycle.js';

const today = S.today();
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { sex: 'f', age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'nonveg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: [0], cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
}
const NEW = [...MORE_DISHES, ...MORE_SIMPLE];
const junk = (foods) => new Set(tabsOf(foods).filter(([name]) => CHEAT_TABS.includes(name)).flatMap(([, list]) => list.map((f) => f.id)));

test('the menu has pasta, appe, raw banana sabzi and many fruits, each in one tab', () => {
  begin();
  const tabs = tabsOf(fullMenu(T.profile(), T.allFoods()));
  const all = tabs.flatMap(([, list]) => list.map((f) => f.id));
  assert.equal(all.length, new Set(all).size);
  for (const id of ['pastared', 'vegappe', 'kachakela', 'pizza', 'burgerveg', 'roti', 'pohabowl', 'pineapple', 'litchi']) assert.ok(all.includes(id), id);
  assert.ok(tabs.find(([name]) => /^Fruits/.test(name))[1].length >= 25);
  for (const f of NEW) assert.ok(all.includes(f.id), f.id);
});

test('the full menu keeps the diet, the allergies and the health rules', () => {
  for (const diet of ['veg', 'egg', 'vegan']) {
    begin({ diet });
    for (const f of fullMenu(T.profile(), T.allFoods())) { assert.ok(f.type !== 'n', `${diet} ${f.id}`); if (diet !== 'egg') assert.ok(f.type !== 'e', f.id); }
  }
  for (const allergy of ['milk', 'gluten', 'nuts', 'egg']) {
    begin({ allergies: [allergy] });
    for (const f of fullMenu(T.profile(), T.allFoods())) assert.ok(allowed(f, T.profile()) && !(f.flags || []).includes(allergy), `${allergy} ${f.id}`);
  }
  begin({ conditions: ['diabetes'] });
  assert.ok(!fullMenu(T.profile(), T.allFoods()).some((f) => ['gulabjamun', 'cola', 'jalebi'].includes(f.id)));
  assert.ok(clash('kamrakh', ['kidney']));
});

test('every new food has a sensible amount', () => {
  for (const f of NEW) {
    const [lo, hi, step] = amounts(FOOD[f.id]);
    assert.ok(lo > 0 && lo <= usual(FOOD[f.id]) && usual(FOOD[f.id]) <= hi && step > 0, f.id);
    assert.ok(calories(FOOD[f.id], usual(FOOD[f.id])) <= 650, `${f.id} ${calories(FOOD[f.id], usual(FOOD[f.id]))}`);
    if (f.swap) assert.ok(FOOD[f.swap], `${f.id} swap`);
  }
});

test('junk food and sweets are never planned by the app itself', () => {
  begin();
  const bad = new Set(FOODS.filter((f) => f.better && junk(FOODS).has(f.id)).map((f) => f.id));
  assert.ok(bad.size > 40);
  T.fillDates(T.datesFrom(today, 7));
  for (const day of T.datesFrom(today, 7)) for (const slot of Object.keys(SLOTS)) for (const r of T.mealOn(slot, day).rows) assert.ok(!bad.has(r.id), r.id);
});

test('a cheat meal takes its calories from the same day, and the day stays the same', () => {
  begin();
  const day = addDays(today, 1);
  const slots = Object.keys(SLOTS);
  const caps = () => slots.map((s) => T.capOf(s, day));
  const before = caps();
  const want = before[slots.indexOf('dinner')] + 200;
  T.saveProfile({ cheat: { day: T.weekday(day), slot: 'dinner' } });
  const { loans, rest } = borrow('dinner', day, 200);
  assert.equal(rest, 0);
  assert.ok(loans.length > 1, 'shared between meals');
  T.lend(day, 'dinner', loans);
  const after = caps();
  assert.ok(Math.abs(after[slots.indexOf('dinner')] - want) <= 1);
  assert.ok(Math.abs(after.reduce((a, b) => a + b) - before.reduce((a, b) => a + b)) <= 1);
  after.forEach((n, i) => assert.ok(n >= before[i] / 2, slots[i]));
});

test('the assistant leaves the cheat meal alone', () => {
  begin();
  const day = addDays(today, 2);
  T.saveProfile({ cheat: { day: T.weekday(day), slot: 'dinner' } });
  T.saveRows('dinner', day, [{ id: 'pizza', qty: 2 }]);
  T.fillDates([day], { keep: false });
  assert.deepEqual(T.mealOn('dinner', day).rows.map((r) => r.id), ['pizza']);
  assert.ok(T.mealOn('lunch', day).rows.length);
  assert.equal(dateFor(T.weekday(today), 'dinner'), today);
  T.saveRows('dinner', today, [{ id: 'pizza', qty: 1 }]);
  T.tickAll('dinner', today);
  assert.equal(dateFor(T.weekday(today), 'dinner'), addDays(today, 7));
});

test('low omega 3 is like the others, and no health page suggests a food that is bad for it', () => {
  assert.equal(CARE.omega.name, 'Low omega 3');
  for (const [key, c] of Object.entries(CARE)) for (const [id] of c.foods) { assert.ok(FOOD[id], `${key} ${id}`); assert.ok(!(c.avoid || []).includes(id), `${key} ${id}`); }
});

test('in a full meal a food can go out for the suggested one', () => {
  begin();
  const slot = 'lunch';
  const cap = mealCalories(slot, T.plan());
  const day = 0;
  const id = 'chole';
  const entry = { id, qty: 0.5, slot, days: [day] };
  const full = [{ id: 'rice', qty: 1 }, { id: 'toordal', qty: 1 }, { id: 'roti', qty: Math.ceil((cap - calories(FOOD.rice, 1) - calories(FOOD.toordal, 1)) / FOOD.roti.kcal) }];
  assert.ok(!T.tryFixed(entry, { [day]: full })[day].after);
  const swapped = T.tryFixed(entry, { [day]: full.filter((i) => i.id !== 'roti') })[day].after;
  assert.ok(swapped?.some((i) => i.id === id) && !swapped.some((i) => i.id === 'roti'));
});

test('laddus, juices and fruits have their own tabs, and they come first where people eat them', () => {
  begin();
  const all = fullMenu(T.profile(), T.allFoods());
  const names = (slot) => tabsOf(all, slot).map(([name]) => name);
  const tab = (name) => tabsOf(all).find(([n]) => n === name)[1];
  assert.ok(tab('Laddus').length >= 22);
  assert.ok(tab('Juices').length >= 30);
  assert.ok(tab('Fruits').length >= 44);
  assert.ok(tab('Juices').every((f) => JUICE_GOALS.some(([id]) => id === f.good)));
  assert.ok(names('breakfast').indexOf('Juices') < 3 && names('snack').indexOf('Healthy laddus') < 3 && names('snack').indexOf('Fruits') < 3);
  assert.deepEqual([...names('breakfast')].sort(), [...names('dinner')].sort());
  for (const f of [...tab('Laddus'), ...tab('Juices')]) { const [lo, hi] = amounts(f); assert.ok(lo > 0 && usual(f) <= hi, f.id); assert.ok(f.kcal > 15 && f.kcal < 170, `${f.id} ${f.kcal}`); }
});

test('sweet juices and laddus are gone with diabetes, and all juices with a kidney problem', () => {
  begin({ conditions: ['diabetes'] });
  const sugar = fullMenu(T.profile(), T.allFoods()).map((f) => f.id);
  for (const id of ['applejuice', 'grapejuice', 'coconutladdu', 'dryfruitladdu', 'boondiladdu']) assert.ok(!sugar.includes(id), id);
  assert.ok(sugar.includes('cucumberjuice'));
  begin({ conditions: ['kidney'] });
  assert.ok(!fullMenu(T.profile(), T.allFoods()).some((f) => f.group === 'Juices'));
  begin({ conditions: ['pregnant'] });
  assert.ok(!fullMenu(T.profile(), T.allFoods()).some((f) => ['laukijuice', 'karelajuice', 'methiladdu'].includes(f.id)));
});
