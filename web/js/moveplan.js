// The exercise plan for a whole week or a whole month. Every day opens with one press.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, nice, dateText, band, page, segment, weekNav, askHelper } from './ui.js';
import { NAME } from './helper.js';
import { askWorkout } from './askworkout.js';
import { DAYS, isAround, mainOf } from './exercises.js';
import { titleOf } from './build.js';
import { nameOf, picture, setsText, kcalAll, minutesOf, bits, factIcons } from './swap.js';

export { partsOf, minutesOf } from './swap.js';
import { addDays } from './cycle.js';
import { weekText } from './food.js';

// All days of the month that is `away` months from the month of `day`
export function monthDates(day, away = 0) {
  const [year, month] = day.split('-').map(Number);
  const at = new Date(Date.UTC(year, month - 1 + away, 1, 12));
  const first = at.toISOString().slice(0, 10);
  const many = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 0, 12)).getUTCDate();
  return T.datesFrom(first, many);
}
export const weeksAway = (day, today = S.today()) => Math.round((new Date(`${T.weekDays(day)[0]}T12:00:00`) - new Date(`${T.weekDays(today)[0]}T12:00:00`)) / 604800000);

function openDay(day) { T.ui.moveWeek = weeksAway(day); T.ui.moveDay = T.weekday(day); T.ui.moveTab = null; T.ui.draw(); scrollTo(0, 0); }
const longDate = (day) => dateText(day, { weekday: 'long', day: 'numeric', month: 'long' });
const look = (day) => { const { list } = T.planOn(day); return { day, list, mins: minutesOf(list), kcal: kcalAll(list), done: T.workouts(day).some((r) => !r.data.pause) }; };
const doneMark = () => h('i', { class: 'okmark', role: 'img', 'aria-label': 'Done' }, icon('check'));

// "With warm-up and cool-down", in a few words
const aroundText = (list) => { const names = [['warmup', 'warm-up'], ['cooldown', 'cool-down']].filter(([part]) => list.some((i) => i.part === part)).map(([, name]) => name); return names.length && list.some(isAround) ? `With ${names.join(' and ')}` : ''; };

const weekCard = (d) => h('button', { type: 'button', class: `card plan-day ${d.day === S.today() ? 'now' : ''} ${d.list.length ? '' : 'free'}`, onclick: () => openDay(d.day) },
  h('span', { class: 'plan-date' }, h('b', {}, dateText(d.day, { weekday: 'long' })), h('small', {}, dateText(d.day)), d.done && doneMark()),
  d.list.length ? h('span', { class: 'plan-what' }, h('b', {}, titleOf(d.list)), bits(d.mins, d.kcal),
    h('span', { class: 'plan-moves' }, mainOf(d.list).map((item) => h('span', {}, h('span', { class: 'shot' }, picture(item)), h('span', {}, nameOf(item), h('small', {}, setsText(item) || (item.mins ? `${item.mins} min` : '')))))), aroundText(d.list) && h('small', { class: 'muted' }, aroundText(d.list)))
    : h('span', { class: 'plan-what' }, h('span', { class: 'muted' }, 'Rest day')),
  h('i', { class: 'go' }, icon('right')));

const monthCell = (d) => h('button', { type: 'button', class: `mday ${d.day === S.today() ? 'now' : ''} ${d.list.length ? 'full' : ''}`, onclick: () => openDay(d.day), 'aria-label': `${longDate(d.day)}, ${d.list.length ? `${titleOf(d.list)}, ${d.mins} minutes` : 'rest day'}${d.done ? ', done' : ''}` },
  h('b', {}, String(Number(d.day.slice(8))), d.done && doneMark()),
  d.list.length > 0 && [picture(mainOf(d.list)[0] || d.list[0]), h('span', { class: 'mday-name' }, titleOf(d.list)), h('small', {}, `${d.mins} min`)]);

export function movePlanTab(back) {
  const month = T.ui.moveTab === 'month';
  const today = S.today();
  const key = month ? 'moveMonth' : 'moveWeek';
  const away = T.ui[key] || 0;
  const [least, most] = month ? [-1, 2] : [-8, 12];
  const dates = month ? monthDates(today, away) : T.weekDays(addDays(today, away * 7));
  const all = dates.map(look);
  const busy = all.filter((d) => d.list.length);
  const sum = (what) => busy.reduce((n, d) => n + d[what], 0);
  const go = (n) => { T.ui[key] = away + n; T.ui.draw(); };
  return page(band('My exercise plan', null, { back }),
    h('section', { class: 'card plan-top' },
      segment([['week', 'Whole week'], ['month', 'Whole month']], month ? 'month' : 'week', (id) => { T.ui.moveTab = id; T.ui.draw(); }, 'Week or month'),
      weekNav(month ? dateText(dates[0], { month: 'long', year: 'numeric' }) : weekText(dates), { act: () => go(-1), off: away <= least, label: month ? 'Month before' : 'Week before' }, { act: () => go(1), off: away >= most, label: month ? 'Next month' : 'Next week' }),
      busy.length > 0 && factIcons(['move', busy.length, busy.length === 1 ? 'workout' : 'workouts'], ['timer', nice(sum('mins')), 'min'], ['fire', nice(sum('kcal')), 'cal'])),
    !busy.length && dates.at(-1) >= today && askHelper(() => askWorkout(dates[0] < today ? today : dates[0]), 'wide tall', `Ask ${NAME} to make my workout`),
    month ? h('section', { class: 'card move-month' }, DAYS.map((d) => h('small', { class: 'mday-top', 'aria-hidden': 'true' }, d)), Array.from({ length: T.weekday(dates[0]) }, () => h('i')), all.map(monthCell))
      : h('div', { class: 'plan-days' }, all.map(weekCard)));
}
