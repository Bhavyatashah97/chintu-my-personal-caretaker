import test from 'node:test';
import assert from 'node:assert/strict';
import { planOutlook, KCAL_PER_KG, LESS_PER_KG } from '../web/js/health.js';

const rows = (food, exercise = []) => food.map((f, i) => ({ day: `d${i}`, food: f, ready: f >= 1000, exercise: exercise[i] || 0 }));
const base = { tdee: 1800, weight: 70 };
const near = (a, b, by = 0.001) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test('one day: what is burned less what is eaten', () => {
  const out = planOutlook(rows([1400], [200]), base);
  assert.equal(out.days[0].gap, 600);
  near(out.kg, 600 / KCAL_PER_KG);
});
test('a day that is not planned to the end does not look like fasting', () => {
  const out = planOutlook(rows([1400, 300, 0, 1200]), base);
  assert.equal(out.days[1].eat, 1300);
  assert.equal(out.days[2].own, false);
  assert.equal(planOutlook(rows([300, 0]), base), null);
});
test('exercise inside the activity level is not counted twice', () => {
  const food = Array(7).fill(1400);
  near(planOutlook(rows(food, Array(7).fill(100)), { ...base, counted: 250 }).kg, planOutlook(rows(food), base).kg);
  near(planOutlook(rows(food, Array(7).fill(300)), { ...base, counted: 250 }).days[0].gap, 450);
});
test('the loss slows down, and never goes past the weight where eating and burning meet', () => {
  const out = planOutlook(rows(Array(84).fill(1400)), base);
  assert.ok(out.days[83].gap < out.days[0].gap);
  assert.ok(out.kg < (84 * 400) / KCAL_PER_KG && out.low < out.kg && out.kg < out.high);
  near(planOutlook(rows(Array(6000).fill(1400)), base).kg, 400 / LESS_PER_KG, 0.01);
});
test('workouts of the first week come again after the last planned one', () => {
  const out = planOutlook(rows(Array(21).fill(1400), [200, 0, 150]), base);
  assert.deepEqual([7, 8, 9, 14, 16].map((i) => out.days[i].exercise), [200, 0, 150, 200, 150]);
});
test('eating more than is burned gives a gain', () => assert.ok(planOutlook(rows([2200, 2200]), base).kg < 0));
