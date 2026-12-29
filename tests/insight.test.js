import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, FOODS, INGREDIENTS, LIKES, rawOf } from '../web/js/foods.js';
import { EXERCISES, CARDIO, kcalFor, kcalIn, planItem } from '../web/js/exercises.js';
import { weighs } from '../web/js/ui.js';
import { answer, facts } from '../web/js/coach.js';
import { checked, doAll } from '../web/js/doings.js';
import { afterWeight, findings, oddWeight, wayNow } from '../web/js/insight.js';
import { addDays } from '../web/js/cycle.js';
import { stepsOn, walkNow } from '../web/js/steps.js';

const day = S.today();
const ago = (n) => addDays(day, -n);
function begin(extra = {}, weights = [[28, 80], [14, 79], [0, 78]]) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
  weights.forEach(([n, kg]) => S.put('weight', { kg }, { id: `weight:${ago(n)}`, day: ago(n) }));
}
const eat = (n, id, kcal, protein = 60) => S.put('food', { meal: 'lunch', food: id, name: FOOD[id].name, qty: 1, kcal, protein, carbs: 0, fat: 0, fibre: 0 }, { day: ago(n) });
const says = (text, online) => answer(text, online)?.reply || '';

test('calories are for the cooked serving', () => {
  // Cooked food per 100 g: USDA SR28, IFCT 2017 and recipes worked out from them
  const cooked = { rice: 130, brownrice: 120, roti: 255, idli: 125, chickencurry: 113, palakpaneer: 147, matarpaneer: 152, chickenbiryani: 164, vegbiryani: 149, vegpulao: 135, muttonbiryani: 166, butterchicken: 160, samosa: 300, naan: 287, dalmakhani: 120, uraddal: 100, masoordal: 95, sambar: 70, chai: 51, boiledegg: 150, grilledchicken: 165, gajarhalwa: 231, panipuri: 137 };
  for (const [id, kcal] of Object.entries(cooked)) { const f = FOOD[id]; const mine = (f.kcal / f.grams) * 100; assert.ok(Math.abs(mine - kcal) / kcal < 0.16, `${id} ${Math.round(mine)} and not ${kcal}`); }
  // Dry rice, dal or flour has 300 and more. A bowl or plate of a cooked dish never comes near it.
  for (const f of FOODS) if (rawOf(f).length && ['bowl', 'plate'].includes(f.unit) && f.recipe && f.id !== 'pohachivda') assert.ok((f.kcal / f.grams) * 100 < 215 && !(f.id.includes('chivda')), f.id);
  assert.equal(weighs(FOOD.rice, 2).replace(/\u00a0/g, ' '), 'Raw 110 g, cooked 300 g');
  assert.equal(weighs(FOOD.toordal, 1).replace(/\u00a0/g, ' '), 'Raw 40 g, cooked 220 g');
  assert.equal(weighs(FOOD.roti, 2).replace(/\u00a0/g, ' '), 'Raw 60 g, cooked 80 g');
  assert.equal(weighs(FOOD.bhindi, 1).replace(/\u00a0/g, ' '), 'Raw 150 g, cooked 150 g');
  assert.equal(weighs(FOOD.milk, 1), '250 ml');
  assert.equal(weighs(FOOD.salad, 1).includes('Raw'), false);
  // Raw and cooked must fit each other: dry grain and dal grow, vegetables and meat shrink or stay
  for (const f of FOODS) { const raws = rawOf; const raw = rawOf(f).reduce((sum, [, g]) => sum + g, 0); if (raw) assert.ok(raw / f.grams > 0.05 && raw / f.grams < (raws(f).some(([k]) => /milk/i.test(k)) ? 5.2 : 1.7), `${f.id} ${raw} ${f.grams}`); }
});
test('protein, carbs, fat and fibre make the calories of every food', () => {
  const off = (k, p, c, f, x) => { const [low, high] = [4 * p + 4 * c + 9 * f, 4 * p + 4 * c + 9 * f + 2 * (x || 0)]; return Math.max(low - k, k - high, 0); };
  for (const f of FOODS) if (f.kcal > 20) assert.ok(off(f.kcal, f.protein, f.carbs, f.fat, f.fibre) <= Math.max(8, f.kcal * 0.11), `${f.id} ${f.kcal}`);
  for (const [id, [, k, ...rest]] of Object.entries(INGREDIENTS)) if (!['cocoa', 'gond', 'kokum'].includes(id)) assert.ok(off(k, ...rest) <= Math.max(8, k * 0.1), id);
});
test('every exercise counts with the weight', () => {
  for (const e of EXERCISES) { const item = planItem(e.id); assert.ok(Math.abs(kcalFor({ ...item, sets: 40 }, 100) / kcalFor({ ...item, sets: 40 }, 50) - 2) < 0.05, e.id); assert.ok(e.met >= 1.8 && e.met <= 12.3, e.id); }
  for (const c of CARDIO) assert.ok(kcalIn(c.id, 60, 90) > kcalIn(c.id, 60, 60), c.id);
  assert.equal(kcalIn('walk', 60, 70, 'mid'), 196);
});
test('he knows where the weight stands', () => {
  begin();
  assert.equal(wayNow().state, 'good');
  assert.match(says('am I on track?', true), /80 kg.*78 kg.*0\.5 kg a week/);
  begin({}, [[21, 80], [10, 80], [0, 80]]);
  assert.equal(wayNow().state, 'flat');
  begin({}, [[14, 80], [7, 77], [0, 75]]);
  assert.equal(wayNow().state, 'fast');
  begin({ goal: 'gain', startWeight: 50, goalWeight: 56 }, [[21, 50], [0, 49]]);
  assert.equal(wayNow().state, 'away');
  begin({}, [[0, 65]]);
  assert.match(says('how is my weight?'), /reached/);
  begin({ startWeight: null }, []);
  assert.match(says('how is my weight?'), /not here yet/);
});
test('he finds what slows the person down', () => {
  begin({}, [[21, 80], [10, 80], [0, 80]]);
  const { target } = T.plan();
  for (let n = 1; n <= 13; n++) { eat(n, 'rajmacurry', target + 200); if (n % 2) eat(n, 'pizza', 250); }
  const ids = findings().map((f) => f.id);
  assert.equal(ids[0], 'over');
  assert.ok(ids.includes('treats') && ids.includes('protein') === (60 < T.plan().macros.protein * 0.75));
  for (const q of ['what am I doing wrong', 'why am I not losing weight?', 'what slows me down?', 'mera weight kam kyu nahi ho raha', 'what mistakes am I making']) assert.match(says(q, true), /More food than your plan/, q);
  assert.match(facts(false), /More food than your plan/);
  assert.ok(!/80 kg/.test(facts(false)) && /80 kg/.test(facts(true)));
  // Someone new is not judged
  begin({}, [[0, 80]]);
  assert.deepEqual(findings(), []);
  assert.match(says('what am I doing wrong'), /one week/);
});
test('people who should not count get no calorie talk', () => {
  for (const c of ['eating', 'pregnant']) {
    begin({ conditions: [c] }, [[21, 60], [0, 57]]);
    for (let n = 1; n <= 13; n++) eat(n, 'pizza', 2600);
    assert.ok(findings().every((f) => ['protein', 'sleep', 'water'].includes(f.id)), c);
    assert.ok(!/lose|\d+ calories/.test(`${says('how is my weight?')} ${says('can I eat pizza?')} ${afterWeight(57, 60)}`));
  }
});
test('a new weight is understood', () => {
  begin();
  assert.equal(oddWeight(26), 78);
  assert.equal(oddWeight(77.4), null);
  assert.match(says('my weight is 26'), /Last time it was 78 kg/);
  const { said } = doAll(checked([{ type: 'weight', kg: 77.4 }]).list);
  assert.match(said[0].text, /right way.*12\.4 kg to go/);
});
test('ideas fit the goal and the day', () => {
  begin();
  assert.match(says('can I eat 1 pizza?'), /fits.*cal/i);
  eat(0, 'rice', T.plan().target);
  assert.match(says('can I eat 2 samosa?'), /already full/);
  begin({ goal: 'muscle', goalWeight: 85 });
  assert.match(says('which exercise should I do for my goal'), /muscle/);
  begin();
  const { actions } = answer('what should I eat for dinner?');
  assert.ok(actions.length > 1 && checked(actions).bad === 0);
  assert.match(says('how many calories do I burn in 30 min walking'), /at your 78 kg/);
  assert.match(says('how can I lose weight'), /tips/);
});
test('distance and time give steps and calories for this person', () => {
  begin();
  const w = walkNow({ km: 3, mins: 36 });
  assert.ok(Math.abs(w.steps - 4390) < 20);
  assert.equal(w.kcal, Math.round((2.8 * 78 * 36) / 60));
  assert.equal(walkNow({ mins: 60 }).km, 5);
  assert.ok(walkNow({ km: 3, mins: 30 }).kcal > 0 && walkNow({ km: 5, mins: 30 }).run && walkNow({ km: 5, mins: 30 }).steps < walkNow({ km: 5, mins: 60 }).steps);
  assert.equal(walkNow({ km: 30, mins: 20 }), null);
  const list = checked(answer('I walked 3 km in 36 minutes').actions).list;
  doAll(list);
  assert.equal(stepsOn(), w.steps);
  assert.equal(T.exerciseBurn(day), w.kcal);
  assert.match(says('I walked 30 km in 20 min'), /check the distance/);
  assert.equal(checked(answer('maine 1 hour me 4 km walk kiya').actions).list[0].minutes, 60);
});
