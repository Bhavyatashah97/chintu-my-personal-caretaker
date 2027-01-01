import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import * as C from '../web/js/caring.js';
import { answer, facts } from '../web/js/coach.js';
import { checked, doAll, isNow, lineOf } from '../web/js/doings.js';
import { answerOf, rules } from '../web/api/_chat.mjs';
import { LIKES } from '../web/js/foods.js';
import { addDays } from '../web/js/cycle.js';

function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', cycle: true, age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, job: 'office', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: [], cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
}
const does = (text, online) => checked(answer(text, online)?.actions).list;
const day = S.today();

test('Chintu understands plain orders and does them', () => {
  begin();
  const type = (text) => does(text)[0]?.type;
  assert.deepEqual(does('I drank 2 glasses of water'), [{ type: 'water', ml: 500 }]);
  assert.deepEqual(does('I walked 6,500 steps today'), [{ type: 'steps', n: 6500 }]);
  assert.deepEqual(does('I slept 6 hours'), [{ type: 'sleep', hours: 6 }]);
  assert.deepEqual(does('open my progress'), [{ type: 'open', page: 'progress' }]);
  assert.deepEqual(does('show my reminders').length + (answer('show my reminders').does ? 1 : 0), 1);
  assert.deepEqual(does('dark mode please'), [{ type: 'look', mode: 'dark' }]);
  assert.deepEqual(does("let's play"), [{ type: 'open', page: 'play' }]);
  assert.equal(type('how to make poha'), 'recipe');
  assert.deepEqual([does('I danced for 30 minutes')[0].sport, does('I danced for 30 minutes')[0].minutes], ['dance', 30]);
  assert.equal(does('change my goal weight to 56 kg')[0].kg, 56);
  assert.match(answer('set my goal to 35 kg').reply, /healthy/);
  assert.equal(type("I don't like karela"), 'dislike');
  assert.equal(type('my period started today'), 'period');
  for (const talk of ['how much water should I drink', 'when does my period start', 'is 5000 steps enough?', 'I did not do my workout', 'my boss shouted at me', 'can I play cricket with knee pain?']) assert.equal(does(talk).length, 0, talk);
});

test('medicine reminders are set, done and taken away', () => {
  begin();
  const [r] = does('remind me to take my thyroid tablet every day at 7 am');
  assert.deepEqual(r, { type: 'reminder', text: 'Take my thyroid tablet', time: '07:00', med: true });
  doAll([r]);
  assert.equal(C.settings().own[0].med, true);
  const took = does('I took my thyroid tablet');
  assert.equal(took[0].type, 'took');
  doAll(took);
  assert.equal(C.doneOn().own.length, 1);
  assert.equal(does('delete my thyroid reminder')[0].type, 'unremind');
  assert.ok(!isNow(does('delete my thyroid reminder')[0]));
  assert.equal(answer('remind me to cancel my gym at 6 pm').does[0][1], 'remind');
  assert.ok(answer('remind me to call Maa').about);
  const [d] = does('I take my BP medicine every day at 9 pm');
  assert.deepEqual([d.time, d.med, d.text], ['21:00', true, 'Take my BP medicine']);
  doAll([d]);
  assert.equal(does('I took my BP medicine')[0].type, 'took');
});

test('what he did can be taken back, and later entries stay', () => {
  begin();
  T.logWater(250);
  const { undo } = doAll(checked([{ type: 'water', ml: 500 }, { type: 'steps', n: 4000 }]).list);
  T.logWater(100);
  assert.equal(T.water(day), 850);
  undo();
  assert.equal(T.water(day), 350);
  assert.equal(S.get(`steps:${C.careDay()}`), null);
});

test('a wish of the language model is checked before it counts', () => {
  begin();
  const next = addDays(day, 1);
  const { list, bad } = checked([{ type: 'plan', food: 'poha', meal: 'breakfast', day: 'tomorrow' }, { type: 'plan', food: 'chicken curry', meal: 'lunch', day: 'tomorrow' }, { type: 'reminder', text: 'x', time: '25:00' }, { type: 'constructor' }, null, { type: 'weight', kg: 9000 }, { type: 'goal', kg: 30 }]);
  assert.equal(list.length, 1);
  assert.equal(bad, 6);
  doAll(list);
  assert.ok(T.mealOn('breakfast', next).rows.some((r) => r.id === list[0].food));
  const away = checked([{ type: 'unfood', food: 'poha', day: 'tomorrow' }]).list;
  doAll(away);
  assert.equal(T.mealOn('breakfast', next).rows.length, 0);
  for (const a of [...list, ...checked([{ type: 'about', height: 162, stepGoal: 8000 }, { type: 'times', wake: '05:20' }, { type: 'messages', topic: 'water', on: false }, { type: 'food', name: 'Dabeli', qty: 2, kcal: 380 }]).list]) assert.ok(lineOf(a)[1], a.type);
  // People from 15 years can use the app, and a height keeps two digits after the point.
  const about = (more) => checked([{ type: 'about', ...more }]).list[0];
  assert.equal(about({ height: 171.18 }).height, 171.18);
  assert.equal(about({ age: 15 }).age, 15);
  assert.equal(about({ age: 14 }), undefined);
  // Every kind the rules speak of gets through to the app.
  for (const [, type] of rules.matchAll(/\{"type":"(\w+)"/g)) assert.equal(answerOf(JSON.stringify({ reply: 'x', actions: [{ type, name: 'a', kcal: 5, ml: 100, kg: 60 }] })).actions.length, 1, type);
});

test('he lifts people up, and what is private stays here', () => {
  begin();
  for (const sad of ['I ate too much today', 'I skipped my workout', 'I want to give up', 'no motivation today', 'I am so bored', 'my boss shouted at me', 'I feel sad']) { const { reply } = answer(sad); assert.ok(reply && !/should have|bad girl|lazy|must|fail/i.test(reply), sad); }
  assert.match(answer('I want to give up and die, no reason to live').reply, /14416/);
  assert.equal(answer('I feel sad today', true), null);
  S.put('pday', { on: true }, { id: `pday:${day}`, day });
  C.addOwn({ text: 'Thyroid tablet', time: '07:00', med: true });
  assert.ok(!/Period:|thyroid|65 kg/i.test(facts(false)));
  assert.match(facts(true), /Thyroid/);
  assert.match(facts(true), /Period: now, day 1/);
  assert.ok(facts(true).length < 7000);
});
