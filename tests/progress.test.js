import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { planOutlook, KCAL_PER_KG } from '../web/js/health.js';
import { stepFinder } from '../web/js/steps.js';
import { LIKES } from '../web/js/foods.js';

const person = { name: 'Asha', sex: 'f', age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: T.DEFAULT_MOVE, tdeeShift: 90 };

test('clearing the weight takes every weight away, and the next one is a fresh start', () => {
  S.put('profile', person, { id: 'profile' });
  T.saveWeight(64, '2026-12-01'); T.saveWeight(63, '2026-12-08'); S.put('steps', { n: 10 }, { id: 'steps:x' });
  T.clearWeight();
  assert.equal(T.hasWeight(), false);
  assert.deepEqual(T.weights(), []);
  assert.equal(T.profile().startWeight, null);
  assert.equal(T.profile().tdeeShift, 0);
  assert.equal(T.profile().goalWeight, 58);
  assert.equal(S.get('steps:x').n, 10);
  // The empty entries wait to be sent, so the other devices and the account lose them too.
  const sent = S.toSend(300).filter((r) => r.kind === 'weight');
  assert.ok(sent.length === 2 && sent.every((r) => r.deleted && !r.data.kg));
  assert.ok(Number.isFinite(T.plan().target) && T.plan().target >= 1200);
  T.saveWeight(70);
  assert.equal(T.weightNow(), 70);
  assert.equal(T.profile().startWeight, 70);
  T.saveWeight(69, '2099-01-01');
  assert.equal(T.profile().startWeight, 70);
});
test('eating less or walking more goes straight into the prediction', () => {
  const rows = [{ day: 'a', food: 1400, ready: true, exercise: 0 }];
  const base = { tdee: 1800, weight: 70, counted: 250 };
  const more = planOutlook(rows, { ...base, extra: 100 }).kg - planOutlook(rows, base).kg;
  assert.ok(Math.abs(more - 100 / KCAL_PER_KG) < 1e-9);
});

// The phone in a pocket: gravity, a push for each step, and a little noise
function walk({ hz = 60, perSecond = 1.8, seconds = 60, push = 2.5, noise = 0.3 }) {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const find = stepFinder();
  let n = 0;
  for (let i = 0; i < hz * seconds; i++) { const t = i / hz; n += find(t * 1000, noise * random(), 9.81 + push * Math.sin(2 * Math.PI * perSecond * t) + 0.3 * push * Math.sin(4 * Math.PI * perSecond * t) + noise * random(), 1 + noise * random()); }
  return n;
}
test('a walk is counted within 5 in 100, slow or fast, on good and weak sensors', () => {
  for (const perSecond of [1.4, 1.8, 2.3, 2.8]) for (const hz of [50, 60, 100]) for (const push of [1.3, 2.5, 6]) {
    const n = walk({ hz, perSecond, push });
    assert.ok(Math.abs(n / (perSecond * 60) - 1) < 0.05, `${perSecond} a second, ${hz} Hz, push ${push}: ${n}`);
  }
});
test('a phone that lies still or is picked up once counts nothing', () => {
  assert.equal(walk({ push: 0, noise: 0.5 }), 0);
  assert.equal(walk({ push: 5, perSecond: 1.5, seconds: 2 }), 0);
});
