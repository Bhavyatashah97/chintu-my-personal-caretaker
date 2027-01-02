// Food: what to eat on each day, to plan, tick and copy. The whole week and the recipes open from here.
import * as S from './store.js';
import * as T from './state.js';
import { h, howMuch, weighs, rawCooked, icon, button, stepper, sheet, segment, vegMark, chip, nice, pic, rowPic, picStack, dateText, band, page, pickRow, days, weekNav, bar, count, factBoxes, tickBox, askHelper, dishTile, party, tools, fold, openFold, openSources } from './ui.js';
import { SOURCES } from './health.js';
import { DINNER_MAX, SLOTS, PARTS, recipesFor } from './mealplan.js';
import { INGREDIENTS, MORNING_DRINKS, scaled, calories, isNonVeg, recipeFor, oilFor, freshNote, cookable } from './foods.js';
import { openMeal, amountStepper, riceIn, usualFor } from './dishes.js';
import { addFoods, openRoom, openFull, mealLook, applyWay, openOver, overWays, withCare } from './limit.js';
import { HOME, homeAmount } from './homerecipes.js';
import { openAvoid } from './avoid.js';
import { ENOUGH, askNow, canUse, openDinnerLeft, openLeft } from './leftover.js';
import { canMove, openMove, skipMeal } from './skipmeal.js';
import { cheatRow, openCheat } from './cheat.js';
import { previewTab } from './planner.js';
import { shoppingPage } from './shopping.js';
import { making } from './making.js';
import { NAME } from './helper.js';
import { DAYS } from './exercises.js';
import { addDays } from './cycle.js';

const sides = () => [['veg', 'Veg', vegMark('v')], ['nonveg', 'Non-veg', vegMark('n')]];
let side = 'veg';

const ofSide = (list) => (T.twoSides() ? list.filter((f) => isNonVeg(f) === (side === 'nonveg')) : list);
const sideSwitch = (pick) => (T.twoSides() ? segment(sides(), side, (id) => { side = id; pick(); }, 'Veg or non-veg') : null);
// The green mark says nothing new to someone who eats only veg
const mark = (food) => T.twoSides() || food.type !== 'v';

// How much of one food, before it is written down
function amount(food, label, act) {
  let qty = 1;
  sheet(food.name, ({ close }) => {
    const info = h('div', {});
    const show = () => info.replaceChildren(...[rawCooked(food, qty), factBoxes(scaled(food, qty))].filter(Boolean));
    show();
    return [h('div', { class: 'center' }, pic(food, 'xxl')), stepper(qty, (v) => { qty = v; show(); }, { min: 0.5, max: 20, step: 0.5, label: 'Amount', text: (v) => howMuch(food, v) }), info,
      button(label, () => { act(qty); close(); }, { kind: 'primary wide tall', icon: 'check' }), cookable(food) && button(['glass', 'cup'].includes(food.unit) ? 'How to make it' : 'How to cook it', () => openRecipe(food), { kind: 'wide', icon: 'book' })];
  });
}

export function openRecipe(food) {
  const p = T.profile();
  const home = food.cook && HOME[food.id];
  let people = home ? home.start : 1;
  let eaten = false;
  const drink = ['glass', 'cup'].includes(food.unit);
  sheet(food.name, ({ redraw, close }) => {
    const r = home ? { ing: [], spice: '' } : recipeFor(food, p);
    const oil = oilFor(food, people);
    return [
      h('div', { class: 'recipe-top' }, pic(food, 'xxl'), h('div', { class: 'facts three' }, [['fire', nice(food.kcal), 'cal'], ['bolt', `${Math.round(food.protein)} g`, 'protein'], ['timer', food.mins, 'min']].map(([sign, n, what]) => h('div', { class: sign }, icon(sign, 'fill'), h('b', {}, String(n)), h('small', {}, what))))),
      h('section', { class: 'card' }, h('header', {}, h('h2', {}, home ? 'You need' : food.need ? `For 1 ${food.unit}` : drink ? 'You need' : 'Raw, before cooking'), !food.need && stepper(people, (v) => { people = v; redraw(); }, home ? { min: 1, max: 40, label: 'How many', text: (v) => howMuch(food, v) } : { min: 1, max: 10, unit: people === 1 ? 'person' : 'people', label: 'People' })),
        h('ul', { class: 'list' }, home && home.need.map((n) => h('li', {}, h('span', { class: 'grow' }, n[0]), h('b', {}, homeAmount(n, people)))), food.need?.map(([what, much]) => h('li', {}, h('span', { class: 'grow' }, what), h('b', {}, much))), r.ing.map(([key, grams]) => h('li', {}, h('span', { class: 'grow' }, INGREDIENTS[key][0]), h('b', {}, key === 'egg' ? `${(grams / 50) * people}` : `${nice(grams * people)} ${['milk'].includes(key) ? 'ml' : 'g'}`))), r.spice && h('li', { class: 'muted' }, r.spice)),
        !drink && !home && h('p', { class: 'note oil' }, icon('water', 'fill'), h('span', { class: 'grow' }, oil ? [h('b', {}, oil.text.replace(/^./, (c) => c.toUpperCase())), ` (${nice(oil.grams)} g). Measure it with a spoon.`] : h('b', {}, 'No oil needed')))),
      food.tip && h('p', { class: 'note heed' }, food.tip),
      r.note && h('p', { class: 'note' }, r.note),
      h('section', { class: 'card' }, h('header', {}, h('h2', {}, drink ? 'How to make it' : 'How to cook')), h('ol', { class: 'steps' }, food.steps.map((s) => h('li', {}, s))), freshNote(food) && h('small', {}, freshNote(food))),
      eaten && h('p', { class: 'ok', role: 'status' }, icon('check'), 'In your food today'),
      h('div', { class: 'foot pair' }, button('I do not want this', () => { T.saveDislikes([...(p.dislikes || []), food.id]); close(); }, { icon: 'no', kind: 'danger' }),
        button(drink ? 'I had this' : 'I ate this', () => amount(food, 'Add', (qty) => addFoods([{ food, qty }], T.mealNow(), S.today(), { done: () => { eaten = true; redraw(); } })), { kind: 'primary', icon: 'check' })),
    ];
  }, { full: true, hint: `${`1 ${food.unit}`.replace(/1 (\d)/, '$1')}${weighs(food, 1) && `, ${weighs(food, 1).replace(/^Raw.*?, /, '')}`}` });
}

