// Eating, burning and days to the goal, in one place.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, stepper, chip, nice, dateText, sheet, pic, bar, count } from './ui.js';
import { forecast, extraBurn, KCAL_PER_KG } from './health.js';
import { CARDIO_BY_ID, cardioFor, kcalIn, canDo } from './exercises.js';
import { addDays } from './cycle.js';

export const kilos = (kcal) => { const kg = Math.abs(kcal) / KCAL_PER_KG; return kg < 1 ? `${Math.round((kg * 1000) / 10) * 10} g` : `${kg.toFixed(1)} kg`; };
const finish = (days) => dateText(addDays(S.today(), days), { day: 'numeric', month: 'short', year: 'numeric' });
// Someone who should not count a food gap does not see one.
export const showGap = () => !T.profile().conditions.some((c) => ['eating', 'pregnant', 'breastfeeding'].includes(c));

const usual = () => ({ food: T.plan().target, extra: extraBurn(T.profile(), T.weightNow(), T.planBurn()) });
export const daysToGoal = () => (showGap() ? forecast(T.profile(), T.weightNow(), usual()) : null);

// Change food or exercise and see the days move.
export const openTrial = () => sheet('What if?', () => trialCards() || h('p', { class: 'empty muted' }, 'Set a goal weight first.'), { full: true, hint: 'Eat less or move more, and see the days' });
let trial = null;
function trialCards() {
  const plan = T.plan();
  const p = T.profile();
  const now = daysToGoal();
  if (!now) return null;
  const weight = T.weightNow();
  const lose = plan.goal === 'lose';
  if (!trial || trial.from !== plan.target) trial = { from: plan.target, food: plan.target, id: p.move.cardio.find((id) => canDo(CARDIO_BY_ID[id], p.conditions)) || 'walk', mins: 0 };
  const big = h('div', { class: 'card what-if', role: 'status' });
  const sum = h('div', { class: 'card list-card' });
  const tell = h('div', {});
  const burn = h('b', { class: 'num' });
  const kinds = h('div', { class: 'chips' });
  const use = button('Use this food target', () => T.saveProfile({ ownTarget: trial.food }), { kind: 'primary wide tall', icon: 'check' });
  const draw = () => {
    const more = kcalIn(trial.id, trial.mins, weight);
    const base = usual();
    const out = forecast(p, weight, { food: trial.food, extra: base.extra + more });
    const changed = trial.food !== plan.target || trial.mins > 0;
    const saved = changed && out.days && now.days ? now.days - out.days : 0;
    const line = (name, value) => h('div', { class: 'row between' }, h('span', {}, name), h('b', {}, value));
    big.replaceChildren(h('div', { class: 'row' }, pic('🎯', 'l'), h('div', { class: 'grow' }, h('small', {}, `${weight} to ${out.goalKg} kg`), h('div', { class: 'goal-days' }, out.days ? [count('trial', out.days), h('span', {}, ' days')] : h('b', {}, 'Not this way')))),
      h('p', { class: 'muted' }, out.days ? `About ${finish(out.days)}` : lose ? 'You eat as much as you use.' : 'You need to eat more than you use.'),
      ...(Math.abs(saved) > 0 && !out.fast ? [h('b', { class: `pill ${saved > 0 ? 'good' : ''}` }, saved > 0 ? `${nice(saved)} days sooner` : `${nice(-saved)} days later`)] : []));
    sum.replaceChildren(line('Your body uses', `${nice(plan.tdee + base.extra)} cal`), ...(more ? [line('Extra exercise', `+ ${nice(more)} cal`)] : []), line('You eat', `${nice(trial.food)} cal`),
      line(lose ? 'Less than you use' : 'More than you use', `${nice(Math.max(0, out.gap))} cal`), line(lose ? 'You lose in a week' : 'You gain in a week', `${out.days ? out.perWeek.toFixed(2) : 0} kg`));
    tell.replaceChildren(...[out.fast && h('p', { class: 'note warn' }, lose ? `Half a kilo a week is the safe speed. You can eat about ${nice(Math.round((out.gap - 550) / 10) * 10)} calories more a day.` : 'Half a kilo a week is enough. You can eat a little less.')].filter(Boolean));
    burn.textContent = `${nice(more)} cal`;
    use.hidden = trial.food === plan.target;
    kinds.hidden = !trial.mins;
  };
  const drawKinds = () => kinds.replaceChildren(...cardioFor(p.move).filter((c) => canDo(c, p.conditions)).map((c) => chip(c.name, c.id === trial.id, () => { trial.id = c.id; drawKinds(); draw(); })));
  const least = Math.max(plan.floor, 0);
  drawKinds();
  draw();
  return [big, tell,
    h('section', { class: 'card' }, h('div', { class: 'row' }, pic('🍽️'), h('h2', { class: 'grow' }, 'Food a day')), stepper(trial.food, (v) => { trial.food = v; draw(); }, { min: Math.min(least, plan.target), max: 5000, step: 50, unit: 'cal', label: 'Food a day' }), use),
    h('section', { class: 'card' }, h('div', { class: 'row' }, pic('👟'), h('h2', { class: 'grow' }, 'Extra exercise a day'), burn), stepper(trial.mins, (v) => { trial.mins = v; draw(); }, { min: 0, max: 120, step: 10, unit: 'min', label: 'Extra exercise' }), kinds),
    sum, h('p', { class: 'muted small center' }, 'This is an estimate. Your weight can move up and down from day to day.')];
}

