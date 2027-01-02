import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import { LIKES, FOOD, MORNING_DRINKS, oilFor, calories } from '../web/js/foods.js';
import { fullMenu, SLOTS, PARTS, menuFor, groupsOf, mealCalories, makeRoom, amountsFor, mealTotal, lessOf, lessTogether, smallRoti, rotiCount, exactFit } from '../web/js/mealplan.js';
import { waysFor } from '../web/js/limit.js';
import { howMuch } from '../web/js/ui.js';
import { addDays } from '../web/js/cycle.js';

const today = S.today();
const slots = Object.keys(SLOTS);
const ids = (slot, day) => T.mealOn(slot, day).rows.map((r) => r.id);
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { sex: 'f', age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: [0], cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
}
const plan = (slot, day, ...list) => T.saveRows(slot, day, list.map(([id, qty]) => ({ id, qty })));

test('food logged before the pages were joined shows as eaten, without extra ideas', () => {
  begin();
  T.logFood(FOOD.soyabhurji, 1, 'breakfast');
  T.logFood(FOOD.milk, 0.5, 'breakfast');
  const meal = T.mealOn('breakfast');
  assert.deepEqual(meal.rows.map((r) => [r.id, !!r.rec]), [['soyabhurji', true], ['milk', true]]);
  T.tick('breakfast', today, 0);
  assert.deepEqual(T.mealOn('breakfast').rows.map((r) => [r.id, r.qty, !!r.rec]), [['soyabhurji', 1, false], ['milk', 0.5, true]]);
  assert.equal(T.eatenTotal(today).kcal, Math.round(FOOD.milk.kcal / 2));
  T.tick('breakfast', today, 0);
  assert.equal(T.mealOn('breakfast').rows.length, 2);
  assert.equal(T.mealOn('breakfast').left.length, 0);
});

test('ticking never changes what a meal adds up to, and the plan counts in the calories left', () => {
  begin();
  for (const slot of slots) {
    const before = T.mealOn(slot).kcal;
    const { left } = T.room(slot);
    T.tickAll(slot, today);
    assert.ok(Math.abs(T.mealOn(slot).kcal - before) <= 2);
    assert.ok(Math.abs(T.room(slot).left - left) <= 2);
    assert.ok(T.mealOn(slot).kcal <= mealCalories(slot, T.plan()) + 2);
  }
  T.tickAll('bed', today);
  assert.ok(T.dayFood(today).rows.every((r) => r.rec));
});

test('a day is repeated on the picked days, once, for weeks or always, and never over eaten food', () => {
  begin();
  plan('lunch', today, ['toordal', 1], ['roti', 2]);
  const next = addDays(today, 1);
  const d = T.weekday(next);
  const ideas = ids('lunch', addDays(next, 7));
  const undo = T.repeatFood(today, ['lunch'], [d], 1);
  assert.deepEqual(ids('lunch', next), ['toordal', 'roti']);
  assert.deepEqual(ids('lunch', addDays(next, 7)), ideas);
  undo();
  T.repeatFood(today, ['lunch'], [d], 2);
  assert.deepEqual(ids('lunch', addDays(next, 7)), ['toordal', 'roti']);
  T.repeatFood(today, ['lunch'], [d], 0);
  assert.deepEqual(ids('lunch', addDays(next, 70)), ['toordal', 'roti']);
  assert.equal(T.mealOn('lunch', next).by, 'week');
  T.stopRepeat(d);
  assert.deepEqual([T.mealOn('lunch', next).by, ids('lunch', next)], ['none', []]);

  const sameDay = T.weekday(today);
  plan('dinner', next, ['khichdi', 1]);
  T.logFood(FOOD.poha || FOOD.pohabowl, 1, 'dinner');
  T.repeatFood(next, ['dinner'], [sameDay], 1);
  assert.deepEqual(ids('dinner', T.repeatDates(next, [sameDay], 1)[0]).includes('khichdi'), T.repeatDates(next, [sameDay], 1)[0] !== today);
  assert.ok(!ids('dinner', today).includes('khichdi'));
});