// Detox water, before breakfast. It has almost no calories, so it can be added on a full day too.
function openDrinks(day) {
  let span = 1;
  const now = T.mealOn('morning', day).left[0]?.id;
  sheet(PARTS.morning.title, ({ redraw, close }) => [
    segment([[1, day === S.today() ? 'Today' : dateText(day, { weekday: 'long' })], [7, '7 days']], span, (n) => { span = n; redraw(); }, 'For how long'),
    h('section', { class: 'card choose-menu' }, h('div', { class: 'serves' }, T.drinksFor().map((id) => T.allFoods()[id]).map((f) => dishTile(f, { on: f.id === now, look: cookable(f) && (() => openRecipe(f)), small: f.recipe ? `1 warm ${f.unit}` : `1 fresh ${f.unit}, ${nice(f.kcal)} cal`, act: () => { close(); T.addDrink(f.id, T.datesFrom(day, span)); askNow(day); } })))),
    h('p', { class: 'muted center small' }, 'It helps you drink more water. No drink can clean the body or burn fat.'),
  ], { full: true, hint: `Meal ${T.mealNo('morning')}, one glass before breakfast` });
}

// Before bed: a few small things that are kind to the sleep, one tap for one of them.
function openNight(day) {
  let span = 1;
  const now = T.mealOn('bed', day).left;
  const same = (items) => now.length === items.length && items.every((i) => now.some((r) => r.id === i.id));
  sheet(PARTS.bed.title, ({ redraw, close }) => [
    segment([[1, day === S.today() ? 'Tonight' : dateText(day, { weekday: 'long' })], [7, '7 nights']], span, (n) => { span = n; redraw(); }, 'For how long'),
    h('section', { class: 'card choose-menu' }, h('div', { class: 'serves nights' }, T.forNight().map((s) => { const foods = s.items.map((i) => T.allFoods()[i.id]);
      return dishTile({ ...foods[0], name: s.name }, { on: same(s.items), art: picStack(foods), small: `${nice(s.kcal)} cal`, extra: h('small', { class: 'why' }, s.why), act: () => { close(); T.addNight(s.items, T.datesFrom(day, span)); askNow(day); } }); }))),
    now.length > 0 && button('Take away', () => { close(); T.saveRows('bed', day, T.mealOn('bed', day).rows.filter((r) => r.rec)); }, { icon: 'trash', kind: 'wide' }),
    h('p', { class: 'muted center small' }, 'Best about 1 hour before bed. Then brush your teeth. No food works like a sleeping pill.'),
  ], { full: true, hint: `Meal ${T.mealNo('bed')}, small and light` });
}

