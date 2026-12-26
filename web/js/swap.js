// How one exercise looks in a list, and the page to change it for another one.
import * as T from './state.js';
import { h, icon, pic, button, sheet, pickRow, nice } from './ui.js';
import { CARDIO_BY_ID, EXERCISE, PACES, CALM, AROUND, aroundChoices, paceOf, kcalFor, minutesFor, wholeMinutes, choicesFor, calmChoices, cardioList, fitItem, restOf } from './exercises.js';
import { figure } from './figure.js';

export const thing = (item) => CARDIO_BY_ID[item.id] || EXERCISE[item.id];
export const nameOf = (item) => thing(item).name;
// The person who does the exercise. Sports without a movement of their own show a small 3D picture.
export const picture = (item, still = true) => { const { anim, icon: sign } = thing(item); return anim ? figure(anim, { still, label: nameOf(item) }) : pic(sign, still ? 'xl' : 'xxl'); };
export const stage = (item) => h('div', { class: 'stage' }, picture(item, false));

const kcal = (item) => kcalFor(item, T.weightNow());
export const kcalAll = (items) => items.reduce((sum, i) => sum + kcal(i), 0);
export const minsAll = (items) => wholeMinutes(items).reduce((sum, m) => sum + m, 0);
// A workout as its parts, in order. The minutes are counted part by part, the same on every page.
export function partsOf(list) {
  const parts = [];
  list.forEach((item) => { const key = item.part ? `${item.block}${item.part}` : ''; if (parts.at(-1)?.key !== key) parts.push({ key, part: item.part, items: [] }); parts.at(-1).items.push(item); });
  return parts;
}
export const minutesOf = (list) => partsOf(list).reduce((sum, p) => sum + minsAll(p.items), 0);
// "4 sets of 12", "3 times 30 seconds, each side", or how hard a cardio is
export const setsText = (item) => {
  if (item.mins) return PACES[paceOf(item.id, item.pace)] || '';
  const e = EXERCISE[item.id];
  const time = item.amount % 60 ? `${item.amount} seconds` : `${item.amount / 60} ${item.amount === 60 ? 'minute' : 'minutes'}`;
  if (e.group && e.mode === 'time') return `${item.sets > 1 ? `${item.sets} times ` : ''}${time}${e.both ? ', each side' : ''}`;
  return `${item.sets} ${item.sets === 1 ? 'set' : 'sets'} of ${item.amount}${e.mode === 'time' ? ' seconds' : ''}${e.both ? ', each side' : ''}`;
};
// The rest between the sets, in steps of 5 seconds. It is inside the minutes of the exercise.
export const restText = (item) => (item.mins || item.sets < 2 || EXERCISE[item.id].group ? '' : `Rest ${Math.round(restOf(item) / 5) * 5} sec`);
// Time and calories with their small signs
export const bits = (mins, cal) => h('small', { class: 'bits' }, h('span', {}, icon('timer', 'fill'), `${mins} min`), h('span', {}, icon('fire', 'fill'), `${nice(cal)} cal`));
export const factIcons = (...list) => h('div', { class: 'facts three' }, list.map(([sign, n, name]) => h('div', { class: sign }, icon(sign, 'fill'), h('b', {}, String(n)), h('small', {}, name))));

// The lines of one part: picture, sets, time, calories, and a Change button when it can be changed.
export function lines(items, edit) {
  const mins = wholeMinutes(items);
  return h('div', { class: 'exs' }, items.map((item, i) => h('div', { class: 'ex', 'data-id': item.id }, h('span', { class: 'shot' }, picture(item)),
    h('div', { class: 'grow' }, h('b', {}, nameOf(item)), setsText(item) && h('small', {}, setsText(item)), restText(item) && h('small', { class: 'rest' }, restText(item)), bits(mins[i], kcal(item))),
    edit && button('Change', () => edit(i), { icon: 'swap', kind: 'small', 'aria-label': `Change ${nameOf(item)}` }))));
}

export const steps = (list) => h('ol', { class: 'steps' }, list.map((s) => h('li', {}, h('span', {}, s))));
export const openHow = (id) => { const e = thing({ id }); sheet(e.name, () => [stage({ id }), e.steps ? steps(e.steps) : h('p', { class: 'center' }, e.hint)]); };

