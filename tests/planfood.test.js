// How Chintu spreads the food of his plans, and that a person can add as much of a dish as the calories allow.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, LIKES, calories } from '../web/js/foods.js';
import { SLOTS, isSoya, sourceOf, dayTotal } from '../web/js/mealplan.js';
import { ideasFor } from '../web/js/leftover.js';
import { addDays } from '../web/js/cycle.js';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; }, removeItem: (k) => { delete kept[k]; } };
const today = S.today();
const MEALS = Object.keys(SLOTS);
function begin(extra = {}) {
  for (const k of Object.keys(kept)) delete kept[k];
  S.removeAll();
  const p = { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 78, goalWeight: 65, activity: 'light', goal: 'tone', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), ...extra };
  S.put('profile', p, { id: 'profile' });
  S.put('weight', { kg: p.startWeight }, { id: `weight:${today}`, day: today });
}
const ids = (slot, day) => T.mealOn(slot, day).rows.map((r) => r.id);
const soyaMeals = (day) => MEALS.filter((slot) => ids(slot, day).some(isSoya)).length;
const spread = (days) => days.forEach((day, i) => {
  assert.ok(soyaMeals(day) <= 1, `${day}: soya in ${soyaMeals(day)} meals`);
  if (i) assert.ok(!(soyaMeals(day) && soyaMeals(days[i - 1])), `${day}: soya two days in a row`);
});

test('soya is in one meal at most, and never two days in a row', () => {
  for (const extra of [{}, { diet: 'vegan' }, { diet: 'nonveg' }, { goal: 'muscle' }, { likes: ['soya', 'rice', 'roti'] }]) {
    begin(extra);
    const days = T.datesFrom(today, 14);
    T.fillDates(days);
    spread(days);
  }
});
test('days made one by one, or a single meal made again, keep to it too', () => {
  for (let n = 0; n < 6; n++) {
    begin();
    const days = T.datesFrom(today, 5);
    for (const i of [2, 0, 1, 4, 3]) T.fillDates([days[i]]);
    for (const day of days) for (const slot of MEALS) T.fillMeal(slot, day);
    spread(days);
  }
});
test('soya the person chose or ate counts', () => {
  for (let n = 0; n < 8; n++) {
    begin();
    T.saveRows('dinner', addDays(today, 1), [{ id: 'soyabhurji', qty: 1 }]);
    T.saveRows('breakfast', today, [{ id: 'pohabowl', qty: 1 }]);
    T.fillDates(T.datesFrom(today, 3));
    assert.deepEqual([0, 1, 2].map((i) => soyaMeals(addDays(today, i))), [0, 1, 0]);
  }
});
test('lunch and dinner have protein from different places, and the day has dal or beans', () => {
  begin();
  const days = T.datesFrom(today, 28);
  T.fillDates(days);
  let same = 0; let pulses = 0; let strong = 0;
  for (const day of days) {
    const [a, b] = ['lunch', 'dinner'].map((s) => ids(s, day).map(sourceOf).filter(Boolean));
    strong += a.length > 0 && b.length > 0;
    same += a.some((x) => b.includes(x));
    pulses += MEALS.some((s) => ids(s, day).some((id) => ['dal', 'beans', 'besan', 'soya'].includes(sourceOf(id))));
  }
  assert.ok(strong >= 25, `protein in both: ${strong}`);
  assert.ok(same <= 10, `the same source: ${same}`);
  assert.equal(pulses, 28);
});
test('left-over calories: no soya when there was some today or yesterday', () => {
  begin();
  const has = (day) => ideasFor('dinner', day, 250, []).some(({ food }) => isSoya(food.id));
  assert.ok(has(today));
  T.saveRows('lunch', addDays(today, -1), [{ id: 'soyacurry', qty: 1 }]);
  assert.ok(!has(today));
});
test('a fifth dhokla is saved as it is', () => {
  begin();
  T.saveRows('lunch', today, [{ id: 'dhokla', qty: 7 }]);
  assert.equal(T.mealOn('lunch', today).rows[0].qty, 7);
  assert.equal(T.mealOn('lunch', today).kcal, calories(FOOD.dhokla, 7));
});
