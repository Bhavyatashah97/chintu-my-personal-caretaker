// Every situation a person can be in with the calories of a meal, one after the other: what the app shows and what it offers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, LIKES, calories } from '../web/js/foods.js';
import { applyWay, eatPlan, overWays, waysFor } from '../web/js/limit.js';
import { answered, canUse, ideasFor, nextAsk } from '../web/js/leftover.js';
import { canMove } from '../web/js/skipmeal.js';
import { addDays } from '../web/js/cycle.js';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; }, removeItem: (k) => { delete kept[k]; } };
const today = S.today();
const DAYS = [today, addDays(today, 1), addDays(today, 9)];
const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'];
const ALL = [...MEALS, 'bed'];
const PEOPLE = [{}, { sex: 'm', height: 180, startWeight: 92, goalWeight: 78 }, { goal: 'gain', startWeight: 48, goalWeight: 56 }, { goal: 'maintain', activity: 'active' }];
function begin(extra = {}) {
  for (const k of Object.keys(kept)) delete kept[k];
  S.removeAll();
  const p = { name: 'Asha', sex: 'f', age: 30, height: 165, startWeight: 78, goalWeight: 65, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id || l), move: { level: 1, cardio: ['walk'], styles: [], skip: [] }, ...extra };
  S.put('profile', p, { id: 'profile' });
  S.put('weight', { kg: p.startWeight }, { id: `weight:${today}`, day: today });
}
// Food with exactly these calories
const own = (kcal) => { const id = `own${kcal}`; S.put('myfood', { name: `Food ${kcal}`, kcal, protein: 1, type: 'v' }, { id }); return id; };
const dish = (kcal) => { const id = own(kcal); return { food: T.allFoods()[id], qty: 1 }; };
const put = (slot, day, kcal) => T.saveRows(slot, day, [{ id: own(kcal), qty: 1 }]);
const total = (day) => ALL.reduce((n, s) => n + T.capOf(s, day), 0) + T.drinkKcal(day);
const whole = (day) => { assert.ok(Math.abs(total(day) - T.plan().target) < 0.01, `day ${total(day)} of ${T.plan().target}`); assert.ok(T.isCheat('dinner', day) || T.capOf('dinner', day) <= 400.01); };
// Food that is eaten. What does not fit needs a way, `n` picks it. Without a way nothing is written down.
const eatIt = (list, slot, day, n = 0) => { const p = eatPlan(list, slot, day); if (!p.wish) { p.add(); return 'fits'; } const way = waysFor(p.wish)[n]; if (!way) return null; p.use(way); return way; };
const fine = (day) => { for (const s of ALL) assert.ok(T.mealOn(s, day).kcal <= T.capOf(s, day) + 1, `${s} ${T.mealOn(s, day).kcal} of ${T.capOf(s, day)}`); };
const each = (name, run) => test(name, () => { for (const p of PEOPLE) for (const day of DAYS) { begin(p); run(day, Object.fromEntries(ALL.map((s) => [s, T.capOf(s, day)]))); whole(day); } });

