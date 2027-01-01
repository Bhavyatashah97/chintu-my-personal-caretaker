// "What will I weigh?": the weight of the coming weeks, and what eating less or walking more does to it.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, chip, segment, sheet, nice, dateText } from './ui.js';
import { wayChart } from './charts.js';
import { planOutlook, countedExercise, extraBurn } from './health.js';
import { kilos } from './goal.js';
import { kcalAll } from './swap.js';
import { kcalIn } from './exercises.js';
import { addDays } from './cycle.js';

// A food plan is finished when breakfast, lunch and dinner are there, or most of the calories.
// Before any day is planned, the calories of the plan are used. `extra` is what is eaten less or walked off each day.
export const outlook = (span, extra = 0) => {
  const plan = T.plan();
  const rows = T.datesFrom(S.today(), span).map((day) => {
    const food = T.dayFood(day);
    return { day, food: food.total.kcal, ready: food.total.kcal >= plan.target * 0.75 || ['breakfast', 'lunch', 'dinner'].every((slot) => food.meals[slot].rows.length), exercise: Math.max(kcalAll(T.planOn(day).list), T.exerciseBurn(day)) };
  });
  if (!rows.some((r) => r.ready)) for (const row of rows) Object.assign(row, { food: plan.target, ready: true });
  // Someone with a fast plan moves every day. What the planned workouts do not burn of it is added.
  const lift = Math.max(0, plan.move - extraBurn(T.profile(), T.weightNow(), rows.reduce((n, r) => n + r.exercise, 0) / span));
  const out = planOutlook(rows, { tdee: plan.tdee, weight: T.weightNow(), counted: countedExercise(T.profile(), T.weightNow()), extra: extra + lift });
  return { ...out, lift };
};
const same = (kcal) => Math.abs(kcal) < 20;
const signed = (kcal) => (same(kcal) ? '0 g' : `${kcal > 0 ? '−' : '+'}${kilos(kcal)}`);

function openDays(out) {
  sheet('Day by day', () => [
    h('div', { class: 'card day-table out-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Day', 'Eat', 'Burn', 'Change', 'Weight'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, out.days.map((d) => h('tr', {}, h('th', { scope: 'row' }, d.day === S.today() ? 'Today' : dateText(d.day, { weekday: 'short' }), h('small', {}, dateText(d.day))), h('td', {}, nice(d.eat)), h('td', {}, nice(d.burn + out.lift)), h('td', { class: d.gap > 0 ? 'less' : '' }, signed(d.gap)), h('td', {}, d.kg.toFixed(1))))))),
    h('p', { class: 'muted small center' }, 'This is an estimate. The scale also moves with water and salt.')], { full: true, hint: 'If you follow your plan' });
}

// The first day the goal weight is reached, or -1. The prediction does not go past it.
const reached = (out, goal) => { const way = goal && Math.sign(T.weightNow() - goal); return way ? out.days.findIndex((d) => (d.kg - goal) * way <= 0) : -1; };
// The fewest calories the plan may have: the safe floor, and not more than the speed allows
const least = (plan) => Math.max(plan.floor, plan.tdee - (plan.fast ? 750 : 550)) - 5;

const tried = { food: 0, walk: 0 };
export function outlookCard() {
  const box = h('div', { class: 'way-box' });
  const draw = () => {
    const plan = T.plan();
    const goal = plan.goalKg;
    const now = T.weightNow();
    const span = T.ui.outSpan || 28;
    const gain = plan.goal === 'gain';
    // Without a goal weight, or when it is reached, there is nothing to try.
    const open = plan.goal !== 'maintain';
    const usual = outlook(span);
    const safe = (n) => gain || usual.eat - n >= plan.floor - 5;
    if (!open || !safe(tried.food)) tried.food = 0;
    if (!open || gain) tried.walk = 0;
    const extra = gain ? -tried.food : tried.food + (tried.walk ? kcalIn('walk', tried.walk, now) : 0);
    const out = extra ? outlook(span, extra) : usual;
    const there = reached(out, goal);
    const end = there >= 0 ? goal : out.days.at(-1).kg;
    const parts = span === 28 ? 4 : 3;
    const pointsOf = (list, stop) => Array.from({ length: parts + 1 }, (_, i) => { const day = (span / parts) * i; return { name: i ? dateText(addDays(S.today(), day)) : 'Today', kg: !i ? now : stop >= 0 && day > stop ? goal : list.days[day - 1].kg }; });
    const less = now - end;
    const perWeek = ((now - out.days.at(-1).kg) / span) * 7;
    const pick = (name, key, value, off) => { const node = chip(name, tried[key] === value, () => { tried[key] = tried[key] === value ? 0 : value; draw(); }); node.disabled = !!off; return node; };
    const target = plan.target + (gain ? tried.food : -tried.food);
    const fits = tried.food > 0 && (gain ? target <= plan.tdee + 555 : target >= least(plan));
    box.replaceChildren(...[
      segment([[28, '1 month'], [84, '3 months']], span, (v) => { T.ui.outSpan = v; draw(); }, 'How long'),
      h('div', { class: 'way-say', role: 'status' }, h('div', { class: 'goal-days' }, h('strong', {}, end.toFixed(1)), h('span', {}, ' kg')),
        h('span', { class: 'grow' }, there >= 0 ? `Your goal, on ${dateText(addDays(S.today(), there + 1))}` : `on ${dateText(addDays(S.today(), span))}`),
        Math.abs(less) >= 0.1 && h('b', { class: `pill ${(less > 0) !== gain ? 'good' : ''}` }, icon(less > 0 ? 'down' : 'up'), `${Math.abs(less).toFixed(1)} kg`)),
      wayChart(pointsOf(out, there), extra ? pointsOf(usual, reached(usual, goal)) : null),
      usual.eat < plan.floor - 50 && h('p', { class: 'note warn' }, `Your food plan is below ${nice(plan.floor)} calories a day, your safe limit. Please add some food.`),
      Math.abs(perWeek) > 1.05 && h('p', { class: 'note warn' }, 'This is more than 1 kg a week. That is too fast. Slower is safer.'),
      open && h('b', {}, 'What if I…'),
      open && h('div', { class: 'chips tries' }, [100, 200].map((n) => pick(`Eat ${n} ${gain ? 'more' : 'less'}`, 'food', n, !safe(n))), !gain && [15, 30, 60].map((n) => pick(`Walk ${n} min`, 'walk', n))),
      open && !safe(100) && h('small', {}, 'You already eat the least that is safe. Walking helps.'),
      fits && button(`Eat ${nice(target)} cal a day from now`, () => { tried.food = 0; T.saveProfile({ ownTarget: target }); }, { kind: 'primary wide', icon: 'check' }),
      button('See each day', () => openDays(usual), { icon: 'calendar', kind: 'small' }),
    ].filter(Boolean));
  };
  draw();
  return box;
}
