// "If I follow my plan": calories eaten and burned on each coming day, and the weight that goes with it.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, pic, button, segment, sheet, nice, dateText, count, bar } from './ui.js';
import { chart } from './charts.js';
import { planOutlook, countedExercise, KCAL_PER_KG } from './health.js';
import { kilos, showGap } from './goal.js';
import { kcalAll } from './swap.js';
import { addDays } from './cycle.js';

// A food plan is finished when breakfast, lunch and dinner are there, or most of the calories.
export const outlook = (span) => {
  const plan = T.plan();
  const rows = T.datesFrom(S.today(), span).map((day) => {
    const food = T.dayFood(day);
    return { day, food: food.total.kcal, ready: food.total.kcal >= plan.target * 0.75 || ['breakfast', 'lunch', 'dinner'].every((slot) => food.meals[slot].rows.length), exercise: Math.max(kcalAll(T.planOn(day).list), T.exerciseBurn(day)) };
  });
  return planOutlook(rows, { tdee: plan.tdee, weight: T.weightNow(), counted: countedExercise(T.profile(), T.weightNow()) });
};
const same = (kcal) => Math.abs(kcal) < 20;
const signed = (kcal) => (same(kcal) ? '0 g' : `${kcal > 0 ? '−' : '+'}${kilos(kcal)}`);

// Eaten and burned, one pair of bars for each day
function pairs(out) {
  const most = Math.max(...out.days.flatMap((d) => [d.eat, d.burn]));
  return h('div', { class: 'out-bars' }, out.days.map((d) => {
    const name = dateText(d.day, { weekday: 'short' });
    const text = `${name}: eat ${nice(d.eat)}, burn ${nice(d.burn)} calories, ${signed(d.gap)}`;
    return h('div', { class: 'out-day', role: 'img', 'aria-label': text, title: text },
      h('span', { class: 'out-pair' }, h('i', { class: 'eat', style: `height:${(d.eat / most) * 100}%` }), h('i', { class: 'burn', style: `height:${(d.burn / most) * 100}%` })), h('small', {}, name), h('b', { class: d.gap > 0 ? 'less' : '' }, signed(d.gap)));
  }));
}
const line = (out) => chart({ title: 'Predicted weight', days: [S.today(), ...out.days.map((d) => addDays(d.day, 1))], values: [T.weightNow(), ...out.days.map((d) => d.kg)], kind: 'line', unit: 'kg', series: 'weight', format: (v) => v.toFixed(1) });

function openDays(out) {
  sheet('Day by day', () => [
    h('div', { class: 'card day-table out-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Day', 'Eat', 'Body', 'Workout', 'Change', 'Weight'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, out.days.map((d) => h('tr', {}, h('th', { scope: 'row' }, d.day === S.today() ? 'Today' : dateText(d.day, { weekday: 'short' }), h('small', {}, dateText(d.day))), h('td', {}, `${nice(d.eat)}${d.own ? '' : '*'}`), h('td', {}, nice(d.body)), h('td', {}, nice(d.exercise)), h('td', { class: d.gap > 0 ? 'less' : '' }, signed(d.gap)), h('td', {}, d.kg.toFixed(1))))))),
    out.days.some((d) => !d.own) && h('p', { class: 'muted small center' }, '* Not planned yet. Your average planned food and the workouts of this week are used.'),
    h('p', { class: 'muted small center' }, 'This is an estimate. The scale also moves with water and salt.')], { full: true, hint: 'If you follow your plan' });
}

export function outlookCard() {
  if (!showGap()) return null;
  const chosen = T.ui.outSpan || 7;
  const goal = T.plan().goalKg;
  let span = chosen;
  let out = outlook(span);
  // The plan ends at the goal weight, the prediction does not go past it.
  const way = goal && Math.sign(T.weightNow() - goal);
  const there = out && goal ? out.days.findIndex((d) => (d.kg - goal) * way <= 0) : -1;
  if (there >= 0) { span = there + 1; out = outlook(span); }
  const head = h('h2', {}, 'If I follow my plan');
  if (!out) return h('section', { class: 'card outlook' }, head, h('div', { class: 'row' }, pic('🍽️', 'l'), h('p', { class: 'muted grow' }, 'Plan breakfast, lunch and dinner for one day. Then you see your weight prediction here.')), button('Plan my food', () => { T.ui.page = 'food'; T.ui.day = S.today(); T.ui.foodTab = null; T.ui.draw(); scrollTo(0, 0); }, { kind: 'primary wide tall', icon: 'plus' }));
  const plan = T.plan();
  const kcal = out.kg * KCAL_PER_KG;
  const now = T.weightNow();
  const still = same(kcal / span);
  const most = Math.max(out.eat, out.burn);
  const use = (art, name, value, key, hint) => h('div', { class: `use ${key}` }, pic(art), h('div', { class: 'grow' }, h('div', { class: 'row between' }, h('span', {}, name), count(`out-${key}`, value, (v) => `${nice(v)} cal`, 'b')), bar(`out-bar-${key}`, value / most, 'big'), hint && h('small', {}, hint)));
  const perWeek = (out.kg / span) * 7;
  const low = out.eat < plan.floor - 50;
  return h('section', { class: 'card outlook' }, head,
    segment([[7, '1 week'], [28, '4 weeks'], [84, '12 weeks']], chosen, (v) => { T.ui.outSpan = v; T.ui.draw(); }, 'How long'),
    h('div', { class: 'row out-top' }, pic('⚖️', 'l'), h('div', { class: 'grow' }, h('small', {}, still ? 'Your weight' : `You ${out.kg > 0 ? 'lose' : 'gain'} about`), h('div', { class: 'goal-days' }, h('strong', {}, still ? 'stays the same' : kilos(kcal))), !still && h('small', {}, `${now.toFixed(1)} to ${(now - out.kg).toFixed(1)} kg by ${dateText(addDays(S.today(), span))}`))),
    there >= 0 && !low && h('p', { class: 'ok' }, h('i', { class: 'okmark' }, icon('check')), `You reach your goal of ${goal} kg in about ${span} ${span === 1 ? 'day' : 'days'}.`),
    out.low > 0 && h('p', { class: 'muted small' }, `Bodies differ: most likely between ${kilos(out.low * KCAL_PER_KG)} and ${kilos(out.high * KCAL_PER_KG)}.`),
    low && h('p', { class: 'note warn' }, `Your food plan is below ${nice(plan.floor)} calories a day, your safe limit. Please add some food.`),
    !low && perWeek > 1 && h('p', { class: 'note warn' }, 'This is more than 1 kg a week. That is fast. Please eat a little more.'),
    use('🍽️', 'You eat in a day', out.eat, 'eaten'), use('🔥', 'You burn in a day', out.burn, 'used', `Body ${nice(out.body)} + workout ${nice(out.exercise)}`),
    span > 7 ? line(out) : pairs(out),
    button('See each day', () => openDays(out), { icon: 'calendar', kind: 'wide' }));
}
