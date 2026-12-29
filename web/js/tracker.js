// Following the habits: food, protein, water, exercise, steps and sleep, for one day, a week, a month or three months.
import * as S from './store.js';
import * as T from './state.js';
import { h, bar, button, dateText, icon, nice, numberInput, pic, segment, sheet, showBad, lastSheet, weekNav } from './ui.js';
import { chart } from './charts.js';
import { addDays } from './cycle.js';
import { HABITS, onDay, over, weakest } from './habits.js';
import { openCardio } from './move.js';
import { openSteps } from './steps.js';
import { openWater } from './today.js';

const RANGES = [[1, 'Day'], [7, 'Week'], [30, 'Month'], [90, '3 months']];
const SERIES = { food: 'food', protein: 'protein', water: 'water', move: 'move', steps: 'steps', sleep: 'sleep' };
const show = (id, n) => (id === 'sleep' ? String(Math.round(n * 10) / 10) : nice(n));

// One number for one day: hours of sleep, or the steps of a day that is over
function openNumber(id, day) {
  const { name, art, unit } = HABITS[id];
  const key = `${id}:${day}`;
  const most = id === 'sleep' ? 24 : 100000;
  let n = S.get(key)?.n ?? null;
  sheet(name, ({ close }) => [h('div', { class: 'center' }, pic(art, 'xl')),
    h('label', { class: 'big-input' }, numberInput(n, (v) => { n = v; }, { 'aria-label': name, autofocus: true, limits: [0, most, id === 'sleep' ? 1 : 0, unit] }), h('span', {}, unit)),
    id === 'sleep' && h('p', { class: 'muted center' }, 'Most adults need 7 hours or more.'),
    button('Save', () => { if (n === null || !(n >= 0 && n <= most)) { showBad(lastSheet()); return; } S.put(id, { n }, { id: key, day }); close(); }, { kind: 'primary wide tall', icon: 'check' })], { hint: day === S.today() ? undefined : dateText(day, { weekday: 'long', day: 'numeric', month: 'long' }) });
}
export const openSleep = (day = S.today()) => openNumber('sleep', day);
// Where a habit is written down
export function addTo(id, day = S.today()) {
  if (id === 'water') openWater(day);
  else if (id === 'sleep') openSleep(day);
  else if (id === 'steps') { if (day === S.today()) openSteps(); else openNumber('steps', day); }
  else if (id === 'move') { if (day === S.today()) { T.ui.moveDay = null; T.ui.moveWeek = 0; T.ui.moveTab = null; T.ui.go('move'); } else openCardio(day); }
  else { T.ui.day = day; T.ui.foodTab = null; T.ui.go('food'); }
}
const addName = { food: 'Add food', protein: 'Add food', water: 'Add water', move: 'Add exercise', steps: 'Add steps', sleep: 'Add sleep' };

// Small bars. Three months are shown as weeks, so they can still be seen.
function bars(id, all) {
  const size = all.length > 40 ? 7 : 1;
  const groups = Array.from({ length: Math.ceil(all.length / size) }, (_, i) => all.slice(all.length - (i + 1) * size < 0 ? 0 : all.length - (i + 1) * size, all.length - i * size)).reverse();
  return h('span', { class: `mini-bars of-${SERIES[id]} n${groups.length}`, 'aria-hidden': 'true' }, groups.map((g) => {
    const known = g.filter((d) => d.n !== null);
    const part = known.length ? known.reduce((n, d) => n + d.part, 0) / known.length : 0;
    return h('i', { class: known.length && (size === 1 ? g[0].ok : part >= 0.9) ? 'ok' : '', style: `--p:${Math.max(part, known.length ? 0.08 : 0)}` });
  }));
}
export function openHabit(id, from = 7) {
  const habit = HABITS[id];
  let range = Math.max(7, from);
  sheet(habit.name, ({ redraw, close }) => {
    const days = T.lastDays(range);
    const now = over(id, days);
    const goal = habit.goal(S.today());
    return [
      segment(RANGES.slice(1), range, (v) => { range = v; redraw(); }, 'Time'),
      now.known > 0 && h('div', { class: 'facts three' }, [[show(id, now.average), `${habit.unit} a day`], [`${now.ok} of ${days.length}`, 'days on goal'], [show(id, now.best), 'best day']].map(([n, name]) => h('div', {}, h('b', {}, n), h('small', {}, name)))),
      chart({ title: `Last ${range} days`, days, values: now.all.map((d) => d.n), unit: habit.unit, series: SERIES[id], format: (v) => show(id, v), mark: id !== 'move' && { name: 'Goal', value: goal }, empty: 'Nothing here yet.' }),
      button(addName[id], () => { close(); addTo(id); }, { icon: 'plus', kind: 'primary wide tall' }),
    ];
  }, { full: true, color: 'slim' });
}

export function trackCard() {
  const range = T.ui.track || 1;
  const today = S.today();
  const day = T.ui.trackDay && T.ui.trackDay <= today ? T.ui.trackDay : today;
  const go = (n) => { T.ui.trackDay = addDays(day, n); T.ui.draw(); };
  const row = ([id, habit]) => {
    const now = range === 1 ? onDay(id, day) : over(id, T.lastDays(range));
    const press = (...inside) => h('button', { type: 'button', class: 'habit-open', 'aria-label': `${habit.name}, all days`, onclick: () => openHabit(id, range) }, pic(habit.art), ...inside);
    if (range === 1) return h('li', { class: `habit of-${SERIES[id]} ${now.ok ? 'met' : ''}` }, press(h('span', { class: 'grow' }, h('span', { class: 'row between' }, h('b', {}, habit.name, now.ok && h('i', { class: 'okmark' }, icon('check'))), now.free ? h('small', {}, 'Rest day') : h('small', {}, h('b', {}, now.n === null ? '0' : show(id, now.n)), ` of ${show(id, now.goal)} ${habit.unit}`)), bar(`track-${id}`, now.part))),
      h('button', { type: 'button', class: 'habit-add', 'aria-label': addName[id], title: addName[id], onclick: () => addTo(id, day) }, icon('plus')));
    return h('li', { class: `habit of-${SERIES[id]}` }, press(h('span', { class: 'grow' }, h('b', {}, habit.name), h('small', {}, now.known ? `${show(id, now.average)} ${habit.unit} a day` : 'Nothing yet'), h('small', { class: 'reached' }, `${now.ok} of ${range} days on goal`)), bars(id, now.all)));
  };
  const weak = weakest();
  return h('section', { class: 'card track' }, h('h2', {}, 'My tracker'), segment(RANGES, range, (v) => { T.ui.track = v; T.ui.draw(); }, 'Time'),
    range === 1 && weekNav(day === today ? 'Today' : day === addDays(today, -1) ? 'Yesterday' : dateText(day, { weekday: 'short', day: 'numeric', month: 'short' }), { act: () => go(-1), label: 'Day before', off: day <= addDays(today, -89) }, { act: () => go(1), label: 'Next day', off: day >= today }),
    h('ul', { class: 'habits' }, Object.entries(HABITS).map(row)),
    weak && h('button', { type: 'button', class: 'improve', onclick: () => openHabit(weak.id) }, pic('🎯'), h('span', { class: 'grow' }, h('b', {}, `Improve first: ${HABITS[weak.id].name}`), h('small', {}, `On goal ${weak.ok} of the last 7 days. ${HABITS[weak.id].tip}`)), icon('right')));
}
