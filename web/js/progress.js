// Progress: the weight line, the goal, and what a normal day looks like.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, pic, button, segment, sheet, field, numberInput, toast, nice, dateText, band, page, count, bar, fold, linkRow } from './ui.js';
import { chart } from './charts.js';
import { learnFromProgress, weightTrend } from './health.js';
import { openWeight, daily } from './today.js';
import { dayTable, daysToGoal, openTrial, showGap } from './goal.js';
import { outlook, outlookCard } from './outlook.js';
import { editStep } from './settings.js';

const PARTS = { waist: 'Waist', hips: 'Hips', chest: 'Chest', arm: 'Arm', thigh: 'Thigh' };
const average = (list) => { const known = list.filter((v) => v !== null); return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null; };
// "↓ 1.1 kg" in green when it goes the right way
const change = (diff, unit, good = true) => h('b', { class: `pill ${good ? 'good' : ''}` }, icon(diff < 0 ? 'down' : 'up'), `${Math.abs(diff)} ${unit}`);

function openBody() {
  const list = S.list('body');
  const [now, first] = [list.at(-1)?.data, list[0]?.data];
  const data = { ...now };
  const moved = (id) => now?.[id] && first[id] && Math.round((now[id] - first[id]) * 10) / 10;
  sheet('My body size', ({ close }) => [
    h('p', { class: 'muted' }, now ? `Last time: ${dateText(list.at(-1).day)}` : 'Measure your waist once a week. It often changes before your weight does.'),
    T.profile().goalWaist && h('p', { class: 'note' }, pic('📏', 's'), h('b', { class: 'grow' }, `Waist goal: ${T.profile().goalWaist} cm`), now?.waist > T.profile().goalWaist && h('span', {}, `${Math.round((now.waist - T.profile().goalWaist) * 10) / 10} cm to go`)),
    h('div', { class: 'card sizes' }, Object.entries(PARTS).map(([id, name]) => h('label', { class: 'row' }, h('b', { class: 'grow' }, name), moved(id) ? change(moved(id), 'cm') : null, h('span', { class: 'with-unit' }, numberInput(data[id], (v) => { data[id] = v; }, { 'aria-label': `${name} in cm`, limits: [10, 250, 1, 'cm'] }), h('i', {}, 'cm'))))),
    h('div', { class: 'foot' }, button('Save', () => {
      const good = Object.fromEntries(Object.entries(data).filter(([, v]) => v >= 10 && v <= 250));
      if (!Object.keys(good).length) { toast('Add at least one number'); return; }
      S.put('body', good, { id: `body:${S.today()}` }); close();
    }, { kind: 'primary wide tall', icon: 'check' }))], { full: true });
}

export function openTarget() {
  const p = T.profile();
  let own = p.ownTarget || null;
  sheet('Calories for one day', ({ close }) => [h('p', { class: 'muted' }, `The app says ${nice(T.plan().target)} calories.`), field('My own number', numberInput(own, (v) => { own = v; }, { limits: [500, 6000, 0, 'cal'] }), 'Leave it empty to use the number from the app. It cannot go below a safe level.'),
    button('Save', () => { if (own && !(own >= 500 && own <= 6000)) { toast('Please check the number'); return; } T.saveProfile({ ownTarget: own || null }); close(); }, { kind: 'primary wide tall', icon: 'check' })]);
}

// What the body really uses, learned from the food and weight that were added.
function learning(redraw) {
  const p = T.profile();
  const since = T.lastDays(35)[0];
  const eaten = Object.fromEntries(T.lastDays(35).map((d) => [d, T.eatenTotal(d).kcal]));
  const out = learnFromProgress(p, T.weightNow(), T.weights().filter((w) => w.day >= since), eaten);
  const box = (...children) => h('section', { class: 'card' }, h('h2', {}, 'What your body really uses'), ...children);
  if (!out.ready) return box(h('p', { class: 'muted' }, `${{ weight: 'Add your weight at least 6 times', days: 'Keep going for 2 weeks', food: 'Add your food on most days' }[out.need]}. Then the app can count it.`));
  const old = p.tdeeShift || 0;
  return box(h('div', { class: 'goal-days' }, h('strong', {}, nice(out.real)), h('span', {}, ' cal a day')), h('p', { class: 'muted' }, `You ate about ${nice(out.eaten)} a day and your weight went ${out.perWeek < 0 ? 'down' : 'up'} ${Math.abs(out.perWeek).toFixed(1)} kg a week.`),
    Math.abs(out.shift - old) >= 50 && !p.ownTarget ? button('Use this for my plan', () => { T.saveProfile({ tdeeShift: out.shift }); redraw(); }, { kind: 'primary wide', icon: 'check' }) : h('p', { class: 'ok' }, icon('check'), 'Your plan already fits.'));
}

