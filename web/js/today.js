// The first screen: the goals of today, water, steps, sleep and mood, a card for food and one for exercise.
import { herNear, herLine } from './herperiod.js';
import * as S from './store.js';
import * as T from './state.js';
import { h, helper, icon, button, iconButton, stepper, sheet, numberInput, field, nice, dateText, pic, band, bar, ring, linkRow, party, pop, showBad, lastSheet } from './ui.js';
import { picture } from './swap.js';
import { scene, activeLook, LOOKS, lookFor, wishFor } from './theme.js';
import { foodCard, inviting } from './food.js';
import { dayDone, moveState, fastDay } from './dayparts.js';
import { goalsOn, HABITS, onDay } from './habits.js';
import { openSleep } from './tracker.js';
import { openSteps } from './steps.js';
import { careDay, dayNow, MOODS } from './caring.js';
import { ACTS, feel, moodFaces } from './careacts.js';
import { titleOf } from './build.js';
import { mainOf } from './exercises.js';

import { afterWeight, oddWeight } from './insight.js';

export function openWeight() {
  let kg = T.hasWeight() ? T.weightNow() : null;
  let sure = false; // the number was far from the last one, and the person is asked once more
  let said = '';
  sheet('Weight today', ({ close, redraw }) => (said ? [h('div', { class: 'center' }, helper('cheer')), h('p', { class: 'center title', role: 'status' }, said), button('Okay', close, { kind: 'primary wide tall', icon: 'check' })] : [
    h('div', { class: 'center' }, pic('scale', 'xxl')),
    h('label', { class: 'big-input' }, numberInput(kg, (v) => { kg = v; }, { 'aria-label': 'Weight in kg', autofocus: true, limits: [30, 250, 1, 'kg'] }), h('span', {}, 'kg')),
    sure && h('p', { class: 'note warn', role: 'alert' }, `Last time it was ${T.weights().at(-1).kg} kg. Is ${kg} kg right?`),
    button(sure ? 'Yes, save it' : 'Save', () => {
      if (!(kg >= 30 && kg <= 250)) return showBad(lastSheet());
      kg = Math.round(kg * 10) / 10;
      const last = !sure && oddWeight(kg);
      if (last) { sure = true; return redraw(); }
      const before = T.weights().at(-1)?.kg;
      T.saveWeight(kg);
      said = afterWeight(kg, before);
      return redraw();
    }, { kind: 'primary wide tall', icon: 'check' }),
  ]));
}

export function addWater(ml, from) {
  const goal = T.goalWater();
  const before = T.water(S.today());
  T.logWater(ml);
  if (before < goal && before + ml >= goal) party(document.querySelector('.daily.of-water') || from);
}

export function openWater(day = S.today()) {
  const now = day === S.today();
  sheet('Water', ({ redraw }) => {
    const drinks = S.list('water', day);
    return [
      h('div', { class: 'tiles', style: '--n:4' }, [150, 250, 500, 1000].map((ml) => h('button', { type: 'button', class: 'tile glass', onclick: () => { if (now) addWater(ml); else T.logWater(ml, day); redraw(); } }, pic('water', ml > 400 ? 'l' : ''), h('b', {}, ml === 1000 ? '1 litre' : `${ml} ml`)))),
      field('Daily goal', stepper(T.goalWater() / 1000, (v) => T.saveProfile({ waterGoal: v * 1000 }), { min: 1, max: 5, step: 0.25, unit: 'litres', label: 'Water goal' })),
      T.profile().conditions.some((c) => ['kidney', 'heart'].includes(c)) && h('p', { class: 'note warn' }, 'Ask your doctor how much water is right for you.'),
      drinks.length > 0 && [h('h3', {}, now ? 'Today' : dateText(day)), h('ul', { class: 'list' }, drinks.reverse().map((r) => h('li', {}, pic('water', 's'), h('b', { class: 'grow' }, `${r.data.ml} ml`), iconButton('trash', 'Remove', () => { S.remove(r.id); redraw(); }, { class: 'bad' }))))],
    ];
  });
}

// How the day goes: five goals with a tick, and the last seven days
function goalsCard(day, go) {
  const goals = goalsOn(day);
  const done = goals.filter((g) => g.ok).length;
  const open = (date) => { T.ui.track = 1; T.ui.trackDay = date; go('progress'); };
  return h('section', { class: 'card goals' },
    h('div', { class: 'goals-top' }, ring('home-goals', done / goals.length, { size: 206, wide: 24, label: `${done} of ${goals.length} goals reached today`, inside: [h('strong', {}, `${done}`, h('small', {}, ` of ${goals.length}`)), h('span', {}, 'goals')] }),
      h('ul', { class: 'goal-list', 'aria-label': 'Goals of today' }, goals.map((g) => h('li', { class: g.ok ? 'on' : '' }, h('i', { class: 'goal-tick' }, g.ok && icon('check')), HABITS[g.id].name, !g.ok && g.part > 0 && h('small', {}, `${Math.round(g.part * 100)}%`))))),
    h('div', { class: 'streak', role: 'group', 'aria-label': 'Last 7 days' }, T.lastDays(7).map((date) => { const n = date === day ? done : goalsOn(date).filter((g) => g.ok).length; const name = dateText(date, { weekday: 'short' });
      return h('button', { type: 'button', class: `streak-day ${date === day ? 'now' : ''}`, 'aria-label': `${name}, ${n} of ${goals.length} goals`, style: `--p:${n / goals.length}`, onclick: () => open(date) }, h('i', {}, n === goals.length ? icon('check') : n), h('span', {}, date === day ? 'Today' : name)); })));
}

