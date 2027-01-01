// Calories that are left over: he asks if they should go into a meal, and what to add.
import * as S from './store.js';
import * as T from './state.js';
import { button, dateText, h, helper, howMuch, icon, nice, pic, sheet } from './ui.js';
import { DINNER_MAX, MOST, PARTS, SLOTS, fitsIn, isBread, isSoya, menuFor, tabsOf } from './mealplan.js';
import { bestFor } from './goals.js';
import { calories } from './foods.js';
import { openOver, overWays } from './limit.js';
import { canMove, openMove } from './skipmeal.js';
import { openMeal, usualFor } from './dishes.js';

export const ENOUGH = 50; // less than this is not worth a question
const KEY = 'inshapedaily-left';
const asked = () => { try { const all = JSON.parse(localStorage.getItem(KEY)); return all && !Array.isArray(all) ? all : {}; } catch { return {}; } };
const note = (key, n) => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...Object.entries(asked()).filter(([k]) => k !== key), [key, n]].slice(-120)))); } catch { /* private window */ } };

const places = (day) => T.leftPlaces(day).filter((slot) => T.takesLeft(slot, day) >= ENOUGH);
export const canUse = (day) => T.leftOver(day) >= ENOUGH && places(day).length > 0;

// Four foods the person likes that fit in the calories which are left, the ones that help the goal first
export function ideasFor(slot, day, left, have) {
  const foods = T.allFoods();
  const who = T.planProfile(T.dietPlan().side);
  const want = usualFor(slot, day, who, foods);
  const enough = have.some(isSoya) || T.soyaLately(day); // soya is not for every meal
  const list = menuFor(slot, who, foods).filter((f) => f.id !== 'salad' && !(enough && isSoya(f.id)) && f.kcal >= 25 && !have.includes(f.id) && !(isBread(f.id) && have.some((id) => isBread(id)))).map((food) => ({ food, qty: fitsIn(food, want(food), left) })).filter(({ food, qty }) => qty > 0 && calories(food, qty) >= Math.min(60, left * 0.5));
  const best = (who.conditions || []).includes('kidney') ? [] : bestFor(who.goal, list.map((x) => x.food));
  const place = (x) => { const at = best.indexOf(x.food); return at < 0 ? 999 : at; };
  const sorted = [...list].sort((a, b) => place(a) - place(b));
  // Not four of the same kind
  const kinds = tabsOf(sorted.map((x) => x.food)).map(([, some]) => some.map((f) => sorted.find((x) => x.food.id === f.id)));
  return [...new Set([0, 1, 2, 3].flatMap((n) => kinds.map((some) => some[n])).filter(Boolean))].slice(0, 4);
}
// Chintu shows what fits. A tap adds it, nothing is added without one. `now` gives the calories that are left and the foods on the plate.
export function openIdeas(slot, day, now, add, self, no) {
  sheet('', ({ close, redraw, head }) => {
    const { left, have } = now();
    head(left >= ENOUGH ? `${nice(left)} cal are left over` : 'All used well');
    const list = have.length < MOST && left >= ENOUGH ? ideasFor(slot, day, left, have) : [];
    return [h('div', { class: 'ideas-ask' }, helper(list.length ? 'think' : 'cheer'), h('p', {}, list.length ? `What shall I add to your ${PARTS[slot].name.toLowerCase()}?` : have.length >= MOST ? `${MOST} foods are enough for one meal.` : 'Your meal is ready.')),
      list.length > 0 && h('div', { class: 'ways' }, list.map(({ food, qty }) => h('button', { type: 'button', class: 'way', onclick: () => { add(food.id, qty); redraw(); } },
        h('span', { class: 'way-art' }, pic(food, 'l')), h('span', { class: 'grow' }, h('b', {}, food.name), h('small', {}, `${howMuch(food, qty)}, ${nice(calories(food, qty))} cal`)), icon('plus')))),
      list.length > 0 && button('I choose it myself', () => { close(); self?.(); }, { kind: 'wide', icon: 'edit' }),
      button(list.length ? 'No, leave them' : 'Okay', () => { close(); no?.(); }, { kind: list.length ? 'text' : 'primary wide' })];
  });
}
const limitNote = () => h('p', { class: 'note heed' }, `Dinner can have ${DINNER_MAX} cal at most, so it stays light.`);
export function openLeft(day = S.today()) {
  if (!canUse(day)) return;
  const no = () => { answered(day, 'left'); askNow(day); };
  const add = (slot) => (id, qty) => S.together(() => {
    T.lend(day, slot, T.leftLoans(slot, day));
    T.saveRows(slot, day, [...T.mealOn(slot, day).rows, { id, qty }]);
    T.giveBack(slot, day);
  });
  const go = (slot) => openIdeas(slot, day, () => ({ left: T.takesLeft(slot, day), have: T.mealOn(slot, day).rows.map((r) => r.id) }), add(slot), () => openMeal(slot, day, null, T.leftLoans(slot, day)), no);
  const row = (slot, close) => h('button', { type: 'button', class: 'way', onclick: () => { close(); go(slot); } },
    h('span', { class: 'way-art' }, pic(PARTS[slot].icon)), h('span', { class: 'grow' }, h('b', {}, PARTS[slot].name), h('small', {}, `${nice(T.mealOn(slot, day).kcal)} cal now, room for ${nice(T.takesLeft(slot, day))}`)), icon('right'));
  sheet(`${nice(T.leftOver(day))} cal are left ${day === S.today() ? 'today' : `on ${dateText(day, { weekday: 'long' })}`}`, ({ close }) => [
    h('p', { class: 'center' }, 'Do you want to add them to a meal?'),
    T.leftPlaces(day).includes('dinner') && T.takesLeft('dinner', day) < T.leftOver(day) && limitNote(),
    h('div', { class: 'ways' }, places(day).map((slot) => row(slot, close))),
    button('No, leave them', () => { close(); no(); }, { kind: 'text' })]);
}
// Dinner is the last meal. When it has less than it could have, he shows what fits in it, also when it is eaten already.
export function openDinnerLeft(day = S.today()) {
  openIdeas('dinner', day, () => ({ left: T.dinnerLeft(day), have: T.mealOn('dinner', day).rows.map((r) => r.id) }), (id, qty) => S.together(() => {
    T.lend(day, 'dinner', T.dinnerLoans(day));
    T.saveRows('dinner', day, [...T.mealOn('dinner', day).rows, { id, qty }]);
    T.giveBack('dinner', day);
  }), () => openMeal('dinner', day), () => { answered(day, 'left'); askNow(day); });
}

