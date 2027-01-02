// New in version 2: talking, the shopping list, the weekly report, my strength, sets by level.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, FOODS, LIKES } from '../web/js/foods.js';
import { heardRight } from '../web/js/listen.js';
import { readFoods } from '../web/js/coach.js';
import { needOf, shopFor, SHOPS, thingNames } from '../web/js/shoplist.js';
import { listText, toCook } from '../web/js/shopping.js';
import { praise, weekReport } from '../web/js/report.js';
import { setsByDay, strengthOf } from '../web/js/strength.js';
import { PARTS, SETS_BY_LEVEL, fillPart, minutesFor, restFor, suggestFor } from '../web/js/exercises.js';
import { saveShopCare, settings } from '../web/js/caring.js';
import { comesOn, decide, moments, ownWords } from '../web/js/moments.mjs';
import { addDays } from '../web/js/cycle.js';

const today = S.today();
const veg = { diet: 'veg', allergies: [], conditions: [], dislikes: [] };
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 80, goalWeight: 65, activity: 'light', goal: 'lose', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
}

test('what a phone hears becomes a sentence the app can read', () => {
  assert.equal(heardRight('I 8 to rotis and doll'), 'I ate 2 rotis and dal');
  assert.equal(heardRight('i eat two rotis and daal'), 'i ate two rotis and dal');
  for (const same of ['I eat healthy food', 'I hate my body', 'what should I eat now', 'remind me to drink water at 5 pm', 'yes']) assert.equal(heardRight(same), same);
});
test('the amounts in a spoken sentence are right', () => {
  begin();
  const read = (text) => readFoods(text, T.visibleFoods('veg')).found.map((x) => `${x.food.id} ${x.qty}`).join(', ');
  assert.equal(read('2 rotis and dal'), 'roti 2, toordal 1');
  assert.equal(read('3 chapatis and curd'), 'roti 3, curd 1');
  assert.equal(read('half a bowl of rice'), 'rice 0.5');
  assert.equal(read('two and a half rotis'), 'roti 2.5');
  assert.equal(read('dal chawal'), 'toordal 1, rice 1');
  assert.equal(read('10 almonds'), 'almonds 1'); // one handful is 10 almonds, so this is not ten handfuls
  assert.equal(read('20 almonds'), 'almonds 2');
});

test('every food can be bought: a known thing, a sensible amount, no water', () => {
  for (const f of FOODS) {
    const n = needOf(f, 1, veg);
    assert.ok(n.list.length || n.spices.length || n.whole, f.id);
    assert.ok(n.list.every(([name, g]) => name && g > 0), f.id);
    assert.ok(![...n.list.map(([x]) => x), ...n.spices].some((x) => /\bwater$/i.test(x)), f.id);
  }
});
test('the shopping list adds up the same things for all days and people', () => {
  const day = (d, ...items) => ({ day: d, items: items.map(([id, qty]) => ({ food: FOOD[id], qty })) });
  const list = (people) => shopFor([day('2027-01-04', ['roti', 2], ['toordal', 1], ['milk', 1], ['boiledegg', 2]), day('2027-01-05', ['roti', 3], ['milk', 1], ['banana', 2])], { ...veg, diet: 'egg' }, people).flatMap((s) => s.items.map((t) => ({ ...t, at: s.shop })));
  const one = Object.fromEntries(list(1).map((t) => [t.key, t]));
  const atta = needOf(FOOD.roti, 5, veg).list.find(([k]) => k === 'atta')[1];
  assert.ok(Math.abs(one.atta.grams - atta) < 0.01 && one.atta.at === 'grocery', one.atta.grams);
  assert.equal(one.milk.amount, '500 ml');
  assert.deepEqual(one.milk.fresh, [['2027-01-04', '250 ml'], ['2027-01-05', '250 ml']]);
  assert.equal(one.egg.amount, '2');
  assert.match(one.banana.amount, /about 2$/);
  assert.equal(one.banana.at, 'veg');
  const two = Object.fromEntries(list(2).map((t) => [t.key, t]));
  for (const key of ['atta', 'milk', 'egg', 'banana']) assert.ok(Math.abs(two[key].grams - 2 * one[key].grams) < 0.01, key);
  assert.equal(new Set(list(1).map((t) => t.name.toLowerCase())).size, list(1).length, 'nothing stands there twice');
  assert.ok(list(1).every((t) => SHOPS[t.at]));
  assert.ok(!list(1).some((t) => /haldi|jeera|masala|oil|ghee|salt/i.test(t.name)), 'no spices and nothing every kitchen has');
});
test('food that was eaten or skipped is not bought again', () => {
  begin();
  T.saveRows('lunch', today, [{ id: 'roti', qty: 2 }, { id: 'toordal', qty: 1 }]);
  T.saveRows('dinner', today, [{ id: 'khichdi', qty: 1 }]);
  const ids = () => toCook([today])[0].items.map((i) => i.food.id).sort();
  assert.deepEqual(ids(), ['khichdi', 'roti', 'toordal']);
  T.tick('lunch', today, 0);
  T.skip('dinner');
  assert.deepEqual(ids(), ['toordal']);
});