// One food of a meal: change the amount, see the recipe, or delete it.
function openItem(slot, day, index) {
  const row = T.mealOn(slot, day).rows[index];
  const food = T.allFoods()[row.id];
  let { qty } = row;
  sheet(row.data.name, ({ close }) => {
    const body = h('div', { class: 'stack' });
    const draw = () => {
      const oil = oilFor(food, qty);
      body.replaceChildren(...[food && h('div', { class: 'big-amount' }, amountStepper(food, qty, (v) => { qty = v; draw(); }), riceIn(food, draw)), food && rawCooked(food, qty), factBoxes(food ? scaled(food, qty) : row.data),
        oil && h('p', { class: 'note oil' }, icon('water', 'fill'), h('span', { class: 'grow' }, `${oil.text} (${nice(oil.grams)} g) to cook this much`))].filter(Boolean));
    };
    draw();
    // More than fits: the person picks how to make room. Then `after` runs.
    const save = (after) => {
      close();
      const put = (n) => { T.changeRow(slot, day, T.mealOn(slot, day).rows.findIndex((r) => (row.rec ? r.rec?.id === row.rec.id : !r.rec && r.id === row.id)), n); after?.(); askNow(day); };
      const left = T.limited() && slot !== 'morning' ? T.capOf(slot, day) - T.mealOn(slot, day).kcal : Infinity;
      if (qty === row.qty) { after?.(); askNow(day); return; }
      if (qty < row.qty || calories(food, qty) - row.data.kcal <= left + 1) { put(qty); return; }
      const others = T.mealOn(slot, day).left.filter((r) => r.id !== row.id).map((r) => ({ id: r.id, qty: r.qty }));
      if (!openRoom({ food, qty, have: row.qty, best: SLOTS[slot] ? usualFor(slot, day)(food) : 0, left, items: others, slot, day }, (way) => { applyWay(way, slot, day); put(way.portion || qty); })) {
        const mine = (r) => (row.rec ? r.rec?.id === row.rec.id : !r.rec && r.id === row.id);
        openFull(() => { const look = mealLook(slot, day)(); return { ...look, left: T.capOf(slot, day) - T.mealOn(slot, day).kcal + row.data.kcal, items: look.items.filter((_, n) => !mine(T.mealOn(slot, day).rows[n])) }; }, [{ food, qty }], () => put(qty));
      }
    };
    const eat = () => { const at = T.mealOn(slot, day).rows.findIndex((r) => (row.rec ? r.rec?.id === row.rec.id : !r.rec && r.id === row.id)); T.tick(slot, day, at); };
    const drink = slot === 'morning';
    return [h('div', { class: 'center' }, rowPic(row, 'xxl')), body,
      food?.tip && h('p', { class: 'note heed' }, food.tip),
      food && button('Save', () => save(), { kind: 'primary wide tall', icon: 'check' }),
      food && day <= S.today() && button(row.rec ? (drink ? 'I did not drink this' : 'I did not eat this') : drink ? 'I drank this' : 'I ate only this', () => save(eat), { kind: 'wide', icon: row.rec ? 'x' : 'check' }),
      h('div', { class: 'row pair' }, cookable(food) && button(drink || ['glass', 'cup'].includes(food.unit) ? 'How to make' : 'How to cook', () => openRecipe(food), { icon: 'book' }), button('Take it away', () => { close(); T.removeRow(slot, day, index); askNow(day); }, { icon: 'trash', kind: 'danger' }))];
  });
}

// "21 to 27 December"
export const weekText = (dates) => `${dateText(dates[0], { day: 'numeric', ...(dates[0].slice(5, 7) !== dates[6].slice(5, 7) && { month: 'short' }) })} to ${dateText(dates[6], { day: 'numeric', month: dates[0].slice(5, 7) === dates[6].slice(5, 7) ? 'long' : 'short' })}`;
const longDay = (day) => dateText(day, { weekday: 'long' });

// Meals that have more calories here than they can have on the other days
export const notCopied = (out) => sheet('Not copied', ({ close }) => [
  h('p', { class: 'center' }, 'These meals have more calories than they can have there. Pick their food on that day.'),
  h('div', { class: 'lines' }, Object.entries(Object.groupBy(out, (x) => x.slot)).map(([slot, list]) => h('div', { class: 'line' }, pic(PARTS[slot].icon), h('span', { class: 'grow' }, h('b', {}, PARTS[slot].name), h('small', {}, list.length > 3 ? `${list.length} days` : list.map((x) => dateText(x.day, { weekday: 'short', day: 'numeric', month: 'short' })).join(', ')))))),
  button('Okay', close, { kind: 'primary wide' })]);
