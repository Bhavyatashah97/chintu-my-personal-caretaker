// The rules of the calories, tried on many different people with many random days.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { FOOD, LIKES, calories } from '../web/js/foods.js';
import { GOALS, wayOf } from '../web/js/goals.js';
import { ACTIVITY, bmi, bmr } from '../web/js/health.js';
import { applyWay, eatPlan, overWays, waysFor } from '../web/js/limit.js';
import { ideasFor } from '../web/js/leftover.js';
import { borrow } from '../web/js/cheat.js';
import { addDays } from '../web/js/cycle.js';

const today = S.today();
const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'];
const ALL = [...MEALS, 'bed'];
let seed = Number(process.env.SEED || 7);
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (list) => list[Math.floor(rnd() * list.length)];
const between = (a, b) => Math.round(a + rnd() * (b - a));
const sum = (list) => list.reduce((a, b) => a + b, 0);
function person(extra = {}) {
  S.removeAll();
  const sex = pick(['f', 'm']);
  const height = between(142, 192);
  const weight = between(40, 130);
  const p = { name: 'Asha', sex, age: between(18, 85), height, startWeight: weight, goalWeight: Math.max(35, weight + between(-25, 15)), activity: pick(Object.keys(ACTIVITY)), goal: pick(Object.keys(GOALS)), pace: pick([0.1, 0.25, 0.5, 1]), conditions: rnd() < 0.25 ? [pick(['diabetes', 'heart', 'kidney', 'thyroid'])] : [], allergies: [], dislikes: [], diet: pick(['veg', 'egg', 'nonveg']), likes: LIKES.map((l) => l.id), ...extra };
  S.put('profile', p, { id: 'profile' });
  S.put('weight', { kg: p.startWeight }, { id: `weight:${today}`, day: today });
  return p;
}
const caps = (day) => ALL.map((slot) => T.capOf(slot, day));
const whole = (day, what) => { const all = caps(day); assert.ok(Math.abs(sum(all) + T.drinkKcal(day) - T.plan().target) < 0.01, `${what}: meals ${all} are not ${T.plan().target}`); assert.ok(all.every((n) => n >= -0.01), `${what}: ${all}`); if (T.limited()) assert.ok(all[3] <= T.maxOf('dinner', day) + 0.01, `${what}: dinner has ${all[3]}`); };
const plate = (day) => Object.fromEntries(ALL.map((slot) => [slot, (T.mealOn(slot, day).planned || T.mealOn(slot, day).rows).map((r) => `${r.id} ${r.qty}`).join()]));

