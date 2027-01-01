// The cheat meal: once a week the person eats what they love. They pick the day, the meal and the food.
// The app says how much of it fits, takes the calories from the other meals of that day, and shows how to make it better.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, sheet, segment, days, dishTile, calBar, nice, pic, howMuch, toast, dateText, linkRow } from './ui.js';
import { SLOTS, PARTS, MOST, fullMenu, tabsOf, CHEAT_TABS, amounts, usual } from './mealplan.js';
import { calories, cookable } from './foods.js';
import { openRecipe } from './food.js';
import { amountStepper, betterCard } from './dishes.js';
import { DAYS } from './exercises.js';
import { addDays } from './cycle.js';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const cheat = () => T.profile().cheat || null;
// Never for someone with an eating disorder
export const mayCheat = () => !T.profile().conditions.includes('eating');
const started = (slot, day) => T.mealOn(slot, day).rows.some((r) => r.rec);
// The next date of a weekday on which this meal is not eaten yet
export function dateFor(weekday, slot) {
  const near = T.weekDays()[weekday];
  return near < S.today() || (near === S.today() && started(slot, near)) ? addDays(near, 7) : near;
}
// The date of this week's cheat meal, and what is planned for it
export function cheatNow() {
  const c = cheat();
  if (!c) return null;
  const date = dateFor(c.day, c.slot);
  return { ...c, date, rows: T.mealOn(c.slot, date).rows };
}

// What the other meals of the day can give, as evenly as they can. Every meal keeps more than half of its calories.
export function borrow(slot, date, need) {
  let loans = [];
  let rest = Math.ceil(need / 10) * 10;
  const from = Object.keys(SLOTS).filter((s) => s !== slot);
  while (rest > 0) {
    let moved = false;
    for (const s of from) {
      if (rest <= 0) break;
      const step = Math.min(rest, 20);
      const give = T.givers(slot, date, step, loans, Infinity).find((g) => g.slot === s);
      if (give) { loans = T.withLoan(loans, give); rest -= step; moved = true; }
    }
    if (!moved) break;
  }
  return { loans, rest: Math.max(0, rest) };
}

