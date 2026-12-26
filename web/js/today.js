// The first screen: today's calories, a card for food and one for exercise, water and weight.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, iconButton, stepper, sheet, numberInput, field, nice, dateText, pic, band, bar, ring, count, glide, linkRow, party, pop, showBad, lastSheet } from './ui.js';
import { kcalAll, minutesOf, picture } from './swap.js';
import { scene, activeLook, LOOKS, lookFor, wishFor } from './theme.js';
import { foodCard, inviting } from './food.js';
import { dayDone } from './move.js';
import { titleOf } from './build.js';
import { mainOf } from './exercises.js';

// A ring that fills with the calories eaten
function calories(total, plan) {
  const left = Math.round(plan.target - total.kcal);
  const words = left >= 0 ? 'calories left' : 'calories over';
  const macro = (name, key, value, goal) => h('div', { class: `macro ${key}` }, h('div', {}, h('span', {}, name), h('b', {}, Math.round(value), h('small', {}, ` of ${goal} g`))), bar(`home-${key}`, goal ? value / goal : 0));
  return h('section', { class: 'card today' },
    ring('home-ring', plan.target ? total.kcal / plan.target : 0, { size: 206, wide: 22, over: left < 0, label: `${nice(Math.abs(left))} ${words}. Eaten ${nice(total.kcal)} of ${nice(plan.target)}.`, inside: [count('home-left', Math.abs(left)), h('span', {}, words)] }),
    h('div', { class: 'macros' }, macro('Protein', 'protein', total.protein, plan.macros.protein), macro('Carbs', 'carbs', total.carbs, plan.macros.carbs), macro('Fat', 'fat', total.fat, plan.macros.fat)));
}

export function openWeight() {
  let kg = T.weightNow();
  sheet('Weight today', ({ close }) => [
    h('div', { class: 'center' }, pic('scale', 'xxl')),
    h('label', { class: 'big-input' }, numberInput(kg, (v) => { kg = v; }, { 'aria-label': 'Weight in kg', autofocus: true, limits: [30, 250, 1, 'kg'] }), h('span', {}, 'kg')),
    button('Save', () => {
      if (!(kg >= 30 && kg <= 250)) return showBad(lastSheet());
      T.saveWeight(Math.round(kg * 10) / 10);
      return close();
    }, { kind: 'primary wide tall', icon: 'check' }),
  ]);
}

export function addWater(ml, from) {
  const goal = T.goalWater();
  const before = T.water(S.today());
  T.logWater(ml);
  if (before < goal && before + ml >= goal) party(document.querySelector('.water-card') || from);
}

function openWater() {
  sheet('Water', ({ redraw }) => {
    const drinks = S.list('water', S.today());
    return [
      h('div', { class: 'tiles', style: '--n:4' }, [150, 250, 500, 1000].map((ml) => h('button', { type: 'button', class: 'tile glass', onclick: () => { addWater(ml); redraw(); } }, pic('water', ml > 400 ? 'l' : ''), h('b', {}, ml === 1000 ? '1 litre' : `${ml} ml`)))),
      field('Daily goal', stepper(T.goalWater() / 1000, (v) => T.saveProfile({ waterGoal: v * 1000 }), { min: 1, max: 5, step: 0.25, unit: 'litres', label: 'Water goal' })),
      T.profile().conditions.some((c) => ['kidney', 'heart'].includes(c)) && h('p', { class: 'note warn' }, 'Ask your doctor how much water is right for you.'),
      drinks.length > 0 && [h('h3', {}, 'Today'), h('ul', { class: 'list' }, drinks.reverse().map((r) => h('li', {}, pic('water', 's'), h('b', { class: 'grow' }, `${r.data.ml} ml`), iconButton('trash', 'Remove', () => { S.remove(r.id); redraw(); }, { class: 'bad' }))))],
    ];
  });
}

// One number a day, like sleep or steps
export function daily(kind, title, art, unit, limits, hint) {
  const id = `${kind}:${S.today()}`;
  const saved = S.get(id)?.n;
  return h('button', { type: 'button', class: 'card mini', onclick: () => {
    let n = saved ?? null;
    sheet(title, ({ close }) => [h('div', { class: 'center' }, pic(art, 'xl')), h('label', { class: 'big-input' }, numberInput(n, (v) => { n = v; }, { 'aria-label': title, autofocus: true, limits: [...limits, kind === 'sleep' ? 1 : 0, unit] }), h('span', {}, unit)), h('p', { class: 'muted center' }, hint),
      button('Save', () => { if (!(n >= limits[0] && n <= limits[1])) { showBad(lastSheet()); return; } S.put(kind, { n }, { id }); close(); }, { kind: 'primary wide tall', icon: 'check' })]);
  } }, h('span', { class: `go ${saved === undefined ? 'plus' : ''}` }, icon(saved === undefined ? 'plus' : 'right')), pic(art), h('small', {}, title), saved === undefined ? h('b', { class: 'title' }, 'Add') : h('strong', {}, saved.toLocaleString('en-IN'), h('small', {}, ` ${unit}`)));
}

