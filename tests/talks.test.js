import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { endTalk, leaveTalk, readTalk, saveTalk } from '../web/js/talks.js';

const many = (n) => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: `m${i}` }));

test('a talk is saved in parts and comes back after the app was closed', () => {
  S.removeAll();
  const all = many(45);
  saveTalk(all);
  assert.deepEqual(S.list('chat').map((r) => r.data.list.length), [20, 20, 5]);
  assert.equal(readTalk(), null); // nothing new
  const [first] = S.list('chat').map((r) => r.updated);
  saveTalk([...all, { role: 'user', text: 'more' }]);
  assert.equal(S.list('chat')[0].updated, first); // only the last part is saved again
  leaveTalk();
  assert.equal(readTalk().length, 46);
  saveTalk(all.slice(0, 40));
  assert.equal(S.list('chat').length, 2);
});
test('a closed talk stays saved but does not open again', () => {
  S.removeAll();
  leaveTalk();
  saveTalk(many(3));
  endTalk();
  assert.equal(readTalk(), null);
  saveTalk(many(2));
  leaveTalk();
  assert.equal(readTalk().length, 2);
  assert.equal(S.list('chat').length, 2);
});
test('after "Delete everything" the talk is empty', () => {
  S.removeAll();
  leaveTalk();
  saveTalk(many(3));
  S.removeAll();
  assert.deepEqual(readTalk(), []);
  assert.equal(S.list('chat').length, 0);
});
test('food, exercise, water and skipping keep their time', () => {
  S.removeAll();
  const near = (at) => Math.abs(Date.now() - at) < 5000;
  const food = S.put('food', { meal: 'lunch', food: 'roti' });
  assert.ok(near(food.data.at));
  assert.equal(S.put('food', { ...food.data, at: 5, qty: 2 }, { id: food.id }).data.at, 5);
  assert.ok(near(S.put('workout', { name: 'Yoga' }).data.at));
  T.skip('lunch');
  assert.ok(near(S.get(`skip:${S.today()}`).lunch));
});