// BMI on a coloured line. The colours change at the numbers for Asian adults.
function bmiLine(bmi, label) {
  const [lo, hi] = [15, 35];
  const at = (v) => ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * 100;
  return h('section', { class: 'card bmi' }, h('div', { class: 'row between' }, h('div', { class: 'goal-days' }, h('strong', {}, String(bmi)), h('span', {}, ' BMI')), h('b', { class: 'pill' }, label)),
    h('div', { class: 'scale', 'aria-hidden': 'true' }, [['under', lo, 18.5], ['healthy', 18.5, 23], ['over', 23, 27.5], ['obese', 27.5, hi]].map(([id, a, b]) => h('i', { class: id, style: `flex:${b - a}` })), h('u', { style: `left:${at(bmi)}%` })),
    h('div', { class: 'scale-text' }, [18.5, 23, 27.5].map((v) => h('small', { style: `left:${at(v)}%` }, String(v)))));
}
export const openNumbers = () => sheet('My numbers', ({ close, redraw }) => {
  const plan = T.plan();
  const box = (art, value, name) => h('div', { class: 'card num-box' }, pic(art), h('strong', {}, nice(value)), h('small', {}, name));
  return [
    h('div', { class: 'three' }, box('😴', plan.bmr, 'at rest (BMR)'), box('🔥', plan.tdee, 'used in a day'), box('🍽️', plan.target, T.profile().ownTarget ? 'your own number' : 'to eat')),
    bmiLine(plan.bmi, plan.band.label),
    [...plan.doctor, ...plan.notes].map((t) => h('p', { class: 'note warn' }, t)),
    learning(redraw),
    button('Change calories for one day', () => { close(); openTarget(); }, { kind: 'wide', icon: 'edit' }),
  ];
}, { full: true, hint: 'Calories in one day' });

const openCharts = (days) => sheet('More charts', () => {
  const of = (get) => days.map((d) => get(d) || null);
  return h('div', { class: 'charts' },
    chart({ title: 'Calories eaten', days, values: of((d) => T.eatenTotal(d).kcal), unit: 'cal', series: 'food', format: nice, mark: { name: 'Plan', value: T.plan().target }, empty: 'Add food to see your days.' }),
    chart({ title: 'Water in litres', days, values: of((d) => T.water(d) / 1000), unit: 'litres', series: 'water', mark: { name: 'Goal', value: T.goalWater() / 1000 }, empty: 'Add water to see your days.' }),
    chart({ title: 'Exercise in minutes', days, values: of((d) => T.workouts(d).reduce((a, r) => a + r.data.mins, 0)), unit: 'minutes', series: 'move', format: nice, empty: 'Your workouts will show here.' }),
    chart({ title: 'Calories burned in exercise', days, values: of(T.exerciseBurn), unit: 'cal', series: 'burn', format: nice, empty: 'Your workouts will show here.' }));
}, { full: true, hint: `Last ${days.length} days` });

// What the body uses and what was eaten, as two bars
function normalDay(days, slope) {
  const full = days.map(T.dayBalance).filter((r) => r.full && r.day !== S.today());
  if (!full.length) return h('section', { class: 'card normal' }, h('h2', {}, 'A normal day'), h('div', { class: 'row' }, pic('🍽️', 'l'), h('p', { class: 'muted grow' }, 'Tick the food you eat for one full day. Your numbers show here the next day.')));
  const [used, eaten] = [average(full.map((r) => r.used)), average(full.map((r) => r.eaten))];
  const most = Math.max(used, eaten);
  const line = (art, name, value, key) => h('div', { class: `use ${key}` }, pic(art), h('div', { class: 'grow' }, h('div', { class: 'row between' }, h('span', {}, name), count(`day-${key}`, value, (v) => `${nice(v)} cal`, 'b')), bar(`day-bar-${key}`, value / most, 'big')));
  return h('section', { class: 'card normal' }, h('header', {}, h('h2', {}, 'A normal day'), showGap() && h('b', { class: 'pill good' }, `${nice(Math.abs(used - eaten))} ${used >= eaten ? 'less' : 'more'}`)),
    showGap() && line('🔥', 'You use', used, 'used'), line('🍽️', 'You eat', eaten, 'eaten'),
    slope !== null && h('p', { class: 'muted' }, `You ${slope <= 0 ? 'lose' : 'gain'} ${Math.abs(slope).toFixed(2)} kg in a week.`));
}

