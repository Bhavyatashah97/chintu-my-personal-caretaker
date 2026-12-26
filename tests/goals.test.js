import test from 'node:test';
import assert from 'node:assert/strict';
import { GOALS, bestFor, wayOf } from '../web/js/goals.js';
import { dailyPlan, forecast } from '../web/js/health.js';
import { FOODS } from '../web/js/foods.js';

const person = (extra = {}) => ({ sex: 'f', age: 30, height: 160, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], ...extra });
const plan = (goal, weight = 65, extra = {}) => dailyPlan(person({ goal, ...extra }), weight);

test('every goal moves the calories the right way', () => {
  for (const id of Object.keys(GOALS)) {
    const p = plan(id);
    assert.equal(p.goal, wayOf(id), id);
    assert.equal(Math.sign(Math.round((p.target - p.tdee) / 20)), { lose: -1, maintain: 0, gain: 1 }[wayOf(id)], id);
  }
  assert.ok(plan('lose').target < plan('tone').target && plan('tone').target < plan('maintain').target);
  assert.ok(plan('maintain').target < plan('muscle').target && plan('muscle').target < plan('gain').target);
});
test('toned and muscle get more protein, never with a kidney problem', () => {
  assert.ok(plan('tone').macros.protein > plan('lose').macros.protein);
  assert.ok(plan('muscle').macros.protein > plan('gain').macros.protein);
  assert.ok(plan('muscle', 65, { conditions: ['kidney'] }).macros.protein <= 52);
  for (const id of Object.keys(GOALS)) { const p = plan(id); const m = p.macros; assert.ok(Math.abs(m.protein * 4 + m.carbs * 4 + m.fat * 9 - p.target) < 15 && m.protein * 4 <= p.target * 0.31, id); }
});
test('safety comes before the goal', () => {
  for (const c of ['pregnant', 'breastfeeding']) for (const id of Object.keys(GOALS)) assert.equal(plan(id, 65, { conditions: [c] }).goal, 'maintain');
  assert.equal(plan('tone', 65, { conditions: ['eating'] }).goal, 'maintain');
  assert.equal(plan('tone', 45).goal, 'maintain');
  for (const id of ['lose', 'tone']) assert.ok(plan(id, 46.5).target >= 1200 || plan(id, 46.5).target >= plan(id, 46.5).tdee - 10);
});
test('a goal weight works for toned and muscle too', () => {
  const p = person({ goal: 'tone', goalWeight: 60 });
  assert.ok(forecast(p, 65, { food: dailyPlan(p, 65).target }).days > 100);
  assert.equal(dailyPlan(p, 60).goal, 'maintain');
});
test('the best dishes come first and are real food', () => {
  assert.ok(bestFor('muscle', FOODS)[0].protein > 25);
  assert.ok(bestFor('tone', FOODS).slice(0, 5).every((f) => f.protein / f.kcal > 0.1));
  assert.deepEqual(bestFor('maintain', FOODS), []);
  assert.ok(bestFor('healthy', FOODS)[0].fibre > 0);
});