test('clearing all days keeps only the eaten part of a meal', () => {
  begin();
  plan('lunch', today, ['toordal', 1], ['roti', 2]);
  T.tick('lunch', today, 0);
  T.clearAll();
  assert.deepEqual(T.mealOn('lunch', today).rows.map((r) => [r.id, !!r.rec]), [['toordal', true]]);
});

test('undo brings back the plan and what was eaten', () => {
  begin();
  plan('lunch', today, ['toordal', 1], ['roti', 2]);
  const look = () => JSON.stringify(slots.map((s) => T.mealOn(s).rows.map((r) => [r.id, r.qty, !!r.rec])));
  const before = look();
  for (const act of [() => T.tickAll('lunch', today), () => T.removeRow('lunch', today, 0), () => T.clearDay(today), () => T.fillDates(T.datesFrom(today, 7)), () => T.clearAll(), () => T.changeRow('lunch', today, 1, 1)]) {
    const undo = T.foodUndo(today);
    act();
    undo();
    assert.equal(look(), before);
  }
});

test('a food fixed on the Health page is in the ideas, the weekly food and the own food', () => {
  begin();
  const next = addDays(today, 1);
  plan('dinner', next, ['moongdalbowl', 1], ['roti', 1]);
  T.repeatFood(next, ['dinner'], [T.weekday(addDays(today, 2))], 0);
  const entry = { id: 'milkwalnut', qty: 1, slot: 'dinner', days: [0, 1, 2, 3, 4, 5, 6] };
  // Like the page does: a meal without room first loses a food.
  const cut = {};
  for (const [d, x] of Object.entries(T.tryFixed(entry))) if (!x.after) { const keep = makeRoom(x.before, entry, mealCalories('dinner', T.plan())).map((i) => i.id); cut[d] = x.before.filter((i) => keep.includes(i.id)); }
  assert.ok(Object.values(T.tryFixed(entry, cut)).every((x) => x.after));
  T.saveFixed(entry, cut);
  for (let i = 0; i < 14; i++) {
    const meal = T.mealOn('dinner', addDays(today, i));
    assert.ok(meal.rows.some((r) => r.id === 'milkwalnut'), `day ${i}`);
    assert.ok(meal.kcal <= mealCalories('dinner', T.plan()) + 2);
  }
  T.dropFixed('milkwalnut');
  for (let i = 0; i < 14; i++) assert.ok(!ids('dinner', addDays(today, i)).includes('milkwalnut'));
});

test('milk, almonds, walnuts and boiled egg are offered, egg only to people who eat it', () => {
  begin({ diet: 'egg', likes: ['paneer', 'dal'] });
  const names = (slot) => menuFor(slot, T.profile()).map((f) => f.id);
  assert.ok(names('dinner').includes('boiledegg'));
  for (const id of ['almonds', 'walnuts']) assert.ok(names('snack').includes(id), id);
  assert.ok(names('breakfast').includes('boiledegg'));
  const groups = Object.fromEntries(groupsOf('dinner', menuFor('dinner', T.profile())));
  assert.ok(groups.Egg.some((f) => f.id === 'boiledegg'));
  plan('dinner', today, ['boiledegg', 2]);
  assert.deepEqual(ids('dinner', today), ['boiledegg']);
  T.saveProfile({ diet: 'veg' });
  assert.deepEqual(ids('dinner', today), []);
  assert.ok(!names('dinner').includes('boiledegg') && !names('breakfast').includes('boiledegg'));
});

test('a whole month can be filled, copied, saved small and used again', () => {
  begin();
  const month = T.datesFrom(today, 30);
  T.fillDates(month);
  assert.ok(month.every((day) => [...slots, 'bed'].every((slot) => T.mealOn(slot, day).rows.length && T.mealOn(slot, day).ai)));
  assert.ok(month.every((day) => slots.every((slot) => T.mealOn(slot, day).kcal <= mealCalories(slot, T.plan()) + 2)));
  assert.ok(new Set(month.map((day) => ids('lunch', day).join())).size > 5);
  T.logFood({ id: '', name: 'Cake', icon: '🍰', type: 'v', unit: 'serving', kcal: 100, protein: 1, carbs: 0, fat: 0, fibre: 0 }, 1, 'snack', month[3]);
  const plan = T.planDays(month);
  const record = T.savePlan('My plan', plan);
  assert.ok(JSON.stringify(record).length < 15000, 'the laptop keeps records up to 20,000 letters');
  const back = T.savedDays(record.data);
  const text = (days) => days.map((d) => slots.map((s) => d.meals[s].items.map((i) => `${i.data.name} ${i.qty} ${Math.round(i.data.kcal)}`).join()).join('|')).join('/');
  assert.equal(text(back), text(plan));
  T.clearAll();
  assert.ok(!T.mealOn('lunch', month[5]).rows.length);
  T.usePlan(record.data, today);
  assert.deepEqual(ids('lunch', month[5]), plan[5].meals.lunch.items.map((i) => i.id));
  T.copyFood(today, slots, month);
  assert.ok(month.every((day) => ids('dinner', day).join() === ids('dinner', today).join()));
});