test('the weekly report counts the days that are written down', () => {
  begin();
  const monday = addDays(T.weekDays(today)[0], -7);
  S.put('weight', { kg: 79 }, { id: 'w1', day: addDays(monday, -3) });
  S.put('weight', { kg: 78.4 }, { id: 'w2', day: addDays(monday, 2) });
  S.put('sleep', { n: 6 }, { id: `sleep:${monday}`, day: monday });
  S.put('sleep', { n: 8 }, { id: `sleep:${addDays(monday, 1)}`, day: addDays(monday, 1) });
  S.put('workout', { mins: 40, kcal: 150, items: [] }, { day: monday });
  const r = weekReport(monday);
  assert.equal(r.weight.now, 78.4);
  assert.equal(r.weight.change, -0.6);
  assert.deepEqual([r.sleep.average, r.sleep.known, r.sleep.ok], [7, 2, 1]);
  assert.deepEqual([r.move.sum, r.move.known, r.move.kcal], [40, 1, 150]);
  assert.equal(r.food.known, 0);
  assert.match(praise(r), /1 (day with exercise|night of good sleep)/);
});

test('my strength shows the first time and the best, and leaves yoga out', () => {
  const rec = (day, ...items) => ({ day, data: { items: items.map(([id, sets, amount]) => ({ id, sets, amount })) } });
  const list = strengthOf([rec('2027-01-01', ['pushup', 2, 10], ['ychild', 1, 60]), rec('2027-01-04', ['pushup', 3, 10], ['squat', 3, 12]), rec('2027-01-06', ['pushup', 4, 10], ['squat', 2, 12])]);
  assert.deepEqual(list.map((x) => [x.id, x.first.sets, x.best.sets, x.grow]), [['pushup', 2, 4, 100], ['squat', 3, 3, 0]]);
  assert.deepEqual(setsByDay(list).map((d) => d.sets), [2, 3, 3]);
});

test('the sets follow the level, and the part still takes its time', () => {
  for (const level of [1, 2, 3]) for (const goal of ['lose', 'maintain', 'muscle']) for (const part of Object.keys(PARTS)) for (const gear of [['none'], ['dumbbell'], ['none', 'band']]) {
    const items = fillPart(suggestFor(part, gear, 30, { level, skip: [], rests: restFor(goal) }), 30, restFor(goal), level);
    const [least, most] = SETS_BY_LEVEL[level];
    assert.ok(items.every((i) => i.sets <= most && i.sets >= least - 1), `${level} ${goal} ${part} ${items.map((i) => i.sets)}`);
    const time = items.reduce((n, i) => n + minutesFor(i), 0);
    assert.ok(time > 26 && time < 32, `${level} ${goal} ${part} ${time}`);
  }
});