// Copy the food of this date to other days: which meals, which days, for how long.
function openRepeat(day) {
  const full = Object.keys(PARTS).filter((slot) => T.mealOn(slot, day).rows.length);
  let slots = [...full];
  const picked = [];
  let weeks = 1;
  const flip = (list, x) => { if (list.includes(x)) list.splice(list.indexOf(x), 1); else list.push(x); };
  sheet('Copy this day', ({ redraw, close }) => {
    const dates = T.repeatDates(day, picked, weeks);
    const names = [...picked].sort((a, b) => a - b).map((d) => DAYS[d]).join(', ');
    const show = (d) => dateText(d, { weekday: 'short', day: 'numeric', month: 'short' });
    const text = !picked.length ? 'Pick the days' : !slots.length ? 'Pick a meal' : weeks === 0 ? `Every ${picked.length === 7 ? 'day' : names}, until you stop it`
      : dates.length > 4 ? `${dates.length} days, from ${show(dates[0])} to ${show(dates.at(-1))}` : dates.map(show).join(' and ');
    return [
      h('section', { class: 'stack' }, h('h2', {}, 'What to copy?'), h('div', { class: 'choices two' }, full.map((slot) => pickRow({ on: slots.includes(slot), art: pic(PARTS[slot].icon), title: PARTS[slot].name, onclick: () => { flip(slots, slot); redraw(); } })))),
      h('section', { class: 'stack' }, h('div', { class: 'row between' }, h('h2', {}, 'On which days?'), button(picked.length === 7 ? 'None' : 'All days', () => { const all = picked.length === 7; picked.splice(0, 7, ...(all ? [] : [0, 1, 2, 3, 4, 5, 6])); redraw(); }, { kind: 'small', icon: picked.length === 7 ? 'x' : 'check' })),
        days(DAYS.map((d, i) => ({ top: d, on: picked.includes(i), onclick: () => { flip(picked, i); redraw(); } })), true)),
      h('section', { class: 'stack' }, h('h2', {}, 'For how long?'), h('div', { class: 'chips grid2' }, [[1, 'Only once'], [2, '2 weeks'], [4, '4 weeks'], [0, 'Always']].map(([w, name]) => chip(name, weeks === w, () => { weeks = w; redraw(); })))),
      h('div', { class: 'foot stack' }, h('p', { class: 'center', role: 'status' }, h('b', {}, text)), 
        button('Copy the food', () => { const { out } = T.repeatFood(day, slots, picked, weeks); close(); if (out.length) notCopied(out); }, { kind: 'primary wide tall', icon: 'copy', disabled: !picked.length || !slots.length || (weeks > 0 && !dates.length) })),
    ];
  }, { full: true, hint: dateText(day, { weekday: 'long', day: 'numeric', month: 'long' }) });
}

const makeButton = (day, label = `Ask ${NAME} to make my diet`, kind = 'wide tall') => askHelper(() => askDiet(day), kind, label, { 'aria-label': `Ask ${NAME} to make my diet` });
// The helper makes the diet: only for one day, for a week or for a month.
const SPANS = [[1, 'day'], [7, 'week'], [30, 'month']];
export function askDiet(day = S.today()) {
  const from = day < S.today() ? S.today() : day;
  const dayName = from === S.today() ? 'Today' : longDay(from);
  let span = 1;
  let keep = true;
  sheet(`${NAME} makes my diet`, ({ redraw, close }) => {
    const dates = T.datesFrom(from, span);
    const own = dates.some((d) => Object.keys(PARTS).some((slot) => T.isOwn(slot, d)));
    const no = (T.profile().dislikes || []).length;
    const dots = span === 1 ? Object.values(SLOTS).map((s) => s.name[0]) : span === 7 ? dates.map((d) => DAYS[T.weekday(d)][0]) : ['1', '2', '3', '4', '5'];
    const go = () => { close(); T.ui.day = from; making(`Making your ${SPANS.find(([n]) => n === span)[1]}`, dots, () => { T.fillDates(dates, { keep }); T.ui.go('food'); T.ui.day = from; T.ui.draw(); if (span === 1) askNow(from, 1100); }); T.ui.draw(); };
    return [
      h('div', { class: 'tiles spans', style: '--n:3', role: 'group', 'aria-label': 'For how long' }, SPANS.map(([n, name]) => h('button', { type: 'button', class: `tile span-${n} ${span === n ? 'on' : ''}`, 'aria-pressed': String(span === n), onclick: () => { span = n; redraw(); } },
        h('span', { class: 'span-days', 'aria-hidden': 'true' }, Array.from({ length: n }, () => h('i', {}))), h('b', {}, n === 1 ? dayName : `1 ${name}`), tickBox()))),
      own && h('div', { class: 'card' }, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: keep, onchange: (e) => { keep = e.target.checked; } }), h('span', {}, 'Keep the food I picked'))),
      button(no ? `Food I do not want (${no})` : 'Food I do not want', () => openAvoid({ after: redraw }), { icon: 'no', kind: 'wide' }),
      button('Make my diet', go, { kind: 'ai wide tall' }),
    ];
  });
}