// Every day: eaten, burned, and what it means for weight.
export function dayTable(days) {
  if (!showGap()) return null;
  const rows = days.map(T.dayBalance).filter((r) => r.eaten || r.exercise).reverse();
  const full = rows.filter((r) => r.full && r.day !== S.today());
  const total = full.reduce((sum, r) => sum + r.gap, 0);
  const gapText = (r) => (!r.full || r.day === S.today() ? '…' : `${r.gap >= 0 ? '−' : '+'}${kilos(r.gap)}`);
  return [
    full.length > 0 && h('div', { class: 'card what-if' }, h('div', { class: 'row' }, pic(total >= 0 ? '🔥' : '🍽️', 'l'), h('div', { class: 'grow' }, h('small', {}, `In ${full.length} ${full.length === 1 ? 'day' : 'days'}`), h('div', { class: 'goal-days' }, h('strong', {}, `${total >= 0 ? '−' : '+'}${kilos(total)}`)), h('small', {}, `You ate ${nice(Math.abs(total))} calories ${total >= 0 ? 'less' : 'more'} than you used`)))),
    rows.length ? h('div', { class: 'card day-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Day', 'Eaten', 'Exercise', 'Used', 'Weight'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, rows.slice(0, 31).map((r) => h('tr', {}, h('th', { scope: 'row' }, r.day === S.today() ? 'Today' : dateText(r.day)), h('td', {}, nice(r.eaten)), h('td', {}, nice(r.exercise)), h('td', {}, nice(r.used)), h('td', { class: r.full && r.gap >= 0 ? 'less' : '' }, gapText(r))))))) : h('p', { class: 'muted empty' }, 'Add your food and exercise. Every day will show here.'),
    rows.length > 0 && h('p', { class: 'muted small center' }, 'A day counts when you ate at least 600 calories. Today counts tomorrow.')];
}

// How far the goal is. With `act` the whole card is a button. `below` stands under the bar.
export function goalBox(act, below) {
  const goal = daysToGoal();
  if (!goal?.days) return null;
  const now = T.weightNow();
  const from = T.profile().startWeight ?? now;
  const done = from === goal.goalKg ? 0 : Math.min(1, Math.max(0, (from - now) / (from - goal.goalKg)));
  const inside = [h('div', { class: 'row' }, pic('🎯', 'l'), h('div', { class: 'grow' }, h('small', {}, `Goal ${goal.goalKg} kg`), h('div', { class: 'goal-days' }, count('goal-days', goal.days), h('span', {}, goal.days === 1 ? ' day left' : ' days left'))), act && h('span', { class: 'go' }, icon('right'))),
    bar('goal', Math.max(0.03, done), 'big'), h('div', { class: 'row between ends' }, h('small', {}, `Start ${from} kg`), h('small', {}, `About ${finish(goal.days)}`)), below];
  return act ? h('button', { type: 'button', class: 'card goal-box', onclick: act }, inside) : h('section', { class: 'card goal-box' }, inside);
}