each('1 dinner has less, the other meals are empty: the rest of dinner is shown and can be filled', (day, c) => {
  put('dinner', day, c.dinner - 70);
  assert.equal(T.dinnerLeft(day), 70);
  assert.ok(ideasFor('dinner', day, 70, []).every(({ food, qty }) => calories(food, qty) <= 70));
});
each('2 dinner has less and the whole day is chosen: the same number, for dinner or another meal', (day, c) => {
  for (const s of ALL.slice(0, 3)) put(s, day, c[s]);
  put('dinner', day, c.dinner - 70);
  assert.deepEqual([T.leftOver(day), T.dinnerLeft(day), T.takesLeft('dinner', day), T.takesLeft('lunch', day), canUse(day)], [70, 70, 70, 70, true]);
});
each('3 dinner is eaten with less: it can still be filled', (day, c) => {
  put('dinner', day, c.dinner - 70); T.tickAll('dinner', day);
  assert.equal(T.dinnerLeft(day), 70);
});
each('4 less than 50 left: nothing to use', (day, c) => { for (const s of MEALS) put(s, day, c[s] - (s === 'dinner' ? 40 : 0)); assert.equal(canUse(day), false); assert.ok(T.dinnerLeft(day) < 50); });
for (const [n, slot] of ['breakfast', 'lunch', 'snack'].entries()) {
  each(`${5 + n} ${slot} has less, dinner is empty: dinner gets it, up to 400`, (day, c) => {
    put(slot, day, c[slot] - 80);
    assert.equal(T.dinnerSpare(day), 80);
    assert.equal(T.dinnerExtra(day), Math.min(80, 400 - c.dinner));
    T.lend(day, 'dinner', T.dinnerLoans(day)); whole(day);
    assert.equal(T.capOf('dinner', day), Math.min(400, c.dinner + 80));
  });
  each(`${8 + n} ${slot} has less, dinner is chosen already: dinner has room, up to 400`, (day, c) => {
    put('dinner', day, c.dinner); put(slot, day, c[slot] - 80);
    assert.equal(T.dinnerLeft(day), Math.min(80, 400 - c.dinner));
  });
  each(`${11 + n} ${slot} eaten with more: nothing is saved before a way is picked, and every way keeps the meal and the day right`, (day, c) => {
    const start = () => { for (const s of ALL) T.saveRows(s, day, []); T.eaten(day).forEach((r) => S.remove(r.id)); for (const s of ALL) T.giveBack(s, day); };
    const list = [dish(c[slot] + 60)];
    const first = eatPlan(list, slot, day);
    assert.ok(first.wish, 'it does not fit');
    assert.equal(T.mealOn(slot, day).kcal, 0);
    const ways = waysFor(first.wish);
    assert.ok(ways.length > 0);
    assert.equal(ways[0].kind, 'meal', 'the next meal comes first');
    for (let k = 0; k < ways.length; k++) { start(); eatIt(list, slot, day, k); assert.ok(T.mealOn(slot, day).kcal > 0); fine(day); whole(day); }
  });
  each(`${14 + n} ${slot} skipped: divide, one meal, or leave out. Undo brings it back`, (day, c) => {
    T.skip(slot, day);
    assert.equal(T.freeOf(slot, day), c[slot]);
    const to = T.takers(slot, day);
    const parts = T.divide(c[slot], to, day);
    if (canMove(slot, day)) { T.moveFree(slot, day, to); whole(day); for (const s of to) assert.ok(Math.abs(T.capOf(s, day) - c[s] - parts[s]) < 0.01, s); }
    T.skip(slot, day, false);
    for (const s of ALL) assert.equal(T.capOf(s, day), c[s], s);
  });
}
each('17 dinner skipped: no later meal, the calories can go to a meal that is not eaten yet', (day, c) => {
  for (const s of ['breakfast', 'lunch', 'snack']) put(s, day, c[s]);
  T.skip('dinner', day);
  assert.equal(canMove('dinner', day), false);
  assert.equal(T.leftOver(day), c.dinner);
  assert.ok(canUse(day) && !T.leftPlaces(day).includes('dinner'));
  T.tickAll('breakfast', day); T.tickAll('lunch', day); T.tickAll('snack', day);
  assert.equal(canUse(day), false);
});
each('18 all four skipped: the day still has the same total', (day) => { for (const s of MEALS) { T.skip(s, day); if (canMove(s, day)) T.moveFree(s, day, T.takers(s, day)); whole(day); } });
each('19 dinner eaten with more than 400: it never gets there', (day) => {
  const p = eatPlan([dish(520)], 'dinner', day);
  assert.ok(p.wish);
  for (const way of waysFor(p.wish)) assert.ok(way.portion, 'only a smaller amount helps');
  assert.equal(T.mealOn('dinner', day).kcal, 0);
});
each('20 two apples where one fits: the second one comes from the next meal', (day, c) => {
  put('snack', day, c.snack - 95);
  const way = eatIt([{ food: FOOD.apple, qty: 2 }], 'snack', day);
  assert.equal(way.kind, 'meal');
  assert.ok(way.give.slot === 'dinner' && !way.give.over, 'dinner is next');
  assert.ok(T.mealOn('snack', day).rows.some((r) => r.rec && r.id === 'apple' && r.qty === 2));
  assert.ok(T.capOf('dinner', day) < c.dinner);
  assert.ok(Math.abs(T.capOf('dinner', day) + T.capOf('snack', day) - c.dinner - c.snack) < 0.01);
  fine(day);
});
each('21 a dish does not fit: every way makes room, and dinner stays at 400', (day, c) => {
  for (const slot of MEALS) {
    put(slot, day, T.capOf(slot, day) - 50);
    const food = FOOD.toordal;
    const ways = waysFor({ food, qty: 1, left: T.capOf(slot, day) - T.mealOn(slot, day).kcal, items: T.mealOn(slot, day).left.map(({ id, qty }) => ({ id, qty })), slot, day });
    assert.ok(ways.length > 0, slot);
    if (slot === 'dinner' && T.capOf('dinner', day) === 400) assert.ok(ways.every((w) => !w.give && !w.gives), 'dinner takes nothing above 400');
    const way = ways[0]; applyWay(way, slot, day);
    T.saveRows(slot, day, [...T.mealOn(slot, day).rows, { id: 'toordal', qty: way.portion || 1 }]);
    assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1, `${slot} ${way.kind}`);
    T.giveBack(slot, day); whole(day);
  }
});
each('22 food is taken away again: borrowed calories go back', (day, c) => {
  put('breakfast', day, c.breakfast - 100);
  T.lend(day, 'dinner', T.dinnerLoans(day)); put('dinner', day, T.capOf('dinner', day));
  T.removeRow('dinner', day, 0);
  for (const s of ALL) assert.equal(T.capOf(s, day), c[s], s);
});
each('23 the plan of the day is deleted: every meal has its own calories again', (day, c) => {
  T.fillDates([day]); T.skip('snack', day); T.moveFree('snack', day, T.takers('snack', day)); T.skip('snack', day, false);
  T.clearDay(day);
  for (const s of ALL) { assert.equal(T.mealOn(s, day).rows.length, 0); assert.equal(T.capOf(s, day), c[s], s); }
});
each('24 the weight changes: the plan is never changed, too much is shown and can be put right', (day, c) => {
  for (const s of MEALS) put(s, day, c[s]);
  const before = MEALS.map((s) => T.mealOn(s, day).kcal);
  T.saveWeight(T.weightNow() - 9);
  assert.deepEqual(MEALS.map((s) => T.mealOn(s, day).kcal), before);
  for (const s of MEALS) assert.equal(T.overOf(s, day) > 0, before[MEALS.indexOf(s)] - T.capOf(s, day) >= 15);
});
each('25 coconut water has calories: lunch has that much less, the day stays the same', (day, c) => {
  T.addDrink('coconutwater', [day]);
  assert.equal(T.capOf('lunch', day), c.lunch - T.drinkKcal(day));
  assert.ok(T.drinkKcal(day) > 40);
  T.saveRows('morning', day, []);
  assert.equal(T.capOf('lunch', day), c.lunch);
  T.addDrink('lemonwater', [day]); assert.equal(T.capOf('lunch', day), c.lunch);
});
each('26 something bigger before bed: shown as over, dinner has less room', (day, c) => {
  put('dinner', day, c.dinner - 100); put('bed', day, c.bed + 60);
  assert.equal(T.overOf('bed', day), 60);
  assert.equal(T.dinnerLeft(day), 40);
});
each('27 cheat meal at dinner: more than 400 is fine, and nothing is offered', (day) => {
  T.saveProfile({ cheat: { day: T.weekday(day), slot: 'dinner' } }); put('dinner', day, 200);
  assert.equal(T.maxOf('dinner', day), Infinity); assert.equal(T.dinnerLeft(day), 0);
});
test('28 people who should not count are never asked', () => { for (const x of ['pregnant', 'breastfeeding', 'eating']) for (const day of DAYS) { begin({ conditions: [x] }); for (const s of MEALS) put(s, day, 50); assert.deepEqual([T.leftOver(day), T.dinnerLeft(day), T.overOf('dinner', day), canUse(day)], [0, 0, 0, false]); } });
test('29 past days have the same limits, but no questions', () => { for (const p of PEOPLE) for (const off of [-1, -9]) {
  const day = addDays(today, off); begin(p);
  const c = Object.fromEntries(ALL.map((s) => [s, T.capOf(s, day)]));
  put('dinner', day, 100); T.tickAll('dinner', day);
  assert.deepEqual([T.leftOver(day), T.dinnerLeft(day), T.overOf('lunch', day), canMove('dinner', day)], [0, 0, 0, false]);
  assert.ok(eatPlan([dish(1500)], 'lunch', day).wish, '1500 do not fit');
  assert.equal(eatIt([dish(c.lunch - 10)], 'lunch', day), 'fits');
  eatIt([dish(60)], 'lunch', day); fine(day); whole(day);
} });
each('30 Chintu makes the day: no meal is over, dinner has 400 at most', (day) => {
  T.fillDates([day]);
  for (const s of ALL) assert.ok(T.mealOn(s, day).kcal <= T.capOf(s, day) + 1, s);
  assert.ok(T.mealOn('dinner', day).kcal <= 401);
});
each('31 a question about calories stays until it is answered, and comes back only for another amount', (day, c) => {
  assert.equal(nextAsk(day), null, 'an empty day has no question');
  put('dinner', day, c.dinner - 70);
  assert.equal(nextAsk(day).id, 'dinner');
  assert.equal(nextAsk(day).id, 'dinner', 'closed without an answer');
  answered(day, 'left');
  assert.equal(nextAsk(day), null);
  put('dinner', day, c.dinner - 100);
  assert.equal(nextAsk(day).id, 'dinner', 'another amount is a new question');
  put('dinner', day, c.dinner);
  assert.equal(nextAsk(day), null, 'nothing is left');
});
each('32 a skipped meal is asked first, then the calories that are left', (day, c) => {
  put('dinner', day, c.dinner - 100); T.skip('breakfast', day);
  assert.equal(nextAsk(day).id, 'skip:breakfast');
  answered(day, 'skip:breakfast');
  assert.equal(nextAsk(day).id, 'dinner');
  T.skip('breakfast', day, false);
  put('lunch', day, c.lunch + 60);
  assert.equal(nextAsk(day).id, 'over:lunch');
  answered(day, 'left');
  assert.equal(nextAsk(day).id, 'over:lunch', 'asked until it is put right');
  applyWay(overWays('lunch', day)[0], 'lunch', day);
  assert.notEqual(nextAsk(day)?.id, 'over:lunch');
});
test('33 no question on past days and for people who should not count', () => { const past = addDays(today, -1); begin(); put('dinner', past, 50); assert.equal(nextAsk(past), null); begin({ conditions: ['pregnant'] }); put('dinner', today, 50); assert.equal(nextAsk(today), null); });
each('34 several foods at once: all or nothing', (day, c) => {
  put('dinner', day, c.dinner - 60);
  const list = [dish(c.lunch - 40), dish(70)];
  const p = eatPlan(list, 'lunch', day);
  assert.ok(p.wish && waysFor(p.wish).every((w) => !w.portion));
  assert.equal(T.mealOn('lunch', day).rows.length, 0);
  p.use(waysFor(p.wish)[0]);
  assert.equal(T.mealOn('lunch', day).rows.length, 2); fine(day);
});
each('35 a food that was planned is ticked, its place is free', (day, c) => {
  put('lunch', day, c.lunch);
  assert.equal(eatIt([dish(c.lunch)], 'lunch', day), 'fits');
  assert.equal(T.mealOn('lunch', day).rows.length, 1); assert.equal(T.mealOn('lunch', day).left.length, 0);
});
each('36 lunch was skipped and its calories are eaten at dinner: then lunch has only the rest', (day, c) => {
  if (c.dinner > 370) return;
  T.skip('lunch', day); T.moveFree('lunch', day, ['dinner']);
  const got = T.capOf('dinner', day) - c.dinner;
  put('dinner', day, c.dinner + got); T.tickAll('dinner', day);
  assert.ok(Math.abs(T.capBack('lunch', day) - (c.lunch - got)) < 1.01);
  assert.ok(eatPlan([dish(c.lunch)], 'lunch', day).wish);
  assert.equal(eatIt([dish(c.lunch - got - 2)], 'lunch', day), 'fits'); fine(day); whole(day);
});
each('37 copying: a meal that would have too much on the other day is left out', (day, c) => {
  const to = addDays(day, 3);
  T.skip('breakfast', day); T.moveFree('breakfast', day, ['lunch']);
  put('lunch', day, c.lunch + 100); put('snack', day, c.snack);
  const out = T.copyFood(day, MEALS, [to]);
  assert.deepEqual(out.map((x) => x.slot), ['lunch']);
  assert.equal(T.mealOn('snack', to).kcal, c.snack); fine(to); whole(to);
  const { out: always } = T.repeatFood(day, MEALS, [T.weekday(to)], 0);
  assert.deepEqual(always.map((x) => x.slot), ['lunch']);
});
each('38 something is eaten and Chintu picks the rest: together it is never too much', (day, c) => {
  for (const slot of ALL) for (const part of [0.4, 0.8, 1]) {
    begin(PEOPLE.find((p) => (begin(p), T.capOf(slot, day) === c[slot])));
    put(slot, day, Math.floor(c[slot] * part)); T.tickAll(slot, day);
    const idea = T.mealIdea(slot, day);
    T.saveRows(slot, day, [...T.mealOn(slot, day).rows, ...idea]);
    assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1, `${slot} ${T.mealOn(slot, day).kcal} of ${c[slot]}`);
  }
});
