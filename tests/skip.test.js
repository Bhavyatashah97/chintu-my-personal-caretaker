import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { LIKES } from '../web/js/foods.js';
import { answer } from '../web/js/coach.js';
import { doAll } from '../web/js/doings.js';
import { doPlan } from '../web/js/move.js';
import { bell } from '../web/js/bells.js';
import { findings } from '../web/js/insight.js';
import { addDays } from '../web/js/cycle.js';

const day = S.today();
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: 3, cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
  S.put('weight', { kg: 78 }, { id: `weight:${day}`, day });
  T.saveRows('lunch', day, [{ id: 'toordal', qty: 1 }, { id: 'roti', qty: 2 }]);
  T.saveOn(day, [{ id: 'walk', mins: 30, pace: 'mid', part: 'cardio', block: 0 }]);
}

test('a skipped meal counts nothing, keeps its plan and can come back', () => {
  begin();
  const kcal = T.dayFood(day).total.kcal;
  T.skip('lunch');
  const meal = T.mealOn('lunch', day);
  assert.deepEqual([meal.skipped, meal.rows.length, meal.left.length, meal.kcal, meal.planned.length], [true, 0, 0, 0, 2]);
  assert.equal(T.dayFood(day).total.kcal, 0);
  assert.equal(bell(day).today.lunch, true, 'no question about it any more');
  assert.equal(T.planDays([day])[0].meals.lunch.items.length, 2, 'a copy of the day still has it');
  T.fillDates([day], { keep: false });
  assert.equal(T.mealOn('lunch', day).skipped, true);
  begin();
  T.skip('lunch'); T.skip('lunch', day, false);
  assert.equal(T.dayFood(day).total.kcal, kcal);
  T.skip('lunch'); T.saveRows('lunch', day, [{ id: 'khichdi', qty: 1 }]);
  assert.equal(T.mealOn('lunch', day).rows[0].id, 'khichdi', 'new food for the meal ends the skip');
});
test('a skipped workout burns nothing, and doing it after all counts', () => {
  begin();
  T.skip('workout');
  assert.equal(T.isSkipped('workout', day), true);
  assert.equal(T.exerciseBurn(day), 0);
  assert.equal(bell(day).today.moved, true);
  doPlan(day);
  assert.equal(T.isSkipped('workout', day), false);
});
test('Chintu understands it in the chat, and it can be undone', () => {
  begin();
  for (const [text, what] of [['I skipped lunch', 'lunch'], ['lunch nahi khaya', 'lunch'], ['I skipped my workout', 'workout'], ["I didn't do my exercise today", 'workout']]) {
    const out = answer(text);
    assert.equal(out.actions?.[0]?.what, what, text);
    const { undo } = doAll(out.actions);
    assert.equal(T.isSkipped(what), true, text);
    undo();
    assert.equal(T.isSkipped(what), false, text);
  }
  assert.ok(!answer('I always skipped breakfast last week')?.actions?.length);
  assert.ok(!answer('should I skip dinner?')?.actions?.some((a) => a.type === 'skip'));
});
test('many skipped meals are a finding, but not for someone with an eating disorder', () => {
  for (const conditions of [[], ['eating']]) {
    begin({ conditions });
    for (let n = 1; n < 9; n++) { S.put('water', { ml: 2000 }, { day: addDays(day, -n) }); if (n < 5) { T.saveRows('breakfast', addDays(day, -n), [{ id: 'pohabowl', qty: 1 }]); T.skip('breakfast', addDays(day, -n)); } }
    assert.equal(findings().some((f) => f.id === 'skipped'), !conditions.length);
  }
});