test('soya, daliya and khichdi are offered, also when they were not picked as liked', () => {
  begin({ likes: ['paneer'] });
  const menu = (slot) => menuFor(slot, T.profile()).map((f) => f.id);
  for (const slot of ['breakfast', 'lunch', 'dinner']) for (const id of ['soyaboiled', 'soyasaute']) assert.ok(menu(slot).includes(id), `${id} in ${slot}`);
  for (const slot of ['lunch', 'dinner']) for (const id of ['khichdi', 'daliyakhichdi', 'daliyaveg']) assert.ok(menu(slot).includes(id), `${id} in ${slot}`);
  for (const id of ['daliyaveg', 'daliyamilk']) assert.ok(menu('breakfast').includes(id));
  assert.ok(!menuFor('lunch', { ...T.profile(), allergies: ['gluten'] }).some((f) => /daliya/.test(f.id)));
});

test('teas are light, hidden when the body should not have them, and chamomile belongs to the night', () => {
  begin();
  for (const id of ['greentea', 'bluepeatea', 'lemongrasstea', 'pudinatea', 'gurhaltea', 'chamomiletea']) {
    assert.ok(FOOD[id].kcal <= 5 && FOOD[id].need.length && FOOD[id].steps.length && FOOD[id].tip, id);
    assert.ok(fullMenu(T.profile(), T.allFoods(), 'breakfast').some((f) => f.id === id), id);
    assert.ok(!fullMenu(T.profile(), T.allFoods(), 'snack').some((f) => f.id === id), id); // the snack meal has only real snacks
  }
  assert.ok(['bluepeatea', 'gurhaltea'].every((id) => T.drinksFor().includes(id)));
  assert.ok(!['greentea', 'chamomiletea'].some((id) => T.drinksFor().includes(id)));
  assert.ok(T.forNight().some((s) => s.items[0].id === 'chamomiletea'));
  T.saveProfile({ conditions: ['pregnant'] });
  assert.ok(!T.drinksFor().some((id) => ['bluepeatea', 'gurhaltea', 'lemongrasstea'].includes(id)));
  assert.ok(!T.forNight().some((s) => s.items.some((i) => i.id === 'chamomiletea')));
  T.saveProfile({ conditions: ['heart'] });
  assert.ok(!T.drinksFor().includes('gurhaltea'));
});

test('detox water has its own place, and never touches breakfast', () => {
  begin();
  const drinks = MORNING_DRINKS.map((id) => FOOD[id]);
  assert.ok(drinks.every((f) => f.kcal <= 5 && f.need.length && f.steps.length && !/fridge|ice\b|overnight in/i.test(f.steps.join())));
  assert.ok(!menuFor('breakfast', T.profile()).some((f) => MORNING_DRINKS.includes(f.id)));
  T.fillMeal('breakfast', today);
  const before = ids('breakfast', today);
  const { left } = T.room('breakfast');
  const last = T.datesFrom(today, 7)[6];
  T.addDrink('jeerawater', T.datesFrom(today, 7));
  assert.deepEqual([ids('morning', today), ids('breakfast', today)], [['jeerawater'], before]);
  T.addDrink('cinnamonwater', [today]);
  assert.deepEqual([ids('morning', today), ids('morning', last)], [['cinnamonwater'], ['jeerawater']]);
  assert.equal(T.room('breakfast').left, left);
  T.tickAll('morning', today);
  assert.deepEqual([T.mealOn('morning').left.length, T.mealOn('breakfast').eaten], [0, 0]);
  T.fillDates(T.datesFrom(today, 7));
  assert.deepEqual(ids('morning', last), ['jeerawater']);
  const saved = T.savePlan('Mine', T.planDays([today, last]));
  assert.deepEqual(T.savedDays(saved.data).map((d) => d.meals.morning.items.map((i) => i.id)), [['cinnamonwater'], ['jeerawater']]);
  T.saveDislikes(['jeerawater']);
  assert.deepEqual([ids('morning', last), ids('morning', today)], [[], ['cinnamonwater']]);
  assert.deepEqual(amountsFor(['chia', 'pohabowl'], 300).items.find((i) => i.id === 'chia').qty, 1);
});

