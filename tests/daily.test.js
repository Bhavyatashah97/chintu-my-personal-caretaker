import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, FOODS, LIKES, cookable, mixRoti, rawOf } from '../web/js/foods.js';
import { HOME, homeAmount } from '../web/js/homerecipes.js';
import { answer } from '../web/js/coach.js';
import { doAll } from '../web/js/doings.js';
import { dayDone, dayParts, moveState, setPart, setRest } from '../web/js/dayparts.js';
import { fullMenu, isBread, tabsOf } from '../web/js/mealplan.js';
import { ACTS } from '../web/js/careacts.js';

const day = S.today();
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
  S.put('weight', { kg: 78 }, { id: `weight:${day}`, day });
}
const caps = () => ['breakfast', 'lunch', 'snack', 'dinner'].map((s) => T.capOf(s, day));
const sum = (list) => list.reduce((a, b) => a + b, 0);

test('the calories of a skipped meal go to the later meals and nothing is lost', () => {
  begin();
  const before = caps();
  T.skip('lunch');
  assert.deepEqual(T.takers('lunch', day).filter((s) => s !== 'bed'), ['snack', 'dinner']);
  const free = T.freeOf('lunch', day);
  assert.equal(free, Math.round(before[1]));
  T.moveFree('lunch', day, ['snack', 'dinner']);
  const now = caps();
  assert.ok(Math.abs(now[1]) <= 1 && now[2] > before[2] && now[3] > before[3]);
  assert.ok(Math.abs(sum(now) - sum(before)) <= 2, `${sum(now)} ${sum(before)}`);
  assert.deepEqual(T.skippedOn(day), ['lunch'], 'the moved calories are no skipped meal');
  T.skip('lunch', day, false);
  assert.deepEqual(caps(), before, 'undo gives everything back');
});
test('all calories can go to one meal, and the last meal has nobody to give them to', () => {
  begin();
  T.skip('breakfast');
  const [free, was] = [T.freeOf('breakfast', day), T.capOf('snack', day)];
  T.moveFree('breakfast', day, ['snack']);
  assert.ok(Math.abs(T.capOf('snack', day) - was - free) <= 1);
  assert.deepEqual(T.gotFrom('snack', day), [['breakfast', free]]);
  T.skip('snack');
  assert.equal(T.freeOf('snack', day) >= free, true);
});
test('a skipped meal gives dinner only what it has place for, the rest stays free', () => {
  begin();
  T.skip('breakfast');
  const [free, was] = [T.freeOf('breakfast', day), T.capOf('dinner', day)];
  T.moveFree('breakfast', day, ['dinner']);
  assert.ok(Math.abs(T.capOf('dinner', day) - Math.min(400, was + free)) <= 1);
  assert.ok(Math.abs(T.freeOf('breakfast', day) - Math.max(0, was + free - 400)) <= 1);
});
test('Chintu asks where the calories go, and divides them', () => {
  begin();
  const { said, undo } = doAll(answer('I skipped lunch').actions);
  assert.match(said[0].text, /free now/);
  const was = T.capOf('dinner', day);
  const [, act, ...rest] = said[0].does[0];
  assert.match(ACTS[act](...rest).text, /Dinner \+/);
  assert.ok(T.capOf('dinner', day) > was);
  undo();
});
test('every part of a workout is done or skipped by itself', () => {
  begin();
  T.saveOn(day, [{ id: 'walk', mins: 30, pace: 'mid', part: 'cardio', block: 0 }, { id: 'crunch', sets: 3, amount: 12, part: 'abs', block: 1 }]);
  const parts = dayParts(day);
  assert.ok(parts.length >= 2);
  const cardio = parts.find((p) => p.kind === 'cardio');
  setPart(day, cardio.key, 'done');
  assert.equal(dayDone(day), false);
  assert.equal(moveState(day).didMins, cardio.mins);
  assert.equal(Math.round(T.exerciseBurn(day)), Math.round(cardio.kcal));
  setRest(day, 'skipped');
  assert.equal(dayDone(day), true);
  assert.equal(moveState(day).didMins, cardio.mins, 'skipped parts do not count');
});
test('Chintu understands parts of the workout', () => {
  for (const [text, did, left] of [['I did cardio but skipped abs', ['Cardio'], ['Abs']], ['cardio done, abs skipped', ['Cardio'], ['Abs']], ['skipped abs today', [], ['Abs']], ['cardio kiya abs nahi kiya', ['Cardio'], ['Abs']], ['I finished my cardio', ['Cardio'], []]]) {
    begin();
    T.saveOn(day, [{ id: 'walk', mins: 30, pace: 'mid', part: 'cardio', block: 0 }, { id: 'crunch', sets: 3, amount: 12, part: 'abs', block: 1 }]);
    if (!did) continue;
    const out = answer(text);
    assert.ok(out?.actions?.length, text);
    doAll(out.actions);
    const names = (state) => dayParts(day).filter((p) => p.state === state).map((p) => p.name);
    assert.deepEqual([names('done'), names('skipped')], [did, left], text);
  }
});
test('mixed rotis count with their flours', () => {
  for (const [id, flour] of [['besanwheatroti', 30], ['wheatmakkiroti', 30], ['wheatbesanmakkiroti', 30], ['wheatbajraroti', 30], ['wheatjowarroti', 30], ['wheatragiroti', 30]]) {
    assert.equal(sum(rawOf(FOOD[id]).map(([, g]) => g)), flour, id);
    assert.ok(FOOD[id].kcal > 90 && FOOD[id].kcal < 110 && FOOD[id].flags.includes('gluten') && isBread(id), id);
  }
  begin();
  S.put('myfood', { name: 'Maa ki roti', mix: { atta: 20, besan: 10 }, type: 'v' }, { id: 'myroti:1' });
  const mine = T.allFoods()['myroti:1'];
  assert.equal(mine.kcal, FOOD.besanwheatroti.kcal);
  assert.equal(mine.name, 'Maa ki roti');
  assert.ok(isBread(mine.id));
  assert.equal(mixRoti({ jowar: 30 }).flags.length, 0);
  const tabs = Object.fromEntries(tabsOf(fullMenu(T.profile(), T.allFoods()), 'lunch'));
  assert.ok(tabs['Roti and rice'].some((f) => f.id === 'myroti:1') && tabs['Roti and rice'].some((f) => f.id === 'besanwheatroti'));
});
test('everything cooked at home has a recipe, fruits and packets have none', () => {
  for (const id of ['roti', 'rice', 'idli', 'dosa', 'chickenbiryani', 'besanchilla', 'coconutladdu', 'rajgiraladdu', 'dryfruitladdu', 'chai']) if (FOOD[id]) assert.ok(cookable(FOOD[id]), id);
  for (const id of ['banana', 'apple', 'chips', 'cola', 'almonds']) assert.ok(!cookable(FOOD[id]), id);
  for (const [id, r] of Object.entries(HOME)) { assert.ok(FOOD[id], id); assert.ok(r.need.length && r.steps.length > 0 && r.mins > 0 && r.start > 0, id); r.need.forEach((n) => assert.ok(!/NaN|undefined/.test(homeAmount(n, 3)), id)); }
  for (const f of FOODS) if (f.type === 'v' && HOME[f.id]) assert.ok(!HOME[f.id].need.some(([n]) => /\b(egg|eggs|chicken|fish|mutton|prawn)/i.test(n)), f.id);
});
