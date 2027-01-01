import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { moveState, setPart, setReal, setRest } from '../web/js/dayparts.js';
import { addDays } from '../web/js/cycle.js';

const today = S.today();
const list = [{ id: 'walk', mins: 30, pace: 'mid', part: 'cardio', block: 0 }];
const plans = () => S.list('dayplan').map((r) => r.day).sort();
function begin() {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: [], move: { level: 1, cardio: ['walk'], styles: [], skip: [] } }, { id: 'profile' });
}

test('a workout is saved for exactly the day that was open, also a past one, and nothing is done by itself', () => {
  for (const off of [-20, -8, -1, 0, 1, 6, 15]) {
    begin();
    const day = addDays(today, off);
    T.saveOwn(list, [T.weekday(day)], 1, day);
    assert.deepEqual(plans(), [day]);
    assert.equal(moveState(day).open.length, 1);
    assert.equal(S.list('workout').length, 0);
  }
});
test('a past workout can be done, opened again and skipped', () => {
  begin();
  const day = addDays(today, -3);
  T.saveOwn(list, [T.weekday(day)], 1, day);
  const [{ key }] = moveState(day).parts;
  setPart(day, key, 'done');
  assert.deepEqual(S.list('workout').map((r) => r.day), [day]);
  setPart(day, key, 'open');
  assert.equal(S.list('workout').length, 0);
  setRest(day, 'skipped');
  assert.equal(T.isSkipped('workout', day), true);
  assert.equal(T.isSkipped('workout', today), false);
});
test('repeating from today never fills other past days', () => {
  begin();
  T.saveOwn(list, [0, 1, 2, 3, 4, 5, 6], 2, today);
  assert.ok(plans().every((day) => day >= today));
  assert.equal(plans().length, 14);
});
test('food that is saved is only saved, on past days, today and later', () => {
  for (const off of [-9, -1, 0, 1, 9]) {
    begin();
    const day = addDays(today, off);
    T.saveRows('dinner', day, [{ id: 'roti', qty: 1 }]);
    assert.equal(T.mealOn('dinner', day).left.length, 1);
    assert.equal(T.eatenTotal(day).kcal, 0);
    T.clearDay(day);
    assert.equal(T.mealOn('dinner', day).rows.length, 0);
  }
});
const strong = [{ id: 'walk', mins: 30, pace: 'mid', part: 'cardio', block: 0 }, { id: 'squat', sets: 5, amount: 12, rest: 45, part: 'legs', block: 1 }, { id: 'pushup', sets: 5, amount: 10, rest: 45, part: 'legs', block: 1 }];
function planned() { begin(); T.saveOwn(strong, [T.weekday(today)], 1, today); return moveState(today).parts; }
const rec = () => S.list('workout', today)[0]?.data;
test('fewer sets give fewer minutes and calories, and the day burns only what was done', () => {
  const [, legs] = planned();
  setReal(today, legs.key, { items: legs.items.map((i) => ({ ...i, sets: 3 })) });
  const now = moveState(today);
  assert.ok(now.didMins < legs.mins && Math.abs(now.didKcal - legs.kcal * 0.6) < 2);
  assert.deepEqual([rec().mins, rec().kcal, T.exerciseBurn(today)], [now.didMins, now.didKcal, now.didKcal]);
  assert.deepEqual(T.planOn(today).list, strong); // the plan stays
});
test('finished earlier: the typed time counts, the same sets burn the same; less walking burns less', () => {
  const [walk, legs] = planned();
  setReal(today, legs.key, { items: legs.items, mins: 9 });
  assert.deepEqual([rec().mins, rec().kcal], [9, legs.kcal]);
  setReal(today, walk.key, { items: [{ ...walk.items[0], mins: 20 }], mins: 5 }); // a walk of 20 minutes cannot take 5
  assert.equal(rec().mins, 29);
  assert.ok(Math.abs(rec().kcal - legs.kcal - walk.kcal * 2 / 3) <= 1);
});
test('added exercises count on top, also inside the same time, and marking the rest keeps them', () => {
  const [walk, legs] = planned();
  setReal(today, legs.key, { items: [...legs.items, { id: 'plank', sets: 3, amount: 30, part: 'legs', block: 1 }], mins: legs.mins });
  const { did } = moveState(today).parts[1];
  assert.ok(did.mins === legs.mins && did.kcal > legs.kcal && did.items.length === 3);
  setRest(today, 'done');
  assert.deepEqual([rec().mins, rec().kcal], [walk.mins + did.mins, walk.kcal + did.kcal]);
  setPart(today, legs.key, 'open');
  setPart(today, legs.key, 'done');
  assert.equal(moveState(today).parts[1].did.kcal, legs.kcal); // as planned again
  assert.equal(rec().real, undefined);
});
test('nothing done of a part is a skipped part', () => {
  const [, legs] = planned();
  setReal(today, legs.key, { items: legs.items.map((i) => ({ ...i, sets: 0 })) });
  assert.equal(moveState(today).parts[1].state, 'skipped');
  assert.equal(rec(), undefined);
});