// ---------- cards ----------
// Pictures of the food in a meal, lying together
const plate = (rows) => { const list = rows.length ? rows.slice(0, 3) : null; return h('div', { class: `plate n${list ? list.length : 1}`, 'aria-hidden': 'true' }, list ? list.map((r) => rowPic(r)) : pic('thali')); };
const names = (rows) => { const list = rows.slice(0, 3).map((r, i) => (i ? r.data.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) : r.data.name)); return `${list.join(', ')}${rows.length > 3 ? ` + ${rows.length - 3}` : ''}`; };
const okLine = (text) => h('p', { class: 'ok' }, h('span', { class: 'okmark' }, icon('check')), text);
// "I ate this" lets the person see that it is done
const eat = (slot, day) => (e) => { const card = e.currentTarget.closest('.card'); party(card); T.tickAll(slot, day); askNow(day, 1300); };

// What stands in an empty card
const SHOW = { morning: 'lemonwater', breakfast: 'pohabowl', lunch: 'thali', snack: 'makhana', dinner: 'khichdi', bed: 'haldimilk' };
const ATE = { morning: ['I drank this', 'You drank this'], bed: ['I had this', 'You had this'] };
const ate = (slot) => ATE[slot] || ['I ate this', 'You ate this'];
// After food was saved, its card is open, so "I ate this" and "Skip" are seen at once.
const pick = (slot, day) => () => { if (day <= S.today()) openFold(`meal:${slot}`); return choose(slot, day); };
const choose = (slot, day) => (T.isCheat(slot, day) && day >= S.today() ? openCheat({ day, slot }) : slot === 'morning' ? openDrinks(day) : slot === 'bed' ? openNight(day) : openMeal(slot, day));
const pickName = (slot, day) => (day < S.today() ? 'Add' : 'Choose');
const canPick = (slot) => (slot === 'bed' ? T.forNight().length > 0 : slot !== 'morning' || T.drinksFor().length > 0);

// The food of today on Home. It only invites: everything about food is on the Food page.
export function foodCard(slot, day, act) {
  const meals = Object.keys(PARTS).filter((s) => canPick(s) || T.mealOn(s, day).rows.length).map((s) => ({ slot: s, ...T.mealOn(s, day) }));
  const off = meals.some((m) => m.skipped);
  const any = off || meals.some((m) => m.rows.length);
  const { rows, left } = T.mealOn(slot, day);
  const done = any && meals.every((m) => !m.left.length) && !left.length && slot === 'dinner';
  const [title, small] = done ? [off ? 'Done for today' : 'You ate well today', 'See your whole day'] : rows.length && left.length ? [PARTS[slot].title, names(rows)] : any ? ['What comes next?', `${PARTS[slot].title} is still open`] : ['What will you eat today?', `${meals.length} yummy meals`];
  return h('button', { type: 'button', class: 'card explore food-card', onclick: act }, rows.length ? plate(rows) : h('div', { class: 'plate n1', 'aria-hidden': 'true' }, pic('thali')),
    ...inviting('food', 'Food', title, small));
}
// The words of a card that opens a page: the name and sign from the menu, one line that invites, one small line
export const inviting = (sign, name, title, small) => [h('span', { class: 'where' }, icon(sign), name), h('b', { class: 'title' }, title), h('small', {}, small), h('span', { class: 'to-page' }, sign === 'food' ? 'See my food' : 'See my workout', icon('right'))];

// One food with its amount. The tick shows when only a part of the meal is eaten.
const foodLine = (slot, day, r, n, some) => h('button', { type: 'button', class: 'line', 'aria-label': `Change ${r.data.name}, ${howMuch(r.data, r.qty)}, ${nice(r.data.kcal)} cal`, onclick: () => openItem(slot, day, n) },
  rowPic(r), h('span', { class: 'grow' }, h('b', {}, r.data.name), h('small', {}, howMuch(r.data, r.qty))), r.rec && some && h('span', { class: 'okmark', title: 'Eaten' }, icon('check')), h('span', { class: 'num' }, `${nice(r.data.kcal)} cal`));

