import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import * as C from '../web/js/caring.js';
import { LIKES } from '../web/js/foods.js';
import { answer, facts } from '../web/js/coach.js';
import { checked, doAll } from '../web/js/doings.js';
import { addDays } from '../web/js/cycle.js';
import { daysAsked, recall } from '../web/js/recall.js';

const day = S.today();
const back = (n) => addDays(day, -n);
function begin() {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', cycle: true, age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), pace: 0.5, move: { styles: ['none'], cardio: [] } }, { id: 'profile' });
  S.put('weight', { kg: 78 }, { id: `weight:${day}`, day });
  T.logFood(T.allFoods().roti, 2, 'lunch', back(1));
  T.logFood(T.allFoods().curd, 1, 'dinner', back(9));
  S.put('mood', { id: 'low' }, { id: `mood:${back(1)}`, day: back(1) });
}

test('the day of a question is found', () => {
  assert.deepEqual(daysAsked('what did I eat yesterday?', '2026-12-28'), ['2026-12-27']);
  assert.deepEqual(daysAsked('and on friday', '2026-12-28'), ['2026-12-25']);
  assert.deepEqual(daysAsked('on 3 december', '2026-12-28'), ['2026-12-03']);
  assert.deepEqual(daysAsked('30th jan', '2026-01-05'), ['2025-01-30']);
  assert.deepEqual(daysAsked('the day before yesterday', '2026-12-28'), ['2026-12-26']);
});
test('he finds food, older chats and moods, and moods only when he may', () => {
  begin();
  assert.match(recall('what did I eat yesterday?'), /Lunch: .*x2/);
  assert.match(recall('when did I last eat curd?'), /Curd: 1 day/);
  assert.ok(!/felt/.test(recall('how was yesterday?')) && /felt low/.test(recall('how was yesterday?', { share: true })));
  S.put('chat', { talk: 'a', part: 0, list: [{ role: 'user', text: 'My sister has her wedding in February' }, { role: 'user', text: 'a secret wedding', own: true }] }, { id: 'chat:a:0', day: back(3) });
  assert.match(recall('do you remember the wedding?'), /sister/);
  assert.ok(!/secret/.test(recall('do you remember the wedding?')));
  assert.equal(recall('hello there'), '');
  assert.ok(recall('tell me everything about food, sleep, water, steps, exercise and weight this month', { share: true }).length < 2500);
});
test('he asks for the medicine and the time, and sets one reminder for each time', () => {
  begin();
  const first = answer('set a reminder for my medicine', true);
  assert.equal(first.asks, 'what');
  const once = answer(`${first.about} Crocin at 8 am every day`, true);
  assert.deepEqual([once.actions[0].text, once.actions[0].time, once.actions[0].med], ['Take Crocin', '08:00', true]);
  const next = answer('remind me to take my medicine at 9 pm every day', true);
  assert.equal(answer(`${next.about} vitamin tablet`, true).actions[0].text, 'Take vitamin tablet');
  const twice = answer('remind me to take thyroid tablet at 8 am and 9 pm', true);
  assert.deepEqual(twice.actions.map((a) => [a.text, a.time]), [['Take thyroid tablet', '08:00'], ['Take thyroid tablet', '21:00']]);
  doAll(checked(once.actions).list);
  const later = answer('change my crocin reminder to 9 pm', true);
  doAll(checked(later.actions).list);
  assert.deepEqual(C.settings().own.map((r) => r.time), ['21:00']);
});
test('what happened yesterday goes to yesterday', () => {
  begin();
  const { list } = checked([{ type: 'water', ml: 500, day: 'yesterday' }, { type: 'food', name: 'Poha', kcal: 250, meal: 'snack', day: 'yesterday' }, { type: 'workout', name: 'yoga', minutes: 20, day: 'yesterday' }, { type: 'water', ml: 500, day: 'tomorrow' }, { type: 'period', day: 'tomorrow' }]);
  assert.deepEqual(list.map((a) => a.day), [back(1), back(1), back(1)]);
  doAll(list.filter((a) => a.type !== 'food'));
  assert.equal(T.water(back(1)), 500);
  assert.equal(T.water(day), 0);
  assert.equal(T.workouts(back(1)).length, 1);
});
test('everyday words are not taken for a dish', () => {
  begin();
  assert.deepEqual(answer('I drank water', true).actions, [{ type: 'water', ml: 250 }]);
  assert.deepEqual(answer('pani piya', true).actions, [{ type: 'water', ml: 250 }]);
  assert.ok(!JSON.stringify(answer('maine khana kha liya', true)).includes('makhana'));
  assert.equal(answer('makhana khaya', true).actions[0].food, 'makhana');
  assert.equal(answer('I sleep only 5 hours daily', true), null);
  const { list } = checked(answer('remind me to drink water every 2 hours', true).actions);
  doAll(list);
  assert.equal(C.breakEvery(), 120);
  assert.deepEqual(answer('remind me to stretch every 4 hours', true).actions.map((a) => a.time), ['09:00', '13:00', '17:00', '21:00']);
  assert.ok(!answer('remind me to take vitamin tablet every 8 hours', true).actions);
});
test('a skipped snack still shows what was planned, and nothing is called wrong when it is like that already', () => {
  begin();
  T.saveRows('snack', day, [{ id: 'banana', qty: 1 }]);
  T.skip('snack');
  assert.match(facts(true), /Snack \(marked as skipped\): 1 Banana \(planned, not eaten\)/);
  assert.match(answer('I skipped my snacks today', true).reply, /already/);
  assert.match(answer('Can you check and tell me what is in my snacks today', true).reply, /Banana/);
  assert.equal(checked([{ type: 'skip', what: 'snack' }]).bad, 0);
  doAll(checked([{ type: 'unfood', food: 'Banana', meal: 'snack' }]).list);
  assert.deepEqual([T.plannedOn('snack', day).length, checked([{ type: 'unfood', food: 'Banana', meal: 'snack' }]).bad], [0, 0]);
  doAll(checked([{ type: 'plan', food: 'carrot juice', meal: 'snack' }]).list);
  assert.equal(T.mealOn('snack', day).rows[0].id, 'carrotjuice');
  assert.match(checked([{ type: 'plan', food: 'unicorn soup', meal: 'snack' }]).why, /unicorn/);
});