// How hard a person can do one cardio. Hard is left out for some health answers.
export function pacesFor(id) {
  const careful = T.profile().conditions.some((x) => ['heart', 'pregnant'].includes(x));
  return Object.keys(PACES).filter((k) => CARDIO_BY_ID[id].paces?.[k] && (k !== 'hard' || !careful));
}
const flames = (n) => h('span', { class: 'flames', 'aria-hidden': 'true' }, [1, 2, 3].map((i) => h('i', { class: i <= n ? 'on' : '' }, icon('fire', 'fill'))));
function paceChoices(item, pick) {
  const paces = pacesFor(item.id);
  return paces.length > 1 && h('section', { class: 'stack' }, h('h2', {}, 'How hard?'), h('div', { class: 'choices' }, paces.map((k) => pickRow({ class: `choice pace ${paceOf(item.id, item.pace) === k ? 'on' : ''}`, on: paceOf(item.id, item.pace) === k, onclick: () => pick(k),
    art: flames(Object.keys(PACES).indexOf(k) + 1), title: `${PACES[k]}, ${nice(kcal({ ...item, pace: k }))} cal`, hint: CARDIO_BY_ID[item.id].paces[k][1] }))));
}

// Other exercises for the same part, with the same time and the equipment the person has. `taken` are in the workout already.
export function othersFor({ item, part, gear, mins, taken = [] }) {
  const p = T.profile();
  const free = (x) => !taken.includes(x.id) && x.id !== item?.id;
  if (AROUND[part]) return aroundChoices(part, p.conditions, p.move.skip).filter(free).map((e) => ({ id: e.id, sets: 1, amount: e.amount, rest: 0 }));
  if (CALM[part]) return calmChoices(part, p.conditions).filter((e) => free(e) && !(p.move.skip || []).includes(e.id)).map((e) => fitItem(e.id, mins, 'calm'));
  if (item ? item.mins : ['cardio', 'yoga'].includes(part)) return cardioList(part, p.move, p.conditions).filter(free).map((c) => ({ id: c.id, mins, pace: item?.pace || 'mid' }));
  return choicesFor(part, gear, p.conditions).filter((e) => free(e) && !(p.move.skip || []).includes(e.id)).map((e) => fitItem(e.id, mins, part === 'hiit'));
}

const card = (item, word, take) => h('div', { class: 'food', 'data-id': item.id },
  h('button', { type: 'button', class: 'food-main', onclick: take }, h('span', { class: 'shot' }, picture(item)), h('b', {}, nameOf(item)), setsText(item) && h('small', {}, setsText(item)), bits(wholeMinutes([item])[0], kcal(item)), h('span', { class: 'add' }, icon(word === 'Add' ? 'plus' : 'swap'), word)),
  button('How to do it', () => openHow(item.id), { kind: 'text', 'aria-label': `How to do ${nameOf(item)}` }));

// Change one exercise, or add one when there is no `item`. `pick` gets the new exercise, `drop` takes the old one away.
export function openSwap({ item, part, gear, mins, taken, pick, drop }) {
  const time = mins ?? (item.mins || minutesFor(item));
  let now = item;
  sheet(item ? `Change ${nameOf(item)}` : 'Add exercise', ({ close, redraw }) => {
    const others = othersFor({ item: now, part, gear, mins: time, taken });
    return [
      now && [lines([now]), restText(now) && h('p', { class: 'note' }, 'The rest is between the sets. It is part of the minutes.'), h('div', { class: 'row pair' }, button('How to do it', () => openHow(now.id), { icon: 'book' }), drop && button('Take it away', () => { close(); drop(); }, { icon: 'trash', kind: 'danger' })),
        now.mins && paceChoices(now, (pace) => { now = { ...now, pace }; pick(now); redraw(); })],
      others.length ? h('section', { class: 'stack' }, now && h('h2', {}, 'Tap another one'), h('div', { class: 'foods others' }, others.map((x) => card(x, item ? 'Use this' : 'Add', () => { close(); pick(x); })))) : h('p', { class: 'empty muted' }, 'No other exercise with your equipment.'),
    ];
  }, { full: true, hint: !item && `For the free ${Math.round(time)} minutes` });
}