test('coconut water is offered in meal 1, never picked by the app, and hidden with a heart or kidney problem', () => {
  begin();
  assert.ok(T.drinksFor().includes('coconutwater'));
  const { left } = T.room('breakfast');
  T.addDrink('coconutwater', [today]);
  assert.deepEqual([ids('morning', today), T.mealOn('morning', today).kcal, T.room('breakfast').left], [['coconutwater'], 48, left]);
  T.fillDates(T.datesFrom(today, 30), { keep: false });
  for (const day of T.datesFrom(today, 30)) assert.ok(MORNING_DRINKS.includes(ids('morning', day)[0]), day);
  for (const c of ['heart', 'kidney']) { T.saveProfile({ conditions: [c] }); assert.ok(!T.drinksFor().includes('coconutwater'), c); }
  assert.deepEqual(['anar', 'angoor', 'bael sharbat', 'sattu shake'].map((x) => T.searchFoods(x, Object.values(FOOD))[0].id), ['pomegranate', 'grapes', 'belsharbat', 'sattubananashake']);
});

test('the assistant puts the same food before bed every night, and the other meals share the rest of the day', () => {
  const night = ['haldimilk', 'almonds', 'walnuts'];
  for (const weight of [52, 65, 95]) {
    begin({ startWeight: weight, goal: weight > 90 ? 'maintain' : 'lose' });
    const now = T.plan();
    assert.equal([...slots, 'bed'].reduce((sum, slot) => sum + mealCalories(slot, now), 0), now.target);
    assert.ok(mealCalories('lunch', now) > mealCalories('breakfast', now) && mealCalories('breakfast', now) >= mealCalories('dinner', now) && mealCalories('dinner', now) > mealCalories('snack', now));
    assert.deepEqual(ids('bed', today), []);
    T.fillDates(T.datesFrom(today, 14));
    for (const day of T.datesFrom(today, 14)) {
      assert.deepEqual(ids('bed', day), night);
      assert.ok(T.dayFood(day).total.kcal <= now.target + 3, `${T.dayFood(day).total.kcal} of ${now.target}`);
    }
  }
  // It can be ticked, and the tick can be taken back.
  T.tickAll('bed', today);
  assert.equal(T.mealOn('bed').left.length, 0);
  assert.equal(Math.round(T.eatenTotal(today).kcal), Math.round(T.mealOn('bed').kcal));
  T.untickAll('bed', today);
  assert.deepEqual([T.mealOn('bed').left.length, T.eatenTotal(today).kcal], [3, 0]);
  const saved = T.savePlan('Mine', T.planDays([today]));
  assert.deepEqual(T.savedDays(saved.data)[0].meals.bed.items.map((i) => i.id), night);
  // Diet, allergies and disliked food still count.
  begin({ allergies: ['nuts'] });
  T.fillDates([today]);
  assert.deepEqual(ids('bed', today), ['haldimilk']);
  begin({ allergies: ['milk'] });
  T.fillDates([today]);
  assert.deepEqual(ids('bed', today), ['soymilk', 'almonds', 'walnuts']);
  begin({ dislikes: night.concat('soymilk') });
  T.fillDates([today]);
  assert.deepEqual(ids('bed', today), ['kiwi']);
  begin({ dislikes: night.concat('soymilk', 'kiwi') });
  assert.equal(mealCalories('bed', T.plan()), 0);
  assert.equal(slots.reduce((sum, slot) => sum + mealCalories(slot, T.plan()), 0), T.plan().target);
});

