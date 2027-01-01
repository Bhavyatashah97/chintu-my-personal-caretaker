// Eating, burning and days to the goal, in one place.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, nice, dateText, pic, bar, count } from './ui.js';
import { forecast, extraBurn, KCAL_PER_KG } from './health.js';
import { addDays } from './cycle.js';

export const kilos = (kcal) => { const kg = Math.abs(kcal) / KCAL_PER_KG; return kg < 1 ? `${Math.round((kg * 1000) / 10) * 10} g` : `${kg.toFixed(1)} kg`; };
const finish = (days) => dateText(addDays(S.today(), days), { day: 'numeric', month: 'short', year: 'numeric' });
// Someone who should not count a food gap does not see one.
export const showGap = () => !T.profile().conditions.some((c) => ['eating', 'pregnant', 'breastfeeding'].includes(c));

const usual = () => ({ food: T.plan().target, extra: Math.max(T.plan().move, extraBurn(T.profile(), T.weightNow(), T.planBurn())) });
export const daysToGoal = () => (showGap() && T.hasWeight() ? forecast(T.profile(), T.weightNow(), usual()) : null);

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