// ---------- the question comes until it is answered ----------
// What the calories of a day still need from the person: a meal that has too much, a skipped meal whose calories are free, or calories nobody uses.
// A meal with too much is asked for until it is put right. For the others only a real answer ends it. Closing the question is none, then it comes again: after the next meal is saved, on the Food page and when the app is opened.
const TOPICS = (day) => [
  ...[...Object.keys(SLOTS), 'bed'].map((slot) => ({ id: `over:${slot}`, n: () => (overWays(slot, day).length ? T.overOf(slot, day) : 0), from: T.FULL, open: () => openOver(slot, day) })),
  ...Object.keys(SLOTS).map((slot) => ({ id: `skip:${slot}`, n: () => (canMove(slot, day) ? T.freeOf(slot, day) : 0), from: T.FULL, open: () => openMove(slot, day) })),
  { id: 'left', n: () => (canUse(day) ? T.leftOver(day) : 0), from: ENOUGH, open: () => openLeft(day) },
  { id: 'dinner', n: () => (canUse(day) ? 0 : T.dinnerLeft(day)), from: ENOUGH, open: () => openDinnerLeft(day) },
];
// The same amount that was answered is not asked again. Another amount is a new question.
export const nextAsk = (day = S.today()) => (day < S.today() || !T.limited() ? null : TOPICS(day).find(({ id, n, from }) => { const now = n(); const was = id.startsWith('over:') ? undefined : asked()[`${day}:${id}`]; return now >= from && !(Math.abs(was - now) < 10); }) || null);
export function askNow(day = S.today(), ms = 350) {
  if (typeof document === 'undefined') return;
  setTimeout(() => { if (T.profile() && ['today', 'food'].includes(T.ui.page) && !document.hidden && !document.querySelector('dialog[open]')) nextAsk(day)?.open(); }, ms);
}
// The person answered. What they said about the left-over calories counts for both ways to ask for them.
export function answered(day, id) {
  if (id === 'left') { note(`${day}:left`, T.leftOver(day)); note(`${day}:dinner`, T.dinnerLeft(day)); } else note(`${day}:${id}`, T.freeOf(id.slice(5), day));
}