test('food planned before the calories were shared again keeps its amount and says it is over, food already eaten stays', () => {
  begin();
  const next = addDays(today, 1);
  plan('dinner', next, ['moongdalbowl', 2.5], ['roti', 4]);
  assert.deepEqual(T.mealOn('dinner', next).rows.map((r) => [r.id, r.qty]), [['moongdalbowl', 2.5], ['roti', 4]]);
  assert.equal(T.overOf('dinner', next), Math.round(T.mealOn('dinner', next).kcal - T.capOf('dinner', next)));
  T.logFood(FOOD.roti, 4, 'dinner');
  assert.equal(T.mealOn('dinner').kcal, FOOD.roti.kcal * 4);
});

test('detox water that was saved inside breakfast before moves to its own place', () => {
  begin();
  const next = addDays(today, 1);
  const rec = T.logFood(FOOD.jeerawater, 1, 'breakfast');
  S.put('foodday', { breakfast: [{ id: 'jeerawater', qty: 1, eaten: rec.id }, { id: 'pohabowl', qty: 1 }] }, { id: `foodday:${today}`, day: today });
  S.put('foodweek', { breakfast: [{ id: 'cinnamonwater', qty: 1 }, { id: 'upma', qty: 1 }] }, { id: `foodweek:${T.weekday(next)}` });
  assert.deepEqual([ids('morning', today), ids('breakfast', today)], [['jeerawater'], ['pohabowl']]);
  assert.deepEqual([ids('morning', next), ids('breakfast', next)], [['cinnamonwater'], ['upma']]);
  T.removeRow('breakfast', today, 0);
  assert.deepEqual([ids('morning', today), ids('breakfast', today), T.mealOn('morning').left.length], [['jeerawater'], [], 0]);
  T.tick('morning', today, 0);
  assert.deepEqual([ids('morning', today), T.mealOn('morning').left.length, T.eatenTotal(today).kcal], [['jeerawater'], 1, 0]);
  const old = { from: today, days: [[[['jeerawater', 1], ['upma', 1]], [], [], []]] };
  const [{ meals }] = T.savedDays(old);
  assert.deepEqual([meals.morning.items[0].id, meals.breakfast.items.length], ['jeerawater', 1]);
  T.clearAll();
  assert.equal(T.dayFood(next).meals.morning.rows.length, 0);
});

test('every dish says how much oil goes in', () => {
  assert.equal(oilFor(FOOD.soyasaute).text, '1 teaspoon oil');
  assert.equal(oilFor(FOOD.khichdi, 2).text, '2¼ teaspoons ghee');
  assert.equal(oilFor(FOOD.soyaboiled), null);
  assert.equal(oilFor(FOOD.toordal, 6).text, '2 tablespoons ghee');
  for (const f of Object.values(FOOD)) if (f.ing?.oil || f.ing?.ghee) assert.match(oilFor(f).text, /^[\d¼½¾]+ (tea|table)spoons? (oil|ghee)$/);
});

test('food the person does not want leaves the whole plan, and never comes back', () => {
  begin();
  const days = T.datesFrom(today, 30);
  T.fillDates(days);
  T.saveRows('lunch', today, [{ id: 'roti', qty: 2 }, { id: 'paneerbhurji', qty: 1 }]);
  T.repeatFood(today, ['lunch'], [0, 1, 2, 3, 4, 5, 6], 0);
  const before = JSON.stringify(days.map((d) => slots.map((s) => ids(s, d))));
  const no = ['paneerbhurji', 'rice', 'tofubhurji', 'soyaboiled', 'salad', 'milk'];
  const undo = T.saveDislikes(no);
  const clean = () => { for (const day of days) for (const slot of slots) { const list = ids(slot, day); assert.ok(list.length, `${slot} ${day}`); assert.ok(!list.some((id) => no.includes(id)), `${slot} ${day} ${list}`); } };
  clean();
  T.fillDates(days);
  clean();
  undo();
  assert.equal(JSON.stringify(days.map((d) => slots.map((s) => ids(s, d)))), before);
  assert.deepEqual(T.profile().dislikes, []);
});

test('a meal with something eaten stays when a food is not wanted any more', () => {
  begin();
  plan('lunch', today, ['roti', 2], ['paneerbhurji', 1]);
  T.tick('lunch', today, 0);
  T.saveDislikes(['paneerbhurji']);
  assert.deepEqual(ids('lunch', today), ['roti', 'paneerbhurji']);
});