function openMood() {
  let reply = null;
  sheet('How do you feel?', ({ close, redraw }) => (reply ? [h('div', { class: 'center' }, helper(reply.pose)), h('p', { class: 'center title', role: 'status' }, reply.text), reply.do ? h('div', { class: 'ask-buttons one-by-one' }, reply.do.map(([label, act, ...rest], i) => button(label, () => { close(); ACTS[act](...rest); }, { kind: act === 'bye' ? 'text wide' : i ? 'wide' : 'primary wide tall' }))) : button('Okay', close, { kind: 'primary wide tall', icon: 'check' })] : [moodFaces((id) => { reply = feel(id, dayNow()); redraw(); })]));
}
// Water, steps, sleep and mood: what the person writes down in a second
function habitTiles(day) {
  const tile = (id, art, name, value, small, part, act, add) => h('section', { class: `card daily of-${id}` }, h('button', { type: 'button', class: 'whole', 'aria-label': `${name}, ${add}`, onclick: act }), pic(art), h('div', { class: 'daily-text' }, h('small', {}, name), h('div', {}, h('strong', {}, value), small && h('span', {}, small))),
    part !== null && bar(`home-${id}`, part), h('button', { type: 'button', class: 'add-one', 'aria-label': add, title: add, onclick: id === 'water' ? (e) => { pop(e.currentTarget); addWater(250); } : act }, icon(id === 'mood' && S.get(`mood:${careDay()}`) ? 'edit' : 'plus')));
  const of = (id) => onDay(id, day);
  const [water, steps, sleep, mood] = [of('water'), of('steps'), of('sleep'), MOODS[S.get(`mood:${careDay()}`)?.id]];
  return h('div', { class: 'dailies' }, tile('water', 'water', 'Water', String(water.n || 0), ` of ${water.goal} glasses`, water.part, () => openWater(), 'Add 1 glass'),
    tile('steps', '👟', 'Steps', nice(steps.n || 0), ` of ${nice(steps.goal)}`, steps.part, openSteps, 'Add my steps'),
    tile('sleep', '😴', 'Sleep', sleep.n === null ? 'Add' : String(sleep.n), sleep.n === null ? null : ` of ${sleep.goal} hours`, sleep.part, () => openSleep(day), 'Add my sleep'),
    tile('mood', mood ? mood[1] : '😊', 'Mood', mood ? mood[0] : 'Add', null, null, openMood, 'Add my mood'));
}

// The meal that comes next: an eaten one makes place for the one after it.
function nextMeal(day) {
  const now = T.mealNow();
  const waits = (slot) => T.mealOn(slot, day).left.length > 0;
  if (now === 'breakfast' && waits('morning')) return 'morning';
  const order = ['breakfast', 'lunch', 'snack', 'dinner'];
  const eaten = (slot) => { const meal = T.mealOn(slot, day); return meal.skipped || meal.rows.length > 0 && !meal.left.length; };
  return order.slice(order.indexOf(now)).find((slot) => !eaten(slot)) || (waits('bed') ? 'bed' : 'dinner');
}

// The exercise of today. Like the food card it only invites and opens its page.
function moveCard(day, act) {
  const { list } = T.planOn(day);
  const some = list?.length > 0;
  const now = moveState(day);
  const [title, small] = !some ? ['Let us get moving', fastDay(day)?.left ? `Burn ${nice(fastDay(day).left)} cal for your fast plan` : 'Yoga, dance, weights'] : dayDone(day) ? ['You did it today', titleOf(list)] : T.isSkipped('workout', day) ? ['Skipped today', titleOf(list)] : [titleOf(list), now.didMins ? `${now.didMins} of ${now.mins} min done` : `${now.mins} min, ${nice(now.kcal)} cal`];
  return h('button', { type: 'button', class: 'card explore move-card', onclick: act }, picture(some ? mainOf(list)[0] || list[0] : { id: 'jacks' }, false), ...inviting('move', 'Exercise', title, small));
}

export function todayPage(go) {
  const p = T.profile();
  const day = S.today();
  const look = activeLook(day);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const wish = look === lookFor(day) ? wishFor(day) : '';
  const top = band(p.name || hello, null, { small: wish || (p.name ? hello : dateText(day, { weekday: 'long', day: 'numeric', month: 'long' })) });

  // The period shows only in the days when it matters
  const info = p.cycle && T.cycleNow(day);
  const near = info && (info.bleeding || info.late > 0 || info.soon || info.daysToNext <= 3);
  const cycle = near && linkRow('🩸', 'c-pnk', 'Period', info.bleeding ? `Day ${info.cycleDay}, some care for you` : info.late > 0 ? `${info.late} days late` : info.soon ? 'Can start any day now' : `In ${info.daysToNext} ${info.daysToNext === 1 ? 'day' : 'days'}`, () => go('cycle'));
  const hers = p.sex === 'm' && herNear(day).map(({ her, info }) => linkRow('🌸', 'c-pnk', her.name, herLine(her, info), () => { T.ui.her = her.id; go('cycle'); }));
  const slot = nextMeal(day);
  const warn = T.warnings();
  const seen = p.warnSeen === true || p.warnSeen === warn.join(' ');
  return h('main', { class: `page home ${LOOKS[look] ? 'festive' : ''} ${LOOKS[look]?.garland ? 'garlanded' : ''}` }, LOOKS[look] && scene(look), top, h('div', { class: 'body' },
    warn.length > 0 && !seen && h('div', { class: 'note warn' }, h('span', {}, warn[0]), iconButton('x', 'Hide', () => T.saveProfile({ warnSeen: warn.join(' ') }))),
    goalsCard(day, go), habitTiles(day), foodCard(slot, day, () => go('food')), moveCard(day, () => go('move')), cycle, hers));
}
