// My strength: what the person could do the first time, what it is now, and how it grew. It comes from the workouts that were really done.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, pic, band, page, sheet, dateText, segment } from './ui.js';
import { EXERCISE } from './exercises.js';
import { chart } from './charts.js';
import { nameOf, picture } from './swap.js';

// Every strength exercise with its days: { id, days: [{ day, sets, amount, total }] }. `total` are all repeats (or seconds) of that day.
export function strengthOf(records) {
  const all = new Map();
  for (const { day, data } of records) {
    for (const { id, sets, amount } of data.items || []) {
      const e = EXERCISE[id];
      if (!e || e.group || !(sets > 0) || !(amount > 0)) continue; // yoga and stretching are no strength
      if (!all.has(id)) all.set(id, new Map());
      const days = all.get(id);
      const old = days.get(day) || { day, sets: 0, amount: 0, total: 0 };
      days.set(day, { day, sets: old.sets + sets, amount: Math.max(old.amount, amount), total: old.total + sets * amount });
    }
  }
  return [...all].map(([id, map]) => {
    const days = [...map.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
    const [first, last] = [days[0], days.at(-1)];
    const best = days.reduce((a, b) => (b.total > a.total ? b : a));
    return { id, days, first, last, best, grow: days.length > 1 ? Math.round((best.total / first.total - 1) * 100) : 0 };
  }).sort((a, b) => b.grow - a.grow || b.days.length - a.days.length || (a.last.day < b.last.day ? 1 : -1));
}
// How many sets one exercise got, on every training day
export function setsByDay(list) {
  const days = new Map();
  for (const { days: some } of list) for (const d of some) { const now = days.get(d.day) || { sets: 0, n: 0 }; days.set(d.day, { sets: now.sets + d.sets, n: now.n + 1 }); }
  return [...days].sort(([a], [b]) => (a < b ? -1 : 1)).map(([day, { sets, n }]) => ({ day, sets: Math.round((sets / n) * 10) / 10 }));
}

const word = (id) => (EXERCISE[id].mode === 'time' ? 'seconds' : 'reps');
const text = (id, d) => `${d.sets} ${d.sets === 1 ? 'set' : 'sets'} of ${d.amount}${EXERCISE[id].mode === 'time' ? ' sec' : ''}`;
const pill = (grow) => h('b', { class: 'pill good' }, icon('up'), `${grow}%`);

function openOne(x) {
  sheet(nameOf(x), () => [
    h('div', { class: 'stage' }, picture(x, false)),
    h('div', { class: 'then-now' }, h('div', {}, h('small', {}, 'First time'), h('b', {}, text(x.id, x.first)), h('small', {}, dateText(x.first.day))), h('span', { class: 'go' }, icon('right')), h('div', {}, h('small', {}, 'Best'), h('b', {}, text(x.id, x.best)), h('small', {}, dateText(x.best.day)))),
    x.days.length > 1 && chart({ title: `All ${word(x.id)} in one day`, days: x.days.map((d) => d.day), values: x.days.map((d) => d.total), unit: word(x.id), series: 'move' }),
    h('ul', { class: 'list card' }, [...x.days].reverse().slice(0, 30).map((d) => h('li', {}, h('b', { class: 'grow' }, text(x.id, d)), d === x.best && x.grow > 0 && pic('🏅', 's'), h('small', {}, dateText(d.day))))),
  ], { full: true, color: 'slim' });
}

export function strengthPage(back) {
  const list = strengthOf(S.list('workout'));
  const top = (...inside) => page(band('My strength', null, { back }), ...inside);
  if (!list.length) return top(h('section', { class: 'card no-plan' }, pic('💪', 'xxl'), h('b', { class: 'title' }, 'Nothing here yet'), h('p', { class: 'center muted' }, 'Do a workout with sets and press "I did all". Your record starts that day.')));
  const sets = setsByDay(list);
  const [first, best] = [sets[0], sets.reduce((a, b) => (b.sets > a.sets ? b : a))];
  const grown = list.filter((x) => x.grow > 0);
  const show = T.ui.strong === 'all' || !grown.length ? list : grown;
  const more = best.sets > first.sets;
  return top(h('div', { class: 'halves strength' },
    h('div', { class: 'stack' },
      h('section', { class: 'card strong-top' }, pic('💪', 'l'), h('div', { class: 'grow' }, h('b', { class: 'title' }, grown.length ? `Stronger in ${grown.length} ${grown.length === 1 ? 'exercise' : 'exercises'}` : 'Your record has started'), h('small', {}, grown.length ? 'Since your first workout' : 'Do the same exercise again to see it grow'))),
      h('section', { class: 'card' }, h('h2', {}, 'Sets in each exercise'), h('div', { class: 'then-now' }, h('div', {}, h('small', {}, 'First time'), h('b', {}, String(first.sets)), h('small', {}, dateText(first.day))), h('span', { class: 'go' }, icon('right')), h('div', { class: more ? 'up' : '' }, h('small', {}, more ? 'Best' : 'Now'), h('b', {}, String(more ? best.sets : sets.at(-1).sets)), h('small', {}, dateText(more ? best.day : sets.at(-1).day))))),
      sets.length > 1 && chart({ title: 'Sets, day by day', days: sets.slice(-30).map((d) => d.day), values: sets.slice(-30).map((d) => d.sets), unit: 'sets', series: 'move' })),
    h('div', { class: 'stack' },
      grown.length > 0 && grown.length < list.length && segment([['grown', 'Stronger'], ['all', 'All exercises']], T.ui.strong || 'grown', (v) => { T.ui.strong = v; T.ui.draw(); }, 'Exercises'),
      h('div', { class: 'strong-list' }, show.map((x) => h('button', { type: 'button', class: 'card strong', 'data-id': x.id, onclick: () => openOne(x) }, h('span', { class: 'shot' }, picture(x)),
        h('span', { class: 'grow' }, h('b', {}, nameOf(x)), h('small', {}, text(x.id, x.first), x.grow > 0 && [icon('next'), h('b', {}, text(x.id, x.best))]), h('small', { class: 'muted' }, x.days.length === 1 ? '1 day' : `${x.days.length} days`)), x.grow > 0 && pill(x.grow)))))));
}
