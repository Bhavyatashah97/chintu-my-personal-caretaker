// A meal is skipped: its calories are not lost, the person says to which later meals of the day they go.
import * as S from './store.js';
import * as T from './state.js';
import { answered, askNow } from './leftover.js';
import { button, h, nice, pic, sheet } from './ui.js';
import { DINNER_MAX, SLOTS } from './mealplan.js';

export const canMove = (slot, day = S.today()) => T.freeOf(slot, day) >= T.FULL && T.takers(slot, day).length > 0;
export function openMove(slot, day = S.today()) {
  if (!canMove(slot, day)) return;
  const free = T.freeOf(slot, day);
  const slots = T.takers(slot, day);
  const use = (list, close) => () => { T.moveFree(slot, day, list); close(); answered(day, `skip:${slot}`); askNow(day); };
  const way = (list, title, close) => { const parts = Object.entries(T.divide(free, list, day)); return h('button', { type: 'button', class: 'way', onclick: use(list, close) }, h('span', { class: 'way-art' }, pic(list.length > 1 ? '🍽️' : SLOTS[list[0]].icon)),
    h('span', { class: 'grow' }, h('b', {}, title), h('small', {}, parts.map(([s, n]) => `${SLOTS[s].name} +${nice(n)}`).join(', ')))); };
  sheet(`Where should the ${nice(free)} cal go?`, ({ close }) => [h('div', { class: 'ways' }, slots.length > 1 && way(slots, 'Divide over my other meals', close), slots.map((s) => way([s], s === 'dinner' && T.maxOf(s, day) - T.capOf(s, day) < free ? `To dinner, ${DINNER_MAX} cal at most` : `All to ${SLOTS[s].name.toLowerCase()}`, close))), button('Leave them out', () => { close(); answered(day, `skip:${slot}`); askNow(day); }, { kind: 'text' })]);
}
export function skipMeal(slot, day = S.today()) { T.skip(slot, day); if (canMove(slot, day)) openMove(slot, day); else askNow(day); }
