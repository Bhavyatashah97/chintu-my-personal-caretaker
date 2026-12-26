// The helper makes the workout: for one day, for a week or for a month. The person sees it first, can change every exercise, and then saves it.
import * as S from './store.js';
import * as T from './state.js';
import { h, button, sheet, chip, nice, dateText, helper, tickBox, days as dayRow, lastSheet } from './ui.js';
import { TIMES, GEAR, DAYS, AROUND_MINUTES, mainOf, withAround } from './exercises.js';
import { makeWorkouts } from './workplan.js';
import { blockName, partsGrid, saveChoices, aroundCard, aroundRow } from './build.js';
import { kcalAll, minutesOf, openSwap, factIcons } from './swap.js';
import { making } from './making.js';
import { addDays } from './cycle.js';
import { NAME } from './helper.js';
import { living } from './alive.js';

const SPANS = [[1, 'day', 1], [7, 'week', 1], [30, 'month', 4]];
const long = (day) => dateText(day, { weekday: 'long' });

export function askWorkout(date = S.today()) {
  const p = T.profile();
  const from = date < S.today() ? S.today() : date;
  const today = T.weekday(from);
  let span = 1;
  let minutes = p.move.level === 1 ? 30 : 60;
  let gear = p.move.styles.filter((s) => GEAR[s]);
  if (!gear.length) gear = ['none'];
  const days = [0, 2, 4].map((n) => (today + n) % 7);
  sheet(`${NAME} makes my workout`, ({ redraw, close }) => {
    const flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
    const go = () => {
      // The next days from this date, in their order
      const dates = span === 1 ? [from] : Array.from({ length: 7 }, (_, i) => addDays(from, i)).filter((d) => days.includes(T.weekday(d)));
      const [, name, weeks] = SPANS.find(([n]) => n === span);
      close();
      making(`Making your ${name === 'day' ? 'workout' : name}`, dates.map((d) => DAYS[T.weekday(d)][0]), () => preview(dates, weeks, { minutes, gear }), { pose: 'strong', around: ['🏋️‍♀️', '🏃', '🧘', '👟', '💪', '🚴'] });
    };
    return [
      h('div', { class: 'tiles spans', style: '--n:3', role: 'group', 'aria-label': 'For how long' }, SPANS.map(([n, name]) => h('button', { type: 'button', class: `tile span-${n} ${span === n ? 'on' : ''}`, 'aria-pressed': String(span === n), onclick: () => { span = n; redraw(); } },
        h('span', { class: 'span-days', 'aria-hidden': 'true' }, Array.from({ length: n }, () => h('i', {}))), h('b', {}, n > 1 ? `1 ${name}` : from === S.today() ? 'Today' : long(from)), tickBox()))),
      span > 1 && h('section', { class: 'stack' }, h('h2', {}, 'On which days?'), dayRow(DAYS.map((d, i) => ({ top: d, on: days.includes(i), onclick: () => { if (!days.includes(i)) days.push(i); else if (days.length > 1) days.splice(days.indexOf(i), 1); redraw(); } })), true),
        days.length === 7 && h('p', { class: 'note' }, 'Keep one day to rest. Your muscles grow then.')),
      h('section', { class: 'stack' }, h('h2', {}, 'Minutes a day'), h('div', { class: 'chips grid4' }, TIMES.map((t) => chip(String(t), minutes === t, () => { minutes = t; redraw(); }))), h('p', { class: 'muted small' }, `A warm-up and a cool-down of ${AROUND_MINUTES} minutes each come on top.`)),
      h('section', { class: 'stack' }, h('h2', {}, 'What do you have?'), h('div', { class: 'chips' }, Object.entries(GEAR).map(([id, name]) => chip(name, gear.includes(id), () => { gear = flip(gear, id); redraw(); })))),
      button('Make my workout', go, { kind: 'ai wide tall', disabled: !gear.length }),
    ];
  });
}

// What the last days trained, so other muscles get their turn
const trained = (from) => [1, 2].flatMap((n) => T.planOn(addDays(from, -n)).list.map((i) => i.part)).filter(Boolean);