export function openCheat({ day, slot } = {}) {
  const foods = T.allFoods();
  const who = T.planProfile(T.dietPlan().side);
  const tabs = tabsOf(fullMenu(who, foods)).filter(([name]) => CHEAT_TABS.includes(name)).map(([name, list]) => [name, list.filter((f) => f.better || f.home || (name === 'Drinks' && ['milkshake', 'coldcoffee', 'mangolassi', 'lassi', 'lemonsoda', 'dietcola'].includes(f.id)))]).filter(([, list]) => list.length);
  const saved = cheatNow();
  const now = { day: day ? T.weekday(day) : saved?.day ?? 6, slot: slot || saved?.slot || 'dinner' };
  let tab = tabs[0][0];
  let items = [];
  let date;
  const load = () => {
    date = day && !started(now.slot, day) ? day : dateFor(now.day, now.slot);
    const rows = T.mealOn(now.slot, date).rows.filter((r) => !r.rec && foods[r.id]);
    if (T.isCheat(now.slot, date)) items = rows.map(({ id, qty }) => ({ id, qty }));
  };
  load();
  sheet('Cheat meal', ({ redraw, close }) => {
    const stops = T.limited();
    const base = T.capOf(now.slot, date) - T.loansOf(now.slot, date).reduce((n, l) => n + l.need, 0);
    const sum = (list) => list.reduce((n, i) => n + calories(foods[i.id], i.qty), 0);
    const plan = (list) => (stops ? borrow(now.slot, date, sum(list) - base) : { loans: [], rest: 0 });
    const { loans } = plan(items);
    const most = stops ? base + borrow(now.slot, date, 3000).loans.reduce((n, l) => n + l.need, 0) : Infinity;
    const fits = (list) => sum(list) <= most + 0.5;
    const others = (id) => items.filter((i) => i.id !== id);
    // As much as people usually take, or what still fits
    const best = (food, rest = others(food.id)) => {
      const [lo, , step] = amounts(food);
      for (let q = usual(food); q >= lo - 1e-9; q -= step) if (fits([...rest, { id: food.id, qty: q }])) return q;
      return 0;
    };
    const set = (id, qty) => {
      if (!(qty > 0)) { items = others(id); redraw(); return; }
      if (!items.some((i) => i.id === id) && items.length >= MOST) { toast(`${MOST} foods are enough for one meal`); return; }
      const next = items.some((i) => i.id === id) ? items.map((i) => (i.id === id ? { id, qty } : i)) : [...items, { id, qty }];
      if (!fits(next)) { redraw(); toast('That is the most for this day'); return; }
      items = next;
      redraw();
    };
    const add = (food) => { const qty = best(food); if (qty) set(food.id, qty); else toast('First take a little less of the other food'); };
    const change = (key, value) => { now[key] = value; day = undefined; load(); if (!fits(items)) items = []; redraw(); };
    const tile = (food) => {
      const qty = items.find((i) => i.id === food.id)?.qty || 0;
      const much = qty || best(food) || amounts(food)[0];
      return dishTile(food, { on: qty > 0, look: cookable(food) && (() => openRecipe(food)), mark: T.twoSides() || food.type !== 'v', small: `${howMuch(food, much)}, ${nice(calories(food, much))} cal`, act: () => (qty ? set(food.id, 0) : add(food)), amount: qty > 0 && amountStepper(food, qty, (v) => set(food.id, v), () => set(food.id, 0)) });
    };
    const keep = () => {
      S.together(() => {
        T.saveProfile({ cheat: { day: now.day, slot: now.slot } });
        // The older cheat meal of this week goes, when the person moved it
        if (saved && (saved.day !== now.day || saved.slot !== now.slot) && saved.date >= S.today() && !started(saved.slot, saved.date)) { T.saveRows(saved.slot, saved.date, []); T.giveBack(saved.slot, saved.date); }
        T.lend(date, now.slot, loans);
        T.saveRows(now.slot, date, [...T.mealOn(now.slot, date).rows.filter((r) => r.rec), ...items]);
      });
      close();
    };
    const stop = () => { S.together(() => { if (saved.rows.length && !started(saved.slot, saved.date)) { T.saveRows(saved.slot, saved.date, []); T.giveBack(saved.slot, saved.date); } T.saveProfile({ cheat: null }); }); close(); };
    const salad = foods.salad && !(who.dislikes || []).includes('salad') && items.length > 0 && !items.some((i) => ['salad', 'kachumber'].includes(i.id)) && fits([...items, { id: 'salad', qty: 1 }]);
    return [
      h('div', { class: 'field' }, h('span', {}, 'Which day?'), days(DAYS.map((d, i) => ({ top: d, on: now.day === i, label: DAY_NAMES[i], onclick: () => change('day', i) })), true)),
      h('div', { class: 'field' }, h('span', {}, 'Which meal?'), segment(Object.entries(SLOTS).map(([id, s]) => [id, s.name]), now.slot, (id) => change('slot', id), 'Meal')),
      items.length > 0 && h('section', { class: 'card cheat-plan', role: 'status' }, h('header', {}, h('h2', {}, dateText(date, { weekday: 'long', day: 'numeric', month: 'long' }))),
        h('div', { class: 'lines' }, items.map((i) => h('div', { class: 'line plate-line' }, pic(foods[i.id]), h('span', { class: 'grow' }, h('b', {}, foods[i.id].name), h('small', {}, `${nice(calories(foods[i.id], i.qty))} cal`)), amountStepper(foods[i.id], i.qty, (v) => set(i.id, v), () => set(i.id, 0))))),
        stops && calBar('cheat', sum(items), most),
        loans.length > 0 && h('div', { class: 'cheat-from' }, h('b', {}, 'Your day stays the same'), loans.map((l) => { const was = T.capOf(l.slot, date) + (T.loansOf(now.slot, date).find((x) => x.slot === l.slot)?.need || 0); return h('span', { class: 'from-to' }, pic(l.change ? foods[l.change.id] : PARTS[l.slot].icon), h('i', {}, l.change ? `${foods[l.change.id].name}, ${SLOTS[l.slot].name.toLowerCase()}` : SLOTS[l.slot].name), h('s', {}, l.change ? howMuch(foods[l.change.id], l.change.from) : nice(was)), icon('next'), h('b', {}, l.change ? howMuch(foods[l.change.id], l.change.to) : `${nice(was - l.need)} cal`)); })),
        betterCard(items, foods, who, (from, to) => { items = others(from); const qty = best(foods[to]); if (qty) items = [...items.filter((i) => i.id !== to), { id: to, qty }]; redraw(); }),
        salad && button('Add a salad', () => set('salad', 1), { icon: 'plus', kind: 'wide' })),
      h('section', { class: 'card choose-menu' }, h('h2', {}, 'What do you want to eat?'), tabs.length > 1 && segment(tabs.map(([name]) => [name, name]), tab, (id) => { tab = id; redraw(); }, 'Kind of food'), h('div', { class: 'serves' }, tabs.find(([name]) => name === tab)[1].map(tile))),
      h('div', { class: 'foot stack' }, button('Save my cheat meal', keep, { kind: 'primary wide tall', icon: 'check', disabled: !items.length }), saved && button('No cheat meal', stop, { kind: 'danger wide', icon: 'trash' })),
    ];
  }, { full: true, color: 'slim', hint: 'One time a week, without a bad feeling' });
}

// The way to it on the Food page
export function cheatRow() {
  if (!mayCheat()) return null;
  const c = cheatNow();
  const list = c?.rows.filter((r) => r.data) || [];
  return linkRow(list.length ? T.allFoods()[list[0].id] : '🍕', 'c-cor', 'Cheat meal', c ? `${DAY_NAMES[c.day]} ${SLOTS[c.slot].name.toLowerCase()}${list.length ? `: ${list.map((r) => r.data.name).join(', ')}` : ', pick your food'}` : 'Pizza, burger, chaat. Pick your day', () => openCheat(), { class: 'link cheat-row' });
}