// One of the six meals of a day. An empty one waits for the person.
function mealCard(slot, day) {
  const meal = T.mealOn(slot, day);
  const name = T.isCheat(slot, day) ? 'Cheat meal' : PARTS[slot].title;
  const cap = slot === 'morning' ? 0 : T.capOf(slot, day);
  const over = T.overOf(slot, day);
  const got = T.gotFrom(slot, day);
  const plus = got.length > 0 && h('span', { class: 'pill good got' }, `+${nice(got.reduce((n, [, kcal]) => n + kcal, 0))} from ${got.map(([from]) => SLOTS[from].name.toLowerCase()).join(', ')}`);
  if (meal.skipped) return h('section', { class: 'card six empty skipped', 'data-slot': slot }, rowPic(meal.planned[0]), h('span', { class: 'six-name' }, h('b', {}, name), h('small', {}, T.freeOf(slot, day) >= T.FULL && !canMove(slot, day) ? `Skipped, ${nice(T.freeOf(slot, day))} cal not used` : 'Skipped')),
    canMove(slot, day) && button(`Use ${nice(T.freeOf(slot, day))} cal`, () => openMove(slot, day), { kind: 'small primary' }), button('Undo', () => withCare(day, () => T.skip(slot, day, false)), { kind: 'small', icon: 'undo', 'aria-label': `${name} is not skipped` }));
  const spare = slot === 'dinner' && !T.isCheat(slot, day) ? T.dinnerExtra(day) : 0;
  if (!meal.rows.length) {
    if (!canPick(slot)) return null;
    return h('button', { type: 'button', class: 'card six empty', 'data-slot': slot, 'aria-label': `Meal ${T.mealNo(slot)}, ${name}, ${pickName(slot, day).toLowerCase()}`, onclick: pick(slot, day) },
      pic(T.isCheat(slot, day) ? '🍕' : SHOW[slot]), h('span', { class: 'six-name' }, h('b', {}, name), h('small', {}, cap > 0 ? `${nice(cap)} cal` : 'One warm glass'), plus, slot === 'lunch' && T.limited() && T.drinkKcal(day) > 0 && h('span', { class: 'pill' }, `${nice(T.drinkKcal(day))} went to detox water`), spare >= 10 && h('span', { class: 'pill good got' }, `+${nice(spare)} left over`)), h('span', { class: 'btn small' }, icon('plus'), h('span', {}, pickName(slot, day))));
  }
  const open = meal.left.length > 0;
  const room = slot === 'dinner' ? T.dinnerLeft(day) : 0; // less than dinner could have
  const past = day <= S.today();
  const more = button(open ? 'Change' : 'Add more', pick(slot, day), { icon: open ? 'swap' : 'plus' });
  return fold(`meal:${slot}`, { art: meal.rows.length > 1 ? picStack(meal.rows.slice(0, 2).map((r) => ({ id: r.id, icon: r.data.icon }))) : rowPic(meal.rows[0]), title: name, small: slot === 'morning' ? meal.rows[0].data.name : `${nice(meal.kcal)}${T.limited() ? ` of ${nice(cap)}` : ''} cal`, right: over > 0 ? h('span', { class: 'pill over-by' }, `${nice(over)} over`) : open ? plus || (room >= ENOUGH && h('span', { class: 'pill good got' }, `${nice(room)} left`)) : h('span', { class: 'okmark', title: ate(slot)[1] }, icon('check')), class: `six ${open ? '' : 'done'}`, 'data-slot': slot }, () => [
    over > 0 && overWays(slot, day).length > 0 && button(`${nice(over)} cal over. Change it`, () => openOver(slot, day), { kind: 'small wide heed', icon: 'edit' }),
    h('div', { class: 'lines' }, meal.rows.map((r, n) => foodLine(slot, day, r, n, open))),
    room >= ENOUGH && button(`${nice(room)} cal left. Add something`, () => openDinnerLeft(day), { kind: 'small wide', icon: 'plus' }),
    h('div', { class: 'six-end' }, !open && okLine(ate(slot)[1]), open && past && button(ate(slot)[0], eat(slot, day), { icon: 'check', kind: 'primary wide' }), h('div', { class: 'row pair' }, (open || !['morning', 'bed'].includes(slot)) && more, open && past && button('Skip', () => skipMeal(slot, day), { icon: 'skip', 'aria-label': `Skip ${name}` })))]);
}

const open = (tab) => { T.ui.foodTab = tab; T.ui.draw(); scrollTo(0, 0); };