function preview(dates, weeks, { minutes, gear }) {
  const p = T.profile();
  const create = () => makeWorkouts({ days: dates.length, minutes, goal: p.goal, move: p.move, gear, conditions: p.conditions, last: trained(dates[0]) }).map((list) => withAround(list, p));
  let plans = create();
  const had = dates.filter((d) => T.planOn(d).list.length);
  const one = dates.length === 1;
  sheet('My workout', ({ close, redraw }) => {
    const all = plans.flat();
    const put = (n, list, after) => { plans = plans.map((x, i) => (i === n ? list : x)); redraw(); after?.(); };
    const parts = (list) => { const main = mainOf(list); return [...new Set(main.map((i) => i.block))].map((b) => main.filter((i) => i.block === b)); };
    const around = (list, n, kind) => {
      const items = list.filter((i) => i.part === kind);
      if (!one && items.length) return aroundRow(kind, () => plans[n].filter((i) => i.part === kind), (k, now, after) => change(plans[n], n, now[k], now.length > 1, after), () => put(n, plans[n].filter((i) => i.part !== kind)));
      return aroundCard(kind, items, { add: () => put(n, withAround(list, p, [kind])), drop: () => put(n, list.filter((i) => i.part !== kind)), open: (k) => change(list, n, items[k], items.length > 1) });
    };
    // Another exercise for this one, or none
    const change = (list, n, item, canDrop, after) => {
      const at = list.indexOf(item);
      openSwap({ item, part: item.part, gear, taken: list.map((x) => x.id), pick: (x) => put(n, plans[n].map((y, i) => (i === at ? { ...x, part: item.part, block: item.block, ...(item.gear && { gear }) } : y)), after), drop: canDrop && (() => put(n, plans[n].filter((_, i) => i !== at), after)) });
    };
    const day = (list, n) => h('section', { class: 'stack made-day' }, !one && h('h2', { class: 'title' }, long(dates[n])),
      around(list, n, 'warmup'), partsGrid(parts(list).map((items) => ({ name: blockName(items[0].part), items, edit: (k) => change(list, n, items[k], mainOf(list).length > 1) }))), around(list, n, 'cooldown'));
    const save = () => { S.together(() => plans.forEach((list, n) => T.saveOwn(list, [T.weekday(dates[n])], weeks, dates[n]))); close(); T.ui.go('move'); T.ui.moveDay = T.weekday(dates[0]); T.ui.moveWeek = T.weekDays().includes(dates[0]) ? 0 : 1; T.ui.draw(); };
    return [
      h('div', { class: 'helper-hello' }, living('cheer'), h('p', {}, h('b', {}, one ? 'Your workout is ready!' : `Your ${weeks > 1 ? 'month' : 'week'} is ready!`), ' Change what you do not like.')),
      factIcons(['timer', nice(plans.reduce((sum, list) => sum + minutesOf(list), 0)), 'min'], ['fire', nice(kcalAll(all)), 'cal'], ['move', mainOf(all).length, mainOf(all).length === 1 ? 'exercise' : 'exercises']),
      plans.map(day),
      button('Make another workout', () => { plans = create(); redraw(); lastSheet()?.scrollTo(0, 0); }, { icon: 'swap', kind: 'wide' }),
      had.length > 0 && h('p', { class: 'note' }, `Save takes the place of your workout on ${had.map(long).join(', ')}.`),
      p.conditions.some((c) => !['hairfall', 'skin', 'lowd', 'acidity', 'constipation', 'sleep', 'metabolism'].includes(c)) && h('p', { class: 'note warn' }, 'Ask your doctor before you start.'),
      h('p', { class: 'note' }, 'Start slowly. Stop if you feel pain or dizzy.'),
      one ? h('div', { class: 'foot stack save-foot' }, saveChoices(plans[0], dates[0], close)) : h('div', { class: 'foot' }, button('Save', save, { icon: 'save', kind: 'primary wide tall' })),
    ];
  }, { full: true, hint: one ? dateText(dates[0], { weekday: 'long', day: 'numeric', month: 'long' }) : weeks > 1 ? `${dates.length} days a week, for ${weeks} weeks` : `${dates.length} days this week` });
}