test('the app still fills every meal when many foods are not wanted', () => {
  begin();
  for (const slot of slots) {
    const all = menuFor(slot, T.profile()).map((f) => f.id);
    for (let k = 0; k < 6; k++) {
      const no = all.filter((_, i) => i % 6 !== k);
      T.saveDislikes(no);
      T.fillDates([today]);
      for (const s of slots) assert.ok(!ids(s, today).some((id) => no.includes(id)), s);
      assert.ok(ids(slot, today).length, `${slot} ${k} ${all.filter((_, i) => i % 6 === k)}`);
    }
  }
});

test('a new person starts with six empty meals', () => {
  begin();
  for (const day of T.datesFrom(today, 10)) for (const slot of Object.keys(PARTS)) assert.deepEqual([slot, ids(slot, day)], [slot, []]);
  assert.equal(T.dayFood(today).total.kcal, 0);
});

test('the assistant fills today, a week or a month, and leaves the food the person picked', () => {
  for (const count of [1, 7, 30]) {
    begin({ job: 'office' });
    plan('lunch', today, ['toordal', 1], ['roti', 1]);
    T.fillDates(T.datesFrom(today, count));
    const [first, last] = [T.datesFrom(today, count).at(-1), addDays(today, count)];
    assert.deepEqual(ids('lunch', today), ['toordal', 'roti']);
    for (const slot of Object.keys(PARTS)) if (count > 1 || slot !== 'lunch') assert.ok(ids(slot, first).length, `${slot} ${count}`);
    assert.ok(Object.keys(PARTS).every((slot) => !ids(slot, last).length));
    T.fillDates([today], { keep: false });
    assert.ok(T.mealOn('lunch', today).ai);
  }
  // Eaten food is never exchanged.
  T.tickAll('lunch', today);
  const eaten = ids('lunch', today);
  T.fillDates([today], { keep: false });
  assert.deepEqual(ids('lunch', today), eaten);
});

test('an amount never goes below zero, and nothing with zero is kept', () => {
  begin();
  T.saveRows('lunch', today, [{ id: 'toordal', qty: 1 }, { id: 'roti', qty: 0 }, { id: 'rice', qty: -0.5 }]);
  assert.deepEqual(ids('lunch', today), ['toordal']);
  T.changeRow('lunch', today, 0, -1);
  assert.ok(T.mealOn('lunch').kcal >= 0 && T.mealOn('lunch').rows.every((r) => r.qty > 0));
});

test('when a roti does not fit, there are a few ways, and every one of them makes it fit', () => {
  begin();
  const cap = () => T.capOf('lunch', today);
  const items = [{ id: 'toordal', qty: 1 }, { id: 'aloomatar', qty: 0.75 }, { id: 'salad', qty: 1 }];
  const left = cap() - mealTotal(items).kcal;
  for (const count of [1, 2]) {
    const need = count * FOOD.roti.kcal - left;
    assert.ok(need > 0);
    const ways = waysFor({ food: FOOD.roti, qty: count, left, items, slot: 'lunch', day: today });
    assert.ok(ways.length >= 1 && ways.length <= 5, `${count}: ${ways.length}`);
    for (const way of ways) {
      const now = way.changes ? items.map((i) => ({ ...i, qty: way.changes.find((c) => c.id === i.id)?.to ?? i.qty })) : way.kind === 'out' ? items.filter((i) => i.id !== way.id) : items;
      const roti = { id: 'roti', qty: way.portion || count };
      const free = (way.gives || (way.give ? [way.give] : [])).reduce((sum, g) => sum + g.need, 0);
      assert.ok(now.every((i) => i.qty > 0));
      assert.ok(mealTotal([...now, roti]).kcal <= cap() + free + 2, `${way.kind} ${mealTotal([...now, roti]).kcal} of ${cap() + free}`);
    }
  }
  assert.ok(lessOf(items, 40).every((c) => c.to < c.from && c.to > 0));
  assert.ok(lessTogether(items, 150).every((c) => c.to < c.from && c.to > 0));
});