// The calories of the day in one bar: planned light, eaten strong
// The day against its goal: calories first, then what the food gives. The light part is planned, the strong part is eaten.
let more = false; // the calorie line is open
// A tap on the calories: how much is eaten and how much of the day is left
function calDetail(food, target, day) {
  const taken = Math.round(food.eaten.kcal);
  const left = Math.round(target) - (day > S.today() ? Math.round(food.total.kcal) : taken);
  const box = (name, n, kind) => h('div', { class: kind }, h('small', {}, name), h('div', {}, h('strong', {}, nice(Math.abs(n))), ' cal'));
  return h('div', { class: 'cal-more' }, day > S.today() ? box('Planned', food.total.kcal, 'taken') : box('Taken', taken, 'taken'), box(left < 0 ? 'Over' : day > S.today() ? 'Left to plan' : day < S.today() ? 'Not used' : 'Left for today', left, left < 0 ? 'over' : 'left'),
    T.limited() && day >= S.today() && taken <= target && food.total.kcal - target >= T.FULL && h('p', { class: 'note heed plan-over' }, `Your plan is ${nice(food.total.kcal - target)} cal over`),
    T.limited() && day >= S.today() && !canUse(day) && T.leftOver(day) >= ENOUGH && T.capOf('dinner', day) >= DINNER_MAX - 1 && h('p', { class: 'note heed' }, `Dinner has its ${DINNER_MAX} cal, that is the most. ${nice(T.leftOver(day))} cal stay left.`),
    canUse(day) && button(`Use ${nice(T.leftOver(day))} cal in a meal`, () => openLeft(day), { kind: 'small wide', icon: 'plus' }));
}
// Why this much protein, carbs, fat and fibre. In plain words, with this person's own numbers.
export function openWhy() {
  const { macros: m, target } = T.plan();
  const p = T.profile();
  const now = T.weightNow();
  const share = (g, cal) => Math.round((g * cal * 100) / target);
  const box = (key, name, n, text) => h('section', { class: 'card why-card' }, h('div', { class: 'row between' }, h('b', {}, name), h('b', { class: `why-n ${key}` }, `${n} g`)), h('p', {}, text));
  const capped = m.protein < Math.round(m.from * m.perKg + m.baby) - 1;
  sheet('How much and why', () => [
    box('protein', 'Protein', m.protein, `${m.perKg} g for each kilo${now - m.from >= 1 ? `, counted from ${m.from} kg. Extra fat needs very little protein, so your full ${nice(now)} kg would be too much` : ` of your ${nice(now)} kg`}.${m.baby ? ` ${m.baby} g more for the baby.` : ''}${capped ? ' A little less than that, so that carbs and fat also fit in your calories.' : ''} ${(p.conditions || []).includes('kidney') ? 'It is low because of your kidneys. Ask your doctor for your own number.' : 'It keeps your muscles and keeps you full.'}`),
    box('carbs', 'Carbs', m.carbs, `${share(m.carbs, 4)}% of your calories. Your energy for the day and for exercise. Take them from roti, rice, dal, fruits and oats.`),
    box('fat', 'Fat', m.fat, `${share(m.fat, 9)}% of your calories. Your body needs it for hormones and vitamins. Under 30% is healthy.`),
    box('fibre', 'Fibre', m.fibre, 'This much or more. It keeps you full and your stomach clean. From sabzi, salad, fruits, dal and whole grains.'),
    button('Where this comes from', () => openSources(SOURCES.filter((x) => /^(Which weight|Protein|Fat under|Carbs|Fibre)/.test(x.what)).map((x) => [x.what, x.who, x.url]), 'These are good estimates for healthy adults. With an illness, ask your doctor.'), { kind: 'text wide', icon: 'book' }),
  ], { color: 'slim' });
}
function daySum(food, plan, day) {
  const { target, macros } = plan;
  const can = day <= S.today();
  const two = (key, all, eaten, goal, big) => h('div', { class: 'two-bars' }, bar(`${key}-planned`, all / goal, big), bar(`${key}-eaten`, can ? eaten / goal : 0, big));
  const part = (key, name) => h('div', { class: `nutrient ${key}` }, h('div', { class: 'row between' }, h('small', {}, name), h('b', {}, `${Math.round(food.total[key])}`, h('small', {}, ` of ${macros[key]} g`))), two(`food-${key}`, food.total[key], food.eaten[key], macros[key]));
  return h('div', { class: 'day-sum' },
    h('div', { class: 'row between' }, h('button', { type: 'button', class: `day-cal ${more ? 'on' : ''}`, 'aria-expanded': String(more), 'aria-label': `${nice(food.total.kcal)} of ${nice(target)} cal, show how much is left`, onclick: () => { more = !more; T.ui.draw(); } }, h('span', {}, count('food-plan', food.total.kcal), ` of ${nice(target)} cal`), icon('right')), can && h('div', { class: 'day-key' }, h('small', { class: 'eaten' }, 'Eaten'), h('small', { class: 'planned' }, 'Planned'))),
    two('food', food.total.kcal, food.eaten.kcal, target, 'big'), more && calDetail(food, target, day),
    h('button', { type: 'button', class: 'nutrients', 'aria-label': 'Protein, carbs, fat and fibre: how much and why', onclick: openWhy }, part('protein', 'Protein'), part('carbs', 'Carbs'), part('fat', 'Fat'), part('fibre', 'Fibre')));
}

function openClear(day) {
  sheet('Clear the food', ({ close }) => [
    button(`Only ${day === S.today() ? 'today' : longDay(day)}`, () => { close(); T.clearDay(day); }, { kind: 'danger wide tall', icon: 'trash' }),
    button('All days from today', () => { close(); T.clearAll(); }, { kind: 'danger wide tall', icon: 'trash' }),
    h('p', { class: 'muted center small' }, 'Food you already ate stays.'),
  ]);
}