test('the shopping list says for which dish and day each thing is', () => {
  const f = (id) => ({ food: FOOD[id], qty: 1 });
  const all = shopFor([{ day: '2027-01-04', items: [f('tofusalad'), f('toordal')] }, { day: '2027-01-05', items: [f('tofusalad')] }], veg).flatMap((s) => s.items);
  const of = (key) => all.find((t) => t.key === key).dishes;
  assert.deepEqual(of('capsicum'), { [FOOD.tofusalad.name]: ['2027-01-04', '2027-01-05'] });
  assert.deepEqual(of('toor'), { [FOOD.toordal.name]: ['2027-01-04'] });
  assert.ok(all.every((t) => Object.keys(t.dishes).length));
});

test('an own shopping list: names to tap fit the person, amounts are shared', () => {
  assert.ok(!thingNames('', veg).some((n) => /egg|chicken/i.test(n)) && thingNames('chick', veg).length === 0 && !thingNames('egg', veg).includes('Egg'));
  assert.ok(thingNames('chick', { ...veg, diet: 'nonveg' }).includes('Chicken'));
  assert.ok(!thingNames('', { ...veg, diet: 'vegan' }).some((n) => /^(Curd|Paneer|Toned milk)$/.test(n)));
  assert.ok(thingNames('car', veg).includes('Carrot') && thingNames('shim', veg).includes('Capsicum'));
  assert.equal(listText([], [{ name: 'Carrot', much: '1 kg' }, { name: 'Soap' }], 'today'), 'Shopping list, today\n\n- Carrot: 1 kg\n- Soap');
});

test('no dish puts a spice on the shopping list, besan, rava, soya and paneer stay', () => {
  const names = new Set(FOODS.flatMap((food) => shopFor([{ day: today, items: [{ food, qty: 1 }] }], { ...veg, diet: 'nonveg' })).flatMap((s) => s.items.map((t) => t.name)));
  assert.deepEqual([...names].filter((n) => /haldi|jeera|masala|hing|ajwain|\brai\b|elaichi$|chutney|^oil|ghee|^sugar$|salt|pepper|\bsauce\b|yeast|ginger|curry leaves/i.test(n)), []);
  for (const n of ['Besan', 'Suji (rava)', 'Soya chunks', 'Paneer', 'Carrot', 'Capsicum', 'Toor dal']) assert.ok(names.has(n), n);
});
test('reminders to plan ahead and to go shopping come on the right days, shopping 10 minutes before', () => {
  begin();
  saveShopCare({ plan: { time: '19:00', from: '2027-01-04', each: 3 }, shop: { time: '18:00', from: '2027-01-09', each: 7 } });
  const own = settings().own;
  const [plan, shop] = own;
  assert.deepEqual(['2027-01-03', '2027-01-04', '2027-01-05', '2027-01-07', '2027-01-10'].map((d) => comesOn(plan, d)), [false, true, false, true, true]);
  assert.deepEqual(['2027-01-09', '2027-01-10', '2027-01-16'].map((d) => comesOn(shop, d)), [true, false, true]);
  const bell = { zone: 'Asia/Kolkata', times: {}, allow: { important: true, care: false }, off: [], own, name: 'Asha' };
  const ring = moments(bell, '2027-01-09').find((m) => m.id === `own:${shop.id}`);
  assert.equal(new Date(ring.ms).toISOString(), '2027-01-09T12:20:00.000Z'); // 5:50 pm in India
  assert.match(decide(bell, ring, ring.ms).text, /shopping at 6:00 pm/);
  assert.match(ownWords(plan), /next 3 days/);
  saveShopCare({ plan: null, shop: { time: '18:00', from: '2099-01-09', each: 0 } });
  assert.deepEqual(settings().own.map((r) => [r.about, r.day]), [['shop', '2099-01-09']]);
});
