// The whole day is planned and calories are left: he asks once a day if they should go into a meal.
import * as S from './store.js';
import * as T from './state.js';
import { button, dateText, h, icon, nice, pic, sheet } from './ui.js';
import { PARTS } from './mealplan.js';
import { openMeal } from './dishes.js';

export const ENOUGH = 50; // less than this is not worth a question
const KEY = 'inshapedaily-left';
const asked = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const remember = (day) => { try { localStorage.setItem(KEY, JSON.stringify([...asked().filter((d) => d !== day), day].slice(-60))); } catch { /* private window */ } };

export const canUse = (day) => T.leftOver(day) >= ENOUGH && T.leftPlaces(day).length > 0;
export function openLeft(day = S.today()) {
  if (!canUse(day)) return;
  remember(day);
  const row = (slot, close) => h('button', { type: 'button', class: 'way', onclick: () => { close(); openMeal(slot, day, null, T.leftLoans(slot, day)); } },
    h('span', { class: 'way-art' }, pic(PARTS[slot].icon)), h('span', { class: 'grow' }, h('b', {}, PARTS[slot].name), h('small', {}, `${nice(T.mealOn(slot, day).kcal)} cal now`)), icon('right'));
  sheet(`${nice(T.leftOver(day))} cal are left ${day === S.today() ? 'today' : `on ${dateText(day, { weekday: 'long' })}`}`, ({ close }) => [
    h('p', { class: 'center' }, 'Do you want to add them to a meal?'),
    h('div', { class: 'ways' }, T.leftPlaces(day).map((slot) => row(slot, close))),
    button('No, leave them', close, { kind: 'text' })]);
}
// After a meal was saved. The same day is never asked twice.
export const askLeft = (day, ms = 350) => { if (canUse(day) && !asked().includes(day)) setTimeout(() => { if (!document.querySelector('dialog[open]')) openLeft(day); }, ms); };