test('a smaller roti says its real weight and its real calories', () => {
  const small = smallRoti(FOOD.roti, 1, 70);
  assert.ok(small > 0 && small < 1 && FOOD.roti.kcal * small <= 71);
  assert.match(howMuch(FOOD.roti, small), /^1 small \(\d+ g\)$/);
  assert.match(howMuch(FOOD.roti, smallRoti(FOOD.roti, 2, 150)), /^2 small \(\d+ g each\)$/);
  assert.equal(smallRoti(FOOD.roti, 1, 10), 0);
  assert.deepEqual([howMuch(FOOD.roti, 1), howMuch(FOOD.roti, 3), rotiCount(1.25)], ['1 roti', '3 roti', 2]);
});

test('calories taken from a later meal keep the day the same', () => {
  begin();
  const caps = () => Object.fromEntries(slots.map((s) => [s, T.capOf(s, today)]));
  const before = caps();
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const [give] = T.givers('lunch', today, 90);
  assert.ok(give && give.slot !== 'lunch');
  T.takeFrom(today, 'lunch', give);
  const after = caps();
  assert.equal(sum(after), sum(before));
  assert.equal(after.lunch, before.lunch + 90);
  assert.equal(after[give.slot], before[give.slot] - 90);
  assert.deepEqual(slots.map((s) => T.capOf(s, addDays(today, 1))), Object.values(before), 'only this day changes');
  // Clearing the day gives the calories back.
  T.clearDay(today);
  assert.deepEqual(caps(), before);
});

test('a dish that does not fit comes with the recommended portion and with as much as fits', () => {
  begin();
  const items = [{ id: 'roti', qty: 1 }, { id: 'salad', qty: 1 }];
  const all = calories(FOOD.soyamatar, 0.5) + 48;
  const ways = waysFor({ food: FOOD.soyamatar, qty: 0.75, have: 0.5, left: 48, best: 0.5, items, slot: 'snack', day: today });
  const portion = (kind) => ways.find((w) => w.kind === kind)?.portion;
  assert.equal(portion('best'), 0.5);
  assert.ok(portion('small') > 0.5 && portion('small') < 0.75 && calories(FOOD.soyamatar, portion('small')) <= all + 1);
  // Without the usual portion, or when it is too big, only what fits is shown.
  assert.ok(waysFor({ food: FOOD.soyamatar, qty: 1, left: 100, best: 1, items, slot: 'snack', day: today }).filter((w) => w.portion).every((w) => calories(FOOD.soyamatar, w.portion) <= 101));
  // Food that is eaten already is not made smaller.
  assert.ok(waysFor({ food: FOOD.soyamatar, qty: 1, left: 100, best: 0.5, items, slot: 'snack', day: today, sure: true }).every((w) => !w.portion));
});

test('the portion that fits is one a person can serve, and never more than the calories', () => {
  begin();
  for (const food of Object.values(FOOD).filter((f) => f.kcal > 0)) for (const kcal of [20, 45, 90, 160]) {
    const qty = exactFit(food, 2, kcal);
    assert.ok(qty >= 0 && qty <= 2 && calories(food, qty) <= kcal + 2, `${food.id} ${qty} for ${kcal}`);
    if (qty) assert.doesNotMatch(howMuch(food, qty), /\d\.\d{2}|NaN|undefined/, `${food.id} ${howMuch(food, qty)}`);
  }
  assert.equal(howMuch(FOOD.soyamatar, 0.5 + 2 / 15), '½ bowl + 2 spoons');
  assert.equal(howMuch(FOOD.almonds, 0.7), '7 almonds');
  assert.deepEqual(lessOf([{ id: 'guava', qty: 1 }], 20), [{ id: 'guava', from: 1, to: 0.5 }]);
});

test('today a meal that comes before is never made smaller, on another day it may be', () => {
  begin();
  const tomorrow = addDays(today, 1);
  for (const day of [today, tomorrow]) T.saveRows('lunch', day, [{ id: 'toordal', qty: 1 }, { id: 'roti', qty: 2 }]);
  const slotsOf = (day, need = 40) => T.givers('snack', day, need).map((g) => g.slot);
  assert.ok(slotsOf(today).includes('dinner'));
  assert.ok(!T.givers('snack', today, 40).some((g) => ['breakfast', 'lunch'].includes(g.slot) && !g.over));
  assert.ok(slotsOf(tomorrow).includes('breakfast'));
  // What stayed over after eating is free also on this day.
  T.saveRows('breakfast', today, [{ id: 'apple', qty: 1 }]);
  assert.ok(T.givers('snack', today, 40).some((g) => g.slot === 'breakfast' && g.over));
  assert.ok(T.givers('dinner', today, 5000).length === 0);
});

