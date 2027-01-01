// Fast: 1 kg a week, from less food and more moving, and only for those who can do it safely.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../web/js/health.js';

const person = (extra = {}) => ({ sex: 'f', age: 30, height: 165, activity: 'light', goal: 'lose', goalWeight: 60, pace: 1, conditions: [], ...extra });

test('food and moving together make up to 1 kg a week, and food never goes below the safe floor', () => {
  for (const sex of ['f', 'm']) for (const height of [150, 165, 185]) for (const age of [18, 40, 70]) for (const activity of Object.keys(H.ACTIVITY)) for (const weight of [70, 90, 130]) {
    const p = person({ sex, height, age, activity, goalWeight: 45 });
    const plan = H.dailyPlan(p, weight);
    if (H.bmi(weight, height) < 23) { assert.equal(plan.fast, false); continue; }
    assert.ok(plan.fast);
    assert.ok(plan.target >= Math.min(H.FLOOR[sex], plan.tdee) - 5 && plan.tdee - plan.target <= 760);
    assert.ok(plan.change >= -1.02, `${plan.change}`);
    assert.ok(plan.move >= 0 && plan.moveMins <= 60);
    assert.ok(plan.change <= H.dailyPlan({ ...p, pace: 0.5 }, weight).change + 0.02, 'never slower than Normal');
    if (plan.change > -0.95) assert.ok(plan.notes.some((n) => n.includes('Fast is about')));
  }
});

test('who cannot do it safely gets Normal and is told why', () => {
  for (const extra of [{ age: 17 }, ...['diabetes', 'heart', 'kidney', 'fattyliver', 'uric'].map((c) => ({ conditions: [c] }))]) {
    const plan = H.dailyPlan(person(extra), 90);
    assert.deepEqual([plan.fast, plan.move], [false, 0]);
    assert.ok(plan.change >= -0.52);
    assert.ok(plan.notes.some((n) => n.includes('Your speed is Normal')));
  }
  for (const c of ['pregnant', 'breastfeeding', 'eating']) assert.equal(H.dailyPlan(person({ conditions: [c] }), 90).goal, 'maintain');
  assert.equal(H.dailyPlan(person(), 60.5).fast, false); // a healthy weight
});

test('the days to the goal count with the faster speed', () => {
  const days = (pace) => { const p = person({ pace }); const plan = H.dailyPlan(p, 90); return H.forecast(p, 90, { food: plan.target, extra: plan.move }).days; };
  assert.ok(days(1) < days(0.5) * 0.75);
  assert.ok(days(1) >= 30 * 7);
});