// The water goes up like a small sea
function waterCard(day) {
  const ml = T.water(day);
  const goal = T.goalWater();
  const wave = '<svg viewBox="0 0 800 22" preserveAspectRatio="none"><path d="M0 12C50 0 100 0 200 12S350 24 400 12S500 0 600 12S750 24 800 12V22H0Z"/></svg>';
  const sea = h('div', { class: 'sea', 'aria-hidden': 'true', html: wave + wave });
  glide('water', Math.min(1, ml / goal), (v) => { sea.style.transform = `translateY(${100 - 6 - v * 54}%)`; }, 1200);
  return h('section', { class: 'card water-card' }, sea, h('button', { type: 'button', class: 'whole', 'aria-label': 'All about water', onclick: openWater }),
    h('div', {}, h('small', {}, 'Water'), h('div', {}, count('water-glasses', Math.floor(ml / 250), (v) => String(Math.floor(v + 0.001))), h('span', {}, ` of ${Math.ceil(goal / 250)}`))),
    h('button', { type: 'button', class: 'add-one', 'aria-label': 'Add 1 glass', title: 'Add 1 glass', onclick: (e) => { pop(e.currentTarget); addWater(250); } }, icon('plus')));
}

// The weight now and how far the goal is, in one card
function weightCard(go) {
  const p = T.profile();
  const now = T.weightNow();
  const goal = p.goalWeight;
  const from = p.startWeight ?? now;
  const way = goal && from !== goal ? Math.min(1, Math.max(0.03, (from - now) / (from - goal))) : 0;
  return h('section', { class: 'card weight-card' }, h('button', { type: 'button', class: 'whole', 'aria-label': 'My progress', onclick: () => go('progress') }), h('div', {}, h('small', {}, 'Weight'), h('div', { class: 'weight-now' }, count('home-kg', now, (v) => v.toFixed(1)), h('span', {}, ' kg'))),
    goal && h('div', { class: 'way-to' }, bar('home-goal', way), h('small', {}, `Goal ${goal} kg`)),
    h('button', { type: 'button', class: 'add-one', 'aria-label': 'Add my weight', title: 'Add my weight', onclick: openWeight }, icon('plus')));
}

// The meal that comes next: an eaten one makes place for the one after it.
function nextMeal(day) {
  const now = T.mealNow();
  const waits = (slot) => T.mealOn(slot, day).left.length > 0;
  if (now === 'breakfast' && waits('morning')) return 'morning';
  const order = ['breakfast', 'lunch', 'snack', 'dinner'];
  const eaten = (slot) => { const meal = T.mealOn(slot, day); return meal.rows.length > 0 && !meal.left.length; };
  return order.slice(order.indexOf(now)).find((slot) => !eaten(slot)) || (waits('bed') ? 'bed' : 'dinner');
}

// The exercise of today. Like the food card it only invites and opens its page.
function moveCard(day, act) {
  const { list } = T.planOn(day);
  const some = list?.length > 0;
  const [title, small] = !some ? ['Let us get moving', 'Yoga, dance, weights'] : dayDone(day) ? ['You did it today', titleOf(list)] : [titleOf(list), `${minutesOf(list)} min, ${nice(kcalAll(list))} cal`];
  return h('button', { type: 'button', class: 'card explore move-card', onclick: act }, picture(some ? mainOf(list)[0] || list[0] : { id: 'jacks' }, false), ...inviting('move', 'Exercise', title, small));
}

export function todayPage(go) {
  const p = T.profile();
  const day = S.today();
  const plan = T.plan();
  const look = activeLook(day);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const wish = look === lookFor(day) ? wishFor(day) : '';
  const top = band(p.name || hello, null, { small: wish || (p.name ? hello : dateText(day, { weekday: 'long', day: 'numeric', month: 'long' })) });

  // The period shows only in the days when it matters
  const info = p.cycle && T.cycleNow(day);
  const near = info && (info.bleeding || info.late > 0 || info.soon || info.daysToNext <= 3);
  const cycle = near && linkRow('🩸', 'c-pnk', 'Period', info.bleeding ? `Day ${info.cycleDay}, some care for you` : info.late > 0 ? `${info.late} days late` : info.soon ? 'Can start any day now' : `In ${info.daysToNext} ${info.daysToNext === 1 ? 'day' : 'days'}`, () => go('cycle'));
  const slot = nextMeal(day);
  const warn = T.warnings();
  const seen = p.warnSeen === true || p.warnSeen === warn.join(' ');
  return h('main', { class: `page home ${LOOKS[look] ? 'festive' : ''} ${LOOKS[look]?.garland ? 'garlanded' : ''}` }, LOOKS[look] && scene(look), top, h('div', { class: 'body' },
    warn.length > 0 && !seen && h('div', { class: 'note warn' }, h('span', {}, warn[0]), iconButton('x', 'Hide', () => T.saveProfile({ warnSeen: warn.join(' ') }))),
    calories(T.eatenTotal(day), plan), foodCard(slot, day, () => go('food')), moveCard(day, () => go('move')), cycle, h('div', { class: 'home-two' }, waterCard(day), weightCard(go))));
}