test('calories that are not used go back to the meal they came from', () => {
  begin();
  const caps = () => Object.fromEntries(slots.map((s) => [s, T.capOf(s, today)]));
  const before = caps();
  const dinner = (need, loans) => T.givers('snack', today, need, loans).find((g) => g.slot === 'dinner');
  T.lend(today, 'snack', T.withLoan([], dinner(40)));
  assert.deepEqual([T.capOf('snack', today), T.capOf('dinner', today)], [before.snack + 40, before.dinner - 40]);
  assert.deepEqual(T.loansOf('snack', today), [{ slot: 'dinner', need: 40 }]);
  // Only a part is needed: the rest goes back in tens.
  const almonds = (kcal) => T.saveRows('snack', today, [{ id: 'almonds', qty: kcal / FOOD.almonds.kcal }]);
  almonds(before.snack + 15);
  T.giveBack('snack', today);
  assert.deepEqual([T.capOf('snack', today), T.capOf('dinner', today)], [before.snack + 20, before.dinner - 20]);
  // A smaller amount later, or no food at all, gives back everything.
  T.lend(today, 'snack', T.withLoan(T.loansOf('snack', today), dinner(20)));
  assert.equal(T.capOf('dinner', today), before.dinner - 40);
  T.changeRow('snack', today, 0, 1);
  assert.deepEqual(caps(), before);
  T.lend(today, 'snack', T.withLoan([], dinner(30)));
  almonds(before.snack + 25);
  T.removeRow('snack', today, 0);
  assert.deepEqual(caps(), before);
  // The day never changes, also when two meals give.
  T.lend(today, 'lunch', [{ slot: 'snack', need: 10 }, { slot: 'dinner', need: 50 }]);
  assert.equal(slots.reduce((n, s) => n + T.capOf(s, today), 0), slots.reduce((n, s) => n + before[s], 0));
  T.giveBackAll();
  assert.deepEqual(caps(), before);
});

test('the meals have numbers, and before bed there is a choice that fits', () => {
  begin();
  assert.deepEqual(['morning', 'breakfast', 'lunch', 'snack', 'dinner', 'bed'].map(T.mealNo), [1, 2, 3, 4, 5, 6]);
  const ideas = T.forNight();
  assert.ok(ideas.length >= 6);
  assert.ok(ideas.every((s) => s.kcal <= T.capOf('bed', today) + 1 && s.items.every((i) => FOOD[i.id] && i.qty > 0)));
  T.addNight(ideas[1].items, [today]);
  assert.deepEqual(ids('bed', today), ideas[1].items.map((i) => i.id));
  begin({ diet: 'vegan' });
  assert.ok(T.forNight().every((s) => s.items.every((i) => !FOOD[i.id].flags.includes('milk'))));
});

test('every feeling on the Period page has buttons that exist', async () => {
  const { BODY_CARE, MOOD_CARE, CRAVE_CARE } = await import('../web/js/cyclecare.js');
  const { readFileSync } = await import('node:fs');
  const names = (file, table) => { const text = readFileSync(new URL(`../web/js/${file}`, import.meta.url), 'utf8'); const part = text.slice(text.indexOf(`const ${table} = {`)); return [...part.slice(0, part.indexOf('\n};')).matchAll(/^ {2}(\w+): \[/gm)].map((m) => m[1]); };
  const have = [...names('calm.js', 'COMFORT'), ...names('play.js', 'GAMES')];
  assert.deepEqual(have, ['yoga', 'breathe', 'warm', 'rain', 'adventure', 'commando', 'crate', 'jump']);
  for (const [name, care] of [BODY_CARE, MOOD_CARE, CRAVE_CARE].flatMap((x) => Object.entries(x))) for (const id of care.ease || []) assert.ok(have.includes(id), `${name}: ${id}`);
});
