// "Her periods", Scanty periods, Healthy periods, and how much protein somebody needs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import * as H from '../web/js/health.js';
import { all, infoOf, herLine, herNear, timeOf, treatsFor, TREATS, FEELS } from '../web/js/herperiod.js';
import { CARE, CARE_SOURCES, clash } from '../web/js/care.js';
import { FOOD, KADHAS, recipeFor } from '../web/js/foods.js';
import { pictureOf } from '../web/js/pics.js';
import { addDays } from '../web/js/cycle.js';
import { answer } from '../web/js/coach.js';

const today = S.today();
const him = (extra = {}) => { S.removeAll(); S.put('profile', { name: 'Ravi', sex: 'm', age: 30, height: 175, startWeight: 78, goalWeight: 70, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: [], ...extra }, { id: 'profile' }); S.put('weight', { kg: 78 }, { id: `weight:${today}`, day: today }); };
const add = (name, who, last, id = name) => S.put('her', { name, who, days: [56, 28, 0].flatMap((n) => [0, 1, 2, 3].map((d) => addDays(last, d - n))).filter((d) => d <= today).sort() }, { id: `her:${id}` });

test('he can follow the periods of several people, and every day has its own ideas', () => {
  him(); add('Meera', 'partner', addDays(today, -1)); add('Asha', 'friend', addDays(today, -26)); add('Ma', 'family', addDays(today, -12));
  const times = Object.fromEntries(all().map((her) => [her.name, timeOf(infoOf(her))]));
  assert.deepEqual(times, { Meera: 'Period', Asha: 'Soon', Ma: 'Normal' });
  assert.deepEqual(herNear().map(({ her }) => her.name).sort(), ['Asha', 'Meera']);
  assert.match(herLine(all().find((x) => x.name === 'Meera'), infoOf(all().find((x) => x.name === 'Meera'))), /Day 2/);
  for (const time of Object.keys(TREATS)) for (const who of ['partner', 'friend', 'family']) { const list = treatsFor({ who }, time); assert.ok(list.length >= 3, `${time} ${who}`); for (const [art, text] of list) { assert.ok(pictureOf(art), art); assert.ok(text); } }
  // A friend is not offered a massage or a bath
  assert.ok(!treatsFor({ who: 'friend' }, 'Period').some(([, t]) => /massage|bath|belly/.test(t)));
  for (const [art] of Object.values(FEELS)) assert.ok(pictureOf(art), art);
  assert.equal(timeOf(null), 'Normal');
  assert.match(answer('when is Asha period', true).reply, /^Asha: /);
});
test('a late period of hers is said calmly', () => {
  him(); add('Meera', 'partner', addDays(today, -33));
  const her = all()[0];
  assert.equal(timeOf(infoOf(her)), 'Late');
  assert.match(herLine(her, infoOf(her)), /late/);
});
test('scanty and healthy periods have reasons, remedies with recipes, warnings and sources', () => {
  for (const id of ['scanty', 'goodperiod']) {
    const c = CARE[id];
    assert.equal(c.sex, 'f'); assert.ok(pictureOf(c.icon), id); assert.ok(c.why.length >= 4 && c.remedies.length >= 3 && c.doctor && c.from.length >= 2, id);
    for (const [food] of c.remedies) { assert.ok(FOOD[food], food); const f = FOOD[food]; assert.ok(!f.recipe || (f.steps.length && (f.need?.length || recipeFor(f, {}).ing.length)), food); assert.ok(pictureOf(food), food); }
    for (const s of c.from) assert.ok(CARE_SOURCES[s], s);
  }
  // Somebody who may be pregnant hears of a test before any kadha
  assert.match(JSON.stringify(CARE.scanty.first), /pregnan/i);
  for (const k of KADHAS) assert.ok(clash(k.id, ['pregnant']), k.id);
});
test('protein follows the weight, but not the extra fat, and never takes the place of carbs', () => {
  const m = (kg, extra = {}, kind = 'lose', fast = false, target = 1700) => H.macros({ sex: 'f', age: 30, height: 165, conditions: [], goal: kind, ...extra }, kg, target, kind, fast);
  const healthy = m(60, {}, 'maintain').perKg;
  assert.ok(healthy >= 0.8 && healthy <= 1.1, String(healthy));
  assert.equal(m(78).perKg, 1.3); assert.equal(m(78, {}, 'lose', true).perKg, 1.4);
  assert.equal(m(78, { conditions: ['kidney'] }).perKg, 0.8);
  assert.ok(m(65).protein < m(78).protein && m(78).protein < m(110).protein && m(110).protein < 110 * 1.3 * 0.8);
  for (const kg of [45, 65, 78, 95, 130]) for (const target of [1200, 1500, 2200]) for (const fast of [false, true]) { const x = m(kg, {}, 'lose', fast, target); assert.ok(x.carbs >= 125 && x.fibre >= 25, `${kg} ${target} ${JSON.stringify(x)}`); assert.ok((x.fat * 9) / target <= 0.3 && (x.fat * 9) / target >= 0.19); assert.ok(Math.abs(x.protein * 4 + x.carbs * 4 + x.fat * 9 - target) < 15); }
});
