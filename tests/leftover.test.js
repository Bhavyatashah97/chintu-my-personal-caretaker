import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { LIKES } from '../web/js/foods.js';
import { MOODS, moodOffer, talkStart } from '../web/js/caring.js';
import { feel } from '../web/js/careacts.js';

const day = S.today();
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), pace: 0.5, ...extra }, { id: 'profile' });
  S.put('weight', { kg: 78 }, { id: `weight:${day}`, day });
}
const plan = (slots) => slots.forEach((slot) => T.saveRows(slot, day, [{ id: 'roti', qty: 1 }]));

test('calories are only left over when every meal is chosen or skipped', () => {
  begin();
  plan(['breakfast', 'lunch', 'snack']);
  assert.equal(T.leftOver(day), 0);
  plan(['dinner']);
  const open = T.leftOver(day);
  assert.ok(open > 50);
  assert.equal(open, Math.round(T.plan().target - T.dayFood(day).total.kcal - T.capOf('bed', day)));
  T.skip('snack', day);
  assert.ok(T.leftOver(day) > open);
  assert.ok(!T.leftPlaces(day).includes('snack'));
  T.tickAll('lunch', day);
  assert.ok(!T.leftPlaces(day).includes('lunch'));
});
test('the chosen meal gets room for all of it, and the day stays the same', () => {
  begin();
  plan(['breakfast', 'lunch', 'snack', 'dinner']);
  const left = T.leftOver(day);
  const all = T.takesLeft('dinner', day);
  assert.equal(all, Math.min(left, Math.round(400 - T.mealOn('dinner', day).kcal)));
  const target = ['breakfast', 'lunch', 'snack', 'dinner'].reduce((n, s) => n + T.capOf(s, day), 0);
  T.lend(day, 'dinner', T.leftLoans('dinner', day));
  const room = T.capOf('dinner', day) - T.mealOn('dinner', day).kcal;
  assert.ok(room <= all + 1 && room > all - 40, `${room} of ${all}`);
  assert.ok(Math.abs(target - ['breakfast', 'lunch', 'snack', 'dinner'].reduce((n, s) => n + T.capOf(s, day), 0)) < 0.01);
  T.giveBack('dinner', day); // not used, so it goes back
  assert.ok(Math.abs(T.leftOver(day) - left) < 1);
});
test('nobody who should not count is asked', () => { begin({ conditions: ['eating'] }); plan(['breakfast', 'lunch', 'snack', 'dinner']); assert.equal(T.leftOver(day), 0); });
test('every mood is saved, and only after a hard one he offers to talk', () => {
  begin();
  const s = { dayNo: 3, log: [], has: () => false, lows: 0 };
  for (const id of Object.keys(MOODS)) {
    const reply = feel(id, s);
    assert.equal(S.list('mood').at(-1).data.id, id);
    if (id === 'good') { assert.ok(!reply.do); continue; }
    assert.equal(reply.do[0][1], 'talk');
    assert.equal(reply.do.at(-1)[0], 'Not now');
    assert.match(talkStart(id, s), /\?$/);
  }
  assert.ok(moodOffer('low', { ...s, lows: 6 }).do.some(([, what]) => what === 'call'));
});