function dayTab() {
  const day = T.ui.day;
  const today = S.today();
  const food = T.dayFood(day);
  const dates = T.weekDays(day);
  const isPast = day < today;
  const away = Math.round((new Date(`${dates[0]}T12:00:00`) - new Date(`${T.weekDays()[0]}T12:00:00`)) / 604800000);
  const move = (n) => { T.ui.day = addDays(day, n * 7); T.ui.draw(); };
  const repeats = !isPast && S.get(`foodweek:${T.weekday(day)}`) && Object.values(food.meals).some((m) => m.by === 'week' && m.rows.length);
  return page(band('Food', null, { small: dateText(day, { weekday: 'long', day: 'numeric', month: 'long' }) }),
    h('section', { class: 'card food-top' },
      h('div', { class: 'stack' }, weekNav(weekText(dates), { act: () => move(-1) }, { act: () => move(1), off: away >= 8 }),
        days(dates.map((date, i) => {
          const d = date === day ? food : T.dayFood(date);
          const done = d.rows.length > 0 && d.rows.every((r) => r.rec);
          return { top: DAYS[i], main: done ? icon('check') : String(Number(date.slice(8))), dot: d.rows.length > 0 && !done, on: date === day, now: date === today, label: `${dateText(date, { weekday: 'long', day: 'numeric', month: 'long' })}${done ? ', all eaten' : d.rows.length ? ', planned' : ''}`, onclick: () => { T.ui.day = date; T.ui.draw(); askNow(date, 700); } };
        }))),
      h('div', { class: 'stack' }, daySum(food, T.plan(), day), !isPast && makeButton(day))),
    tools(['🗓️', 'My week plan', 'c-lav', () => open('week')], ['🛒', 'Shopping list', 'c-mint', () => open('shop')], ['🧑\u200d🍳', 'Cooking recipes', 'c-yel', () => open('recipes')], food.rows.length > 0 && ['📋', 'Copy to other days', 'c-sky', () => openRepeat(day)], ['🚫', 'Food I do not want', 'c-pnk', () => openAvoid()]),
    !isPast && cheatRow(),
    T.twoSides() && segment(sides().map(([id, label, sign]) => [id, id === 'veg' ? 'Only veg food' : 'Non-veg too', sign]), T.dietPlan().side, (id) => T.saveSide(id), 'Which food'),
    repeats && h('div', { class: 'note' }, h('span', { class: 'grow' }, `This food comes every ${longDay(day)}`), button('Stop it', () => T.stopRepeat(T.weekday(day)), { icon: 'x', kind: 'small' })),
    h('div', { class: 'sixes' }, Object.keys(PARTS).map((slot) => mealCard(slot, day))),
    !isPast && food.rows.some((r) => !r.rec) && button('Remove the food of this day', () => openClear(day), { icon: 'trash', kind: 'small danger end' }));
}

function recipesTab() {
  if (!T.twoSides()) side = 'veg';
  const all = ofSide(recipesFor(T.profile()));
  const isDrink = (f) => MORNING_DRINKS.includes(f.id);
  const one = (f) => h('div', { class: 'serve recipe', 'data-id': f.id }, h('button', { type: 'button', class: 'serve-press', onclick: () => openRecipe(f) }, h('span', { class: 'serve-art' }, pic(f, 'dish')), h('b', {}, mark(f) && vegMark(f.type), f.name), h('small', {}, `${nice(f.kcal)} cal${f.protein >= 1 ? `, ${Math.round(f.protein)} g protein` : ''}`)));
  const list = h('div', { class: 'stack' });
  const fill = (query = '') => {
    const found = query ? T.searchFoods(query, all) : all;
    const [dishes, drinks] = [found.filter((f) => !isDrink(f)), found.filter(isDrink)];
    list.replaceChildren(...[h('div', { class: 'serves' }, dishes.map(one)), drinks.length > 0 && h('h2', {}, 'Detox water'), drinks.length > 0 && h('div', { class: 'serves' }, drinks.map(one)),
      !found.length && h('p', { class: 'muted empty' }, query ? 'Not found.' : 'Pick more foods you like in More to see recipes here.')].filter(Boolean));
  };
  fill();
  return page(band('Recipes', null, { back: () => open(null) }), sideSwitch(() => T.ui.draw()),
    h('section', { class: 'card choose-menu' }, h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: 'Search dishes', 'aria-label': 'Search dishes', oninput: (e) => fill(e.target.value.trim()) })), list));
}

export function foodPage() {
  return { week: () => previewTab(() => open(null), (from) => makeButton(from)), shop: () => shoppingPage(() => open(null), (from) => makeButton(from)), recipes: recipesTab }[T.ui.foodTab]?.() || dayTab();
}