test('the total of the day is safe and right for 3000 different people', () => {
  for (let i = 0; i < 3000; i++) {
    const p = person();
    const plan = T.plan();
    const kg = p.startWeight;
    const need = bmr(p, kg) * ACTIVITY[p.activity].factor;
    const floor = Math.min(need, p.sex === 'f' ? 1200 : 1500);
    assert.ok(plan.target >= floor - 5, `${JSON.stringify(p)} ${plan.target}`);
    assert.ok(Math.abs(plan.target - need) <= (plan.fast ? 755 : 555), `${plan.target} for ${need}`);
    if (wayOf(p.goal) === 'maintain') assert.ok(Math.abs(plan.target - need) <= 5);
    if (wayOf(p.goal) === 'lose') { assert.ok(plan.target <= need + 5); if (bmi(kg, p.height) < 18.5) assert.ok(Math.abs(plan.target - need) <= 5); }
    if (wayOf(p.goal) === 'gain') assert.ok(plan.target >= need - 5);
    whole(today, 'fresh day');
  }
});
test('the parts are 27, 34, 13 and 26 of 100 of what is left after the food before bed', () => {
  for (let i = 0; i < 300; i++) {
    person();
    const rest = T.plan().target - T.capOf('bed');
    const big = Math.floor(rest * 0.026) * 10 > 400;
    if (big) assert.equal(T.capOf('dinner'), 400);
    MEALS.filter((slot) => !big || slot !== 'dinner').forEach((slot, n) => assert.ok(Math.abs(T.capOf(slot) - (big ? ((rest - 400) * [0.27, 0.34, 0.13][n]) / 0.74 : rest * [0.27, 0.34, 0.13, 0.26][n])) <= (slot === 'lunch' ? 30 : 10), slot));
  }
});
test('the plan of the helper never goes over the day, for any person', () => {
  for (let i = 0; i < 250; i++) {
    person();
    const day = addDays(today, 1 + (i % 6));
    T.fillDates([day]);
    for (const slot of ALL) assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1, `${slot} ${T.mealOn(slot, day).kcal} of ${T.capOf(slot, day)}`);
    assert.ok(T.dayFood(day).total.kcal <= T.plan().target + 6);
  }
});
test('random days: nothing gets lost, nothing changes by itself, and no eaten food puts a meal above its calories', () => {
  const foods = Object.values(FOOD).filter((f) => f.type === 'v' && f.kcal > 20 && !f.flags?.includes('x')).map((f) => f.id);
  const did = {};
  for (let i = 0; i < Number(process.env.DAYS || 1100); i++) {
    person();
    const day = [today, addDays(today, 2), today, addDays(today, -1)][i % 4];
    let eaten = 0;
    for (let k = 0; k < 14; k++) {
      const slot = pick(MEALS);
      const meal = T.mealOn(slot, day);
      const before = plate(day);
      const free = T.capOf(slot, day) - meal.kcal;
      const what = pick(['plan', 'plan', 'more', 'eat', 'skip', 'back', 'move', 'weight', 'left', 'remove', 'tick', 'over', 'over', 'over', 'bed', 'drink', 'dinnerleft', 'dinnerleft', 'ateover', 'ateover']);
      let own = [slot]; // the meals this step may change
      if (what === 'plan' && !T.isSkipped(slot, day) && !meal.eaten) {
        const id = pick(foods);
        const qty = (rnd() < 0.5 ? Array.from({ length: 24 }, (_, n) => 6 - n / 4) : [2, 1.5, 1, 0.5]).find((q) => calories(FOOD[id], q) <= T.capOf(slot, day)); // half of them fill the meal
        if (!qty) continue;
        T.saveRows(slot, day, [{ id, qty }]); T.giveBack(slot, day);
      } else if (what === 'more' && !T.isSkipped(slot, day)) {
        const id = pick(foods);
        const left = Math.max(0, free);
        const items = meal.left.map((r) => ({ id: r.id, qty: r.qty }));
        if (items.some((x) => x.id === id) || calories(FOOD[id], 1) <= left || free < 0) continue;
        const way = pick(waysFor({ food: FOOD[id], qty: 1, left, items, slot, day }));
        if (!way) continue;
        own = MEALS;
        applyWay(way, slot, day);
        T.saveRows(slot, day, [...T.mealOn(slot, day).rows, { id, qty: way.portion || 1 }]);
        assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1, `${way.kind}: ${T.mealOn(slot, day).kcal} of ${T.capOf(slot, day)}`);
        T.giveBack(slot, day);
      } else if (what === 'eat' && day <= today) {
        const id = pick(foods);
        const qty = pick([1, 2, 4]);
        const p = eatPlan([{ food: FOOD[id], qty }], slot, day);
        const was = T.eatenTotal(day).kcal;
        const way = p.wish && pick(waysFor(p.wish));
        if (p.wish && !way) { assert.equal(T.eatenTotal(day).kcal, was); continue; }
        if (way) { own = MEALS; p.use(way); } else p.add();
        eaten = T.eatenTotal(day).kcal;
        assert.ok(T.mealOn(slot, day).rows.some((r) => r.rec && r.id === id && r.qty === (way?.portion || qty)));
        assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1.01, `eat ${way?.kind}: ${T.mealOn(slot, day).kcal} of ${T.capOf(slot, day)}`);
      } else if (what === 'skip' && !meal.eaten) T.skip(slot, day);
      else if (what === 'back' && T.isSkipped(slot, day)) T.skip(slot, day, false);
      else if (what === 'move' && T.isSkipped(slot, day)) { const to = T.takers(slot, day); if (!to.length) continue; T.moveFree(slot, day, rnd() < 0.5 ? to : [pick(to)]); }
      else if (what === 'weight') { own = []; T.saveWeight(Math.max(38, T.weightNow() + between(-9, 6))); }
      else if (what === 'left') {
        const left = T.leftOver(day);
        if (left < 50 || !T.leftPlaces(day).length) continue;
        const to = pick(T.leftPlaces(day));
        const takes = T.takesLeft(to, day);
        T.lend(day, to, T.leftLoans(to, day));
        const room = T.capOf(to, day) - T.mealOn(to, day).kcal;
        assert.ok(Math.abs(room - takes) <= 1, `promised ${takes}, got ${room}`);
        whole(day, 'left over');
        for (const s of ALL) assert.ok(T.mealOn(s, day).kcal <= T.capOf(s, day) + 1, `${s} is over after giving`);
        T.giveBack(to, day);
      } else if (what === 'remove' && meal.rows.length) T.removeRow(slot, day, 0);
      else if (what === 'tick' && day <= today && meal.left.length) { T.tickAll(slot, day); eaten = T.eatenTotal(day).kcal; }
      else if (what === 'over' && T.overOf(slot, day) && meal.left.length) {
        const ways = waysFor({ food: { kcal: 0 }, qty: 0, left: free, items: meal.left.map((r) => ({ id: r.id, qty: r.qty })), slot, day, sure: true });
        if (!ways.length) continue;
        own = MEALS;
        applyWay(pick(ways), slot, day);
        assert.ok(T.mealOn(slot, day).kcal <= T.capOf(slot, day) + 1, 'the way did not help');
      } else if (what === 'drink') { own = ['morning']; T.addDrink(pick(['coconutwater', 'lemonwater']), [day]); }
      else if (what === 'dinnerleft') {
        const left = T.dinnerLeft(day);
        if (left < 50) continue;
        const total = T.dayFood(day).total.kcal;
        const empty = sum(ALL.filter((s) => !T.mealOn(s, day).rows.length && !T.isSkipped(s, day)).map((s) => T.capOf(s, day)));
        assert.ok(total + left + empty <= T.plan().target + 11.5, `dinner ${left} is more than the day has: ${total} ${empty} ${T.plan().target}`);
        T.lend(day, 'dinner', T.dinnerLoans(day));
        assert.ok(T.capOf('dinner', day) - T.mealOn('dinner', day).kcal >= left - 1, `promised ${left}`);
        whole(day, 'dinner left');
        const [idea] = ideasFor('dinner', day, left, T.mealOn('dinner', day).rows.map((r) => r.id));
        if (idea) T.saveRows('dinner', day, [...T.mealOn('dinner', day).rows, { id: idea.food.id, qty: idea.qty }]);
        own = MEALS;
        T.giveBack('dinner', day);
        assert.ok(T.mealOn('dinner', day).kcal <= 401);
      } else if (what === 'ateover' && T.overOf(slot, day) && !meal.left.length) {
        const ways = overWays(slot, day);
        if (!ways.length) continue;
        own = MEALS;
        applyWay(pick(ways), slot, day);
        assert.ok(T.overOf(slot, day) === 0, `still ${T.overOf(slot, day)} over`);
      } else if (what === 'bed') { own = ['bed']; T.addNight(pick(T.forNight()).items, [day]); }
      else continue;
      did[what] = (did[what] || 0) + 1;
      whole(day, what);
      const after = plate(day);
      for (const s of ALL) if (!own.includes(s)) assert.equal(after[s], before[s], `${what} at ${slot} changed ${s}`);
      if (['skip', 'back', 'move'].includes(what)) assert.equal(after[slot], before[slot], `${what} changed the food`);
      if (!['remove', 'eat', 'tick'].includes(what)) assert.equal(T.eatenTotal(day).kcal, eaten, what);
      eaten = T.eatenTotal(day).kcal;
      const day6 = T.dayFood(day);
      assert.ok(Math.abs(day6.total.kcal - sum(Object.values(day6.meals).map((m) => m.kcal))) < 0.01);
    }
  }
  for (const what of ['plan', 'more', 'eat', 'skip', 'back', 'move', 'weight', 'left', 'remove', 'tick', 'over', 'bed', 'drink', 'dinnerleft']) assert.ok(did[what] >= 1, `${what} was tried ${did[what] || 0} times`);
});
test('dinner always gets what stayed over in the meals before it, and food before bed never does', () => {
  for (let i = 0; i < 400; i++) {
    person();
    const day = i % 2 ? today : addDays(today, 1);
    const own = T.capOf('dinner', day);
    const bed = T.capOf('bed', day);
    let spare = 0;
    for (const slot of ['breakfast', 'lunch', 'snack']) if (rnd() < 0.7) {
      const id = pick(['roti', 'apple', 'toordal', 'pohabowl', 'curd']);
      T.saveRows(slot, day, [{ id, qty: 1 }]);
      if (day === today && rnd() < 0.5) T.tickAll(slot, day);
      spare += T.capOf(slot, day) - T.mealOn(slot, day).kcal;
    }
    spare = Math.max(0, spare);
    assert.ok(Math.abs(T.dinnerSpare(day) - spare) < 1.01);
    spare = Math.min(spare, 400 - own);
    assert.ok(Math.abs(T.dinnerExtra(day) - spare) < 3.01, `${T.dinnerExtra(day)} of ${spare}`);
    T.lend(day, 'dinner', T.dinnerLoans(day));
    whole(day, 'dinner');
    assert.ok(Math.abs(T.capOf('dinner', day) - own - spare) < 3.01);
    assert.equal(T.capOf('bed', day), bed);
    T.giveBack('dinner', day); // no dinner was chosen, so it goes back
    assert.ok(Math.abs(T.capOf('dinner', day) - own) < 0.01);
  }
});
test('the cheat meal takes from the others, and the day stays the same', () => {
  for (let i = 0; i < 120; i++) {
    person();
    const day = addDays(today, 1);
    const slot = pick(MEALS);
    const { loans } = borrow(slot, day, between(50, 900));
    T.saveProfile({ cheat: { day: T.weekday(day), slot } });
    T.lend(day, slot, loans);
    whole(day, 'cheat');
    for (const s of MEALS) if (s !== slot) assert.ok(T.capOf(s, day) >= T.capOf(s, addDays(today, 2)) * 0.6 - 0.01, s);
  }
});
test('a copied day keeps the amounts and the total', () => {
  for (let i = 0; i < 60; i++) {
    person();
    const [from, to] = [addDays(today, 1), addDays(today, 3)];
    T.fillDates([from]);
    T.lend(from, 'dinner', T.leftOver(from) ? T.leftLoans('dinner', from) : []);
    T.copyFood(from, ALL, [to]);
    assert.deepEqual(plate(to), plate(from));
    whole(to, 'copy');
  }
});
test('a skipped lunch that comes back does not make the dinner smaller', () => {
  person({ sex: 'f', height: 165, age: 30, startWeight: 78, goalWeight: 65, goal: 'lose', pace: 0.5, activity: 'light', conditions: [], diet: 'veg' });
  const day = addDays(today, 1);
  T.saveRows('lunch', day, [{ id: 'toordal', qty: 1 }]);
  T.skip('lunch', day);
  T.moveFree('lunch', day, ['dinner']);
  T.saveRows('dinner', day, [{ id: 'roti', qty: 4 }]);
  assert.equal(T.overOf('dinner', day), 0);
  T.skip('lunch', day, false);
  assert.equal(T.mealOn('dinner', day).rows[0].qty, 4);
  assert.ok(T.overOf('dinner', day) > 30);
});
test('Chintu only offers food that fits and that the person may eat', () => {
  for (let i = 0; i < 150; i++) {
    const p = person();
    const slot = pick(MEALS);
    const left = between(30, 500);
    for (const { food, qty } of ideasFor(slot, today, left, ['roti'])) { assert.ok(calories(food, qty) <= left); assert.notEqual(food.id, 'roti'); if (p.diet === 'veg') assert.equal(food.type, 'v'); }
    if (left >= 100) assert.ok(ideasFor(slot, today, left, []).length > 0, `${slot} ${left}`);
  }
});
test('people who should not count have no limit', () => { for (const c of ['pregnant', 'breastfeeding', 'eating']) { person({ conditions: [c] }); T.saveRows('dinner', today, [{ id: 'roti', qty: 20 }]); assert.deepEqual([T.overOf('dinner', today), T.leftOver(today), T.room('dinner').left], [0, 0, Infinity]); } });