export function progressPage() {
  const range = T.ui.range || 30;
  const days = T.lastDays(range);
  const p = T.profile();
  const all = T.weights();
  const byDay = new Map(all.map((w) => [w.day, w.kg]));
  const recent = all.filter((w) => w.day >= days[0]);
  const slope = recent.length > 2 ? weightTrend(recent) * 7 : null;
  const diff = recent.length > 1 ? Math.round((recent.at(-1).kg - recent[0].kg) * 10) / 10 : 0;
  const right = { lose: diff < 0, gain: diff > 0 }[T.plan().goal] ?? true;
  const goal = daysToGoal();
  const from = p.startWeight ?? T.weightNow();
  const way = p.goalWeight && from !== p.goalWeight ? Math.min(1, Math.max(0.03, (from - T.weightNow()) / (from - p.goalWeight))) : 0;
  const out = showGap() && outlook(28);
  const out4 = out && Math.abs(out.kg) >= 0.1 ? `About ${(T.weightNow() - out.kg).toFixed(1)} kg in 4 weeks` : 'Your weight in the coming weeks';
  const eat = average(days.map(T.dayBalance).filter((r) => r.full && r.day !== S.today()).map((r) => r.eaten)); // the same days as in the card
  const row = (id, art, title, small, inside) => fold(`progress:${id}`, { art, title, small }, inside);
  // First where the person stands, then one closed row for each question.
  return page(band('Progress'), h('div', { class: 'halves progress' },
    h('div', { class: 'stack' },
      h('section', { class: 'card stand' },
        h('div', { class: 'stand-top' }, h('div', { class: 'weight-now' }, h('small', {}, 'My weight'), h('div', {}, count('progress-kg', T.weightNow(), (v) => v.toFixed(1)), h('span', {}, ' kg'), diff !== 0 && change(diff, 'kg', right))), button('Add weight', openWeight, { icon: 'plus', kind: 'primary small' })),
        p.goalWeight ? [bar('goal', way, 'big'), h('div', { class: 'row between' }, h('button', { type: 'button', class: 'plain-link', onclick: () => editStep('goal') }, `Goal ${p.goalWeight} kg`, icon('edit')), goal?.days > 0 && h('small', {}, `${nice(goal.days)} days left`))] : button('Set my goal', () => editStep('goal'), { icon: 'target', kind: 'small' })),
      slope !== null && slope < -1 && h('p', { class: 'note warn' }, 'You are losing more than 1 kg a week. That is fast. Please eat all the calories of your plan, and see a doctor if you are not trying to lose this much.'),
      chart({ title: 'My weight line', days, values: days.map((d) => byDay.get(d) ?? null), kind: 'line', unit: 'kg', series: 'weight', mark: p.goalWeight && { name: 'Goal', value: p.goalWeight }, empty: 'Add your weight to see the line.',
        below: segment([[7, '7 days'], [30, '30 days'], [90, '90 days']], range, (v) => { T.ui.range = v; T.ui.draw(); }, 'Time') })),
    h('div', { class: 'stack folds' },
      showGap() && row('next', '✨', 'What will I weigh?', out4, () => outlookCard()),
      row('day', '🍽️', 'Do I eat enough?', eat ? `You eat about ${nice(eat)} cal a day` : 'Your normal day', () => [normalDay(days, slope), showGap() && button('See every day', () => sheet('Every day', () => dayTable(days), { full: true, hint: `Last ${range} days` }), { icon: 'calendar', kind: 'small' })]),
      row('sleep', '😴', 'Sleep and steps', 'Write down today', () => h('div', { class: 'pair-cards' }, daily('sleep', 'Sleep', '😴', 'hours', [0, 24], 'Most adults need 7 hours or more.'), daily('steps', 'Steps', '👟', 'steps', [0, 100000], 'From your phone or watch.'))),
      h('div', { class: 'card rows' }, linkRow('📏', 'c-cor', 'My body size', null, openBody), linkRow('🔥', 'c-yel', 'My numbers', null, openNumbers), linkRow('progress', 'c-sky', 'Food, water and exercise charts', null, () => openCharts(days)), goal?.days > 0 && linkRow('🎯', 'c-mint', 'What if I eat less or move more?', null, openTrial)))));
}
