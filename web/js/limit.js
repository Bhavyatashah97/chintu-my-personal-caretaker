// Every meal has fixed calories, and so has the day. When a food does not fit, the app shows a few ways to make room, and the person picks one.
import * as S from './store.js';
import * as T from './state.js';
import { askNow } from './leftover.js';
import { h, icon, button, iconButton, sheet, nice, pic, howMuch, calBar } from './ui.js';
import { SLOTS, PARTS, lessOf, lessTogether, exactFit, rotiCount, isRoti, fitsIn } from './mealplan.js';
import { addUp, scaled, calories, MORNING_DRINKS } from './foods.js';

export const kcalOf = (list) => addUp(list.map(({ food, qty }) => scaled(food, qty))).kcal;
const plain = (food) => food.name.replace(/^Cooked r/, 'R').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

// The ways to fit `qty` of a food in a meal where `left` calories are free. The person has `have` of it already, and `best` is the usual portion.
// `items` are the other foods of the meal that are not eaten yet. `loans` are calories this meal has from other meals.
// `sure` is for food that is eaten already, so a smaller amount is no help.
export function waysFor({ food, qty, have = 0, left, items, slot, day, best = 0, loans = T.loansOf(slot, day), sure = false }) {
  const foods = T.allFoods();
  const all = calories(food, have) + left;
  const need = calories(food, qty) - all;
  const ways = [];
  if (!sure) {
    const good = best > 0 ? fitsIn(food, best, all) : 0;
    if (good && good < qty) ways.push({ kind: 'best', portion: good });
    const most = exactFit(food, qty, all);
    if (most > have && most < qty && most !== good) ways.push({ kind: 'small', portion: most });
  }
  const less = lessOf(items, need, foods).slice(0, 2).map((change) => ({ kind: 'less', changes: [change] }));
  if (!less.length && items.length > 1) { const changes = lessTogether(items, need, foods); if (changes.length) less.push({ kind: 'less', changes }); }
  ways.push(...less);
  const round = Math.ceil(need / 10) * 10; // 290 to 250 reads better than 290 to 251
  const from = T.givers(slot, day, round, loans);
  ways.push(...(from.length ? from : T.givers(slot, day, need, loans)).slice(0, ways.length > 3 ? 1 : 2).map((give) => ({ kind: 'meal', give })));
  if (ways.length < 2) ways.push(...bothWays(items, need, foods, slot, day, loans, ways).slice(0, ways.length ? 1 : 2));
  // First of all: the next meal has that much less
  ways.sort((a, b) => (b.kind === 'meal') - (a.kind === 'meal'));
  if (!ways.length) ways.push(...items.filter((i) => foods[i.id] && calories(foods[i.id], i.qty) >= need).sort((x, y) => calories(foods[x.id], x.qty) - calories(foods[y.id], y.qty)).slice(0, 2).map((i) => ({ kind: 'out', id: i.id, qty: i.qty })));
  return ways;
}

// When one thing alone is not enough: a little less of a dish and some calories from another meal, or something from two meals.
function bothWays(items, need, foods, slot, day, loans, known) {
  // No help in eating as little of a dish as another way asks for, and giving something up on top
  const worse = (c) => known.some((way) => way.changes?.some((x) => x.id === c.id && x.to >= c.to));
  const ways = [];
  const half = need / 2;
  const parts = Array.from({ length: Math.floor((need - 1) / 10) }, (_, i) => (i + 1) * 10).sort((a, b) => Math.abs(a - half) - Math.abs(b - half));
  for (const part of parts) {
    const [give] = T.givers(slot, day, part, loans);
    if (!give) continue;
    const one = lessOf(items, need - part, foods)[0];
    const changes = one ? [one] : lessTogether(items, need - part, foods);
    if (changes.length && !changes.some(worse)) { ways.push({ kind: 'both', changes, gives: [give] }); break; }
  }
  for (const part of parts) {
    const [first] = T.givers(slot, day, part, loans);
    const second = first && T.givers(slot, day, Math.ceil((need - part) / 10) * 10, T.withLoan(loans, first)).find((g) => g.slot !== first.slot);
    if (second) { ways.push({ kind: 'both', changes: [], gives: [first, second] }); break; }
  }
  return ways;
}

// One way as a picture with "before, after".
function wayTile(way, food, have, act) {
  const foods = T.allFoods();
  const change = (from, to, name) => h('span', { class: 'from-to' }, name && h('i', {}, name), h('s', {}, from), icon('next'), h('b', {}, to));
  const [art, title, ...rows] = {
    both: () => [[...way.changes.map((c) => pic(foods[c.id], 'l')), ...way.gives.map((g) => pic(SLOTS[g.slot].icon, 'l'))].slice(0, 2), 'A little from each',
      ...way.changes.map((c) => change(howMuch(foods[c.id], c.from), howMuch(foods[c.id], c.to), foods[c.id].name)),
      ...way.gives.map((g) => (g.change ? change(howMuch(foods[g.change.id], g.change.from), howMuch(foods[g.change.id], g.change.to), `${foods[g.change.id].name} at ${SLOTS[g.slot].name.toLowerCase()}`) : g.over ? h('span', { class: 'from-to' }, h('i', {}, SLOTS[g.slot].name), h('b', {}, `${nice(g.need)} cal left over`)) : change(nice(g.from), `${nice(g.to)} cal`, SLOTS[g.slot].name)))],
    less: () => [way.changes.map((c) => pic(foods[c.id], 'l')), way.changes.length > 1 ? 'A little less of each' : `Less ${plain(foods[way.changes[0].id])}`, ...way.changes.map((c) => change(howMuch(foods[c.id], c.from), howMuch(foods[c.id], c.to), way.changes.length > 1 && foods[c.id].name))],
    best: () => [pic(food, 'l'), 'Recommended portion', h('span', { class: 'from-to' }, h('b', {}, howMuch(food, way.portion)))],
    small: () => [pic(food, 'l tiny'), isRoti(food) ? (rotiCount(way.portion) > 1 ? 'Make them smaller' : 'Make it smaller') : 'As much as fits', h('span', { class: 'from-to' }, h('b', {}, howMuch(food, way.portion)))],
    meal: () => { const { slot, from, to, over, change: c } = way.give; const name = SLOTS[slot].name;
      return c ? [[pic(SLOTS[slot].icon, 'l'), pic(foods[c.id], 'l')], `Less ${plain(foods[c.id])} at ${name.toLowerCase()}`, change(howMuch(foods[c.id], c.from), howMuch(foods[c.id], c.to))]
        : [pic(SLOTS[slot].icon, 'l'), over ? `Left over from ${name.toLowerCase()}` : `Take from ${name.toLowerCase()}`, over ? h('span', { class: 'from-to' }, h('b', {}, `${nice(way.give.need)} cal`)) : change(nice(from), `${nice(to)} cal`)]; },
    out: () => [pic(foods[way.id], 'l'), `No ${plain(foods[way.id])}`, h('span', { class: 'from-to' }, h('b', {}, `${nice(calories(foods[way.id], way.qty))} cal free`))],
  }[way.kind]();
  return h('button', { type: 'button', class: 'way', 'data-way': way.kind, onclick: act }, h('span', { class: 'way-art' }, art), h('span', { class: 'grow' }, h('b', {}, title), rows), h('span', { class: 'go' }, icon('right')));
}

// The person picks how to make room. `done` gets the way. Without any way it gives false.
export function openRoom(wish, done) {
  const { food, qty, have = 0, left, sure } = wish;
  const ways = waysFor(wish);
  if (!ways.length) return false;
  const need = calories(food, qty) - calories(food, have) - left;
  sheet(food.name.replace(/^Cooked r/, 'R'), ({ close }) => [
    h('div', { class: 'way-top' }, pic(food, 'xl'), h('p', {}, h('b', {}, `${nice(need)} cal too much`), sure ? '. Pick one:' : ` for ${howMuch(food, qty)}. Pick one:`)),
    h('div', { class: 'ways' }, ways.map((way) => wayTile(way, food, have, () => { close(); done(way); }))),
  ], { color: 'room' });
  return true;
}
// Carries out a way in a meal that is saved already.
export function applyWay(way, slot, day) {
  const rows = () => T.mealOn(slot, day).rows;
  if (way.changes) { const { ai } = T.mealOn(slot, day); T.saveRows(slot, day, rows().map((r) => { const c = !r.rec && way.changes.find((x) => x.id === r.id); return c ? { ...r, qty: c.to } : r; }), ai); }
  if (way.kind === 'out') T.saveRows(slot, day, rows().filter((r) => r.rec || r.id !== way.id));
  const gives = way.gives || (way.give ? [way.give] : []);
  if (gives.length) T.lend(day, slot, gives.reduce((loans, give) => T.withLoan(loans, give), T.loansOf(slot, day))); // all at once, so what they gave before stays right
}

// What is in a full meal, with a delete button each, and the waiting food once it fits.
// `look` gives { title, left, max, items: [{ id, icon, name, note, kcal, remove }] } fresh every time.
export function openFull(look, wanted, add) {
  const need = kcalOf(wanted);
  sheet(look().title, ({ close, redraw }) => {
    const now = look();
    const fits = need <= now.left + 1;
    const names = wanted.map((w) => w.food.name).join(', ');
    return [
      calBar('full', now.max - now.left, now.max),
      h('p', {}, fits ? `Now it fits: ${names}.` : `${names} ${wanted.length > 1 ? 'need' : 'needs'} ${nice(need)} calories. ${now.items.length ? 'Take something away first.' : `Only ${nice(now.left)} are free, so take a smaller amount.`}`),
      h('div', { class: 'lines' }, now.items.map((i) => h('div', { class: 'line' }, pic(i), h('span', { class: 'grow' }, h('b', {}, i.name), h('small', {}, i.note)), h('b', { class: 'num' }, `${nice(i.kcal)} cal`), iconButton('trash', `Delete ${i.name}`, () => { i.remove(); redraw(); }, { class: 'bad' })))),
      button('Add now', () => { close(); add(); }, { kind: 'primary wide tall', icon: 'plus', disabled: !fits }),
    ];
  });
}

// The foods of the meal that is full
export const mealLook = (meal, day) => () => {
  const { left, max } = T.room(meal, day);
  return { title: `${PARTS[meal].name} is full`, left, max,
    items: T.mealOn(meal, day).rows.map((r, n) => ({ id: r.id, icon: r.data.icon, name: r.data.name, note: `${howMuch(r.data, r.qty)}${r.rec ? '' : ', not eaten yet'}`, kcal: r.data.kcal, remove: () => T.removeRow(meal, day, n) })) };
};

// A meal has more than its calories: something else changed, or more was eaten. The ways to put it right, for food that is eaten only from the other meals.
export function overWays(slot, day) {
  const over = T.overOf(slot, day);
  if (!over) return [];
  const meal = T.mealOn(slot, day);
  return waysFor({ food: { kcal: 0 }, qty: 0, left: T.capOf(slot, day) - meal.kcal, items: meal.left.map(({ id, qty }) => ({ id, qty })), slot, day, sure: true });
}
// He says how much, and the person picks what to do. Nothing changes without a tap.
export function openOver(slot, day) {
  const ways = overWays(slot, day);
  if (!ways.length) return;
  const [first] = T.mealOn(slot, day).rows;
  sheet(PARTS[slot].title, ({ close }) => [
    h('div', { class: 'way-top' }, pic(T.allFoods()[first.id] || 'thali', 'xl'), h('p', {}, h('b', {}, `${nice(T.overOf(slot, day))} cal over`), '. What shall we do?')),
    h('div', { class: 'ways' }, ways.map((way) => wayTile(way, null, 0, () => { close(); applyWay(way, slot, day); askNow(day); })))], { color: 'room' });
}
// Does something with the food of a day, and asks what the calories need then.
export function withCare(day, act) { act(); askNow(day); }

// What it takes to write down eaten food in a meal. Food that was planned for this meal is ticked. `add` puts it there, `wish` is there when it does not fit.
export function eatPlan(list, meal, day) {
  if (list.every(({ food }) => MORNING_DRINKS.includes(food.id))) meal = 'morning';
  // The same food was planned, so its place is free: which rows that are
  const taken = (rows) => list.reduce((all, { food }) => { const at = rows.findIndex((r, n) => !r.rec && food.id && r.id === food.id && !all.includes(n)); return at < 0 ? all : [...all, at]; }, []);
  const planned = (rows) => { const at = taken(rows); return (r) => at.includes(rows.indexOf(r)); };
  // A skipped meal that is eaten after all: what is eaten takes the place of its plan
  const back = () => { if (T.isSkipped(meal, day)) { T.skip(meal, day, false); T.saveRows(meal, day, []); } };
  const add = (foods = list) => S.together(() => {
    back();
    const { rows } = T.mealOn(meal, day);
    for (const { food, qty } of foods) {
      const row = { id: food.id, qty, rec: T.logFood(food, qty, meal, day) };
      const at = rows.findIndex((r) => !r.rec && food.id && r.id === food.id);
      if (at < 0) rows.push(row); else rows[at] = row;
    }
    T.saveRows(meal, day, rows);
    T.giveBack(meal, day);
  });
  const left = () => (T.limited() && meal !== 'morning' ? T.capBack(meal, day) - T.mealOn(meal, day).kcal + T.mealOn(meal, day).rows.filter((r, n, rows) => planned(rows)(r)).reduce((n, r) => n + r.data.kcal, 0) : Infinity);
  const need = kcalOf(list);
  if (need <= left() + 1) return { add };
  const one = list.length === 1;
  const food = one ? list[0].food : { ...list[0].food, name: list.map((x) => x.food.name).join(', '), kcal: need };
  const { rows: now } = T.mealOn(meal, day);
  const items = now.filter((r) => !r.rec && !planned(now)(r)).map(({ id, qty }) => ({ id, qty }));
  const wish = { food, qty: one ? list[0].qty : 1, left: left(), items, slot: meal, day, sure: !one };
  const use = (way) => {
    const foods = way.portion ? [{ food, qty: way.portion }] : list;
    S.together(() => { back(); applyWay(way, meal, day); add(foods); });
    return foods;
  };
  const look = () => { const now = mealLook(meal, day)(); const { rows } = T.mealOn(meal, day); return { ...now, left: left(), items: now.items.filter((_, n) => !planned(rows)(rows[n])) }; };
  return { add, wish, use, look };
}
// The only way food is written down as eaten without a tick in the list.
// No meal goes above its calories: when the food does not fit, the person first picks where the calories come from. `done` gets what was really added.
export function addFoods(list, meal, day = S.today(), { done } = {}) {
  if (!list.length) return false;
  const { add, wish, use, look } = eatPlan(list, meal, day);
  const end = (foods) => { done?.(foods); askNow(day); return true; };
  if (!wish) { add(); return end(list); }
  if (!openRoom(wish, (way) => end(use(way)))) openFull(look, list, () => { add(); end(list); });
  return false;
}
