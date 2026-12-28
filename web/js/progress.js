// Progress: the weight line, the goal, and what a normal day looks like.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, pic, button, segment, sheet, field, numberInput, toast, nice, dateText, band, page, count, bar, fold, linkRow, quick, showBad, lastSheet } from './ui.js';
import { chart } from './charts.js';
import { weightTrend, bmi, weightAtBmi } from './health.js';
import { openWeight } from './today.js';
import { dayTable, daysToGoal, showGap } from './goal.js';
import { openSteps, stepsOn } from './steps.js';
import { outlook, outlookCard } from './outlook.js';
import { editStep } from './settings.js';
import { findings, knownFor, wayText } from './insight.js';

const PARTS = { waist: 'Waist', hips: 'Hips', chest: 'Chest', arm: 'Arm', thigh: 'Thigh' };
const average = (list) => { const known = list.filter((v) => v !== null); return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null; };
// "↓ 1.1 kg" in green when it goes the right way
const change = (diff, unit, good = true) => h('b', { class: `pill ${good ? 'good' : ''}` }, icon(diff < 0 ? 'down' : 'up'), `${Math.abs(diff)} ${unit}`);

// Each finding: what he saw, and the one thing that helps
const slowCard = (list) => (list.length ? h('div', { class: 'slows' }, list.slice(0, 4).map((f) => h('div', { class: 'slow' }, h('b', {}, f.title), h('p', {}, f.say), h('p', { class: 'note' }, f.fix)))) : h('p', { class: 'center' }, knownFor() < 4 ? 'Write down your food, water and weight for some days. Then I tell you what helps.' : wayText()));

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

// ---------- is my weight healthy ----------
// The colours change at the BMI numbers for Asian adults. People see kilos, because nobody thinks in BMI.
const [LOW, HIGH] = [15, 35];
const ZONES = [['under', 18.5, 'Low'], ['healthy', 23, 'Healthy'], ['over', 27.5, 'High'], ['obese', HIGH, 'Very high']];
const zoneOf = (value) => ZONES.find(([, to]) => value < to) || ZONES.at(-1);
const one = (n) => Math.round(n * 10) / 10;
function bmiCard() {
  const p = T.profile();
  const now = T.weightNow();
  const own = one(bmi(now, p.height));
  const { range: [low, high] } = T.plan();
  const at = (v) => ((Math.min(HIGH, Math.max(LOW, v)) - LOW) / (HIGH - LOW)) * 100;
  let shown = own;
  const top = h('div', { class: 'row between' });
  const say = h('p', { class: 'bmi-say', role: 'status' });
  const pin = h('u', { class: 'pin' }, h('b', {}));
  const track = h('div', { class: 'scale big', role: 'slider', tabindex: '0', 'aria-label': 'Weight and BMI', 'aria-valuemin': LOW, 'aria-valuemax': HIGH },
    ZONES.map(([id, to, name], i) => h('i', { class: id, style: `flex:${to - (ZONES[i - 1]?.[1] ?? LOW)}` }, name)), h('u', { class: 'you', style: `left:${at(own)}%` }, h('b', {}, 'You')), pin);
  const draw = () => {
    const mine = Math.abs(shown - own) < 0.35;
    const kg = mine ? now : one(weightAtBmi(shown, p.height));
    const [id, , name] = zoneOf(mine ? own : shown);
    const by = one(Math.abs(now - kg));
    top.replaceChildren(h('div', { class: 'goal-days' }, h('strong', {}, String(kg)), h('span', {}, ` kg, BMI ${(mine ? own : shown).toFixed(1)}`)), h('b', { class: `pill zone ${id}` }, name));
    // Nobody is sent to a weight that is too low.
    say.replaceChildren(...(!mine && id === 'under' ? ['This is too low for you'] : !mine ? [h('b', {}, `${by} kg ${kg < now ? 'less' : 'more'}`), ' than now'] : ['Healthy for you: ', h('b', {}, `${low} to ${high} kg`)]));
    pin.hidden = mine;
    pin.style.left = `${at(shown)}%`;
    track.setAttribute('aria-valuenow', shown);
    track.setAttribute('aria-valuetext', `${kg} kg, BMI ${shown}, ${name}`);
  };
  const touch = (e) => { const { left, width } = track.getBoundingClientRect(); shown = one(LOW + Math.min(1, Math.max(0, (e.clientX - left) / width)) * (HIGH - LOW)); draw(); };
  track.addEventListener('pointerdown', (e) => { track.setPointerCapture?.(e.pointerId); touch(e); });
  track.addEventListener('pointermove', (e) => (e.buttons || e.pointerType === 'touch') && touch(e));
  track.addEventListener('keydown', (e) => { const way = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key]; if (way) { e.preventDefault(); shown = one(Math.min(HIGH, Math.max(LOW, shown + way))); draw(); } });
  draw();
  return h('section', { class: 'card bmi' }, top, track,
    h('div', { class: 'scale-text' }, [18.5, 23, 27.5].map((v) => h('small', { style: `left:${at(v)}%` }, `${Math.round(weightAtBmi(v, p.height))} kg`))), say, h('small', { class: 'center' }, 'Tap the colours to see other weights'));
}
// Three bars of one day: lying still, the whole day, and what to eat
function calorieBars() {
  const plan = T.plan();
  const most = Math.max(plan.tdee, plan.target);
  const line = (art, name, value, key) => h('div', { class: `use ${key}` }, pic(art), h('div', { class: 'grow' }, h('div', { class: 'row between' }, h('span', {}, name), h('b', {}, `${nice(value)} cal`)), bar(`need-${key}`, value / most, 'big')));
  return h('section', { class: 'card' }, h('h2', {}, 'Calories in one day'), line('😴', 'My body burns at rest', plan.bmr, 'rest'), line('🔥', 'My body burns in a full day', plan.tdee, 'used'),
    line('🍽️', T.profile().ownTarget ? 'I eat (my own number)' : 'I should eat', plan.target, 'eaten'), button('Change what I eat', openTarget, { icon: 'edit', kind: 'small' }));
}
export const NUMBERS_NAME = 'My BMI and calories';
// Someone who should not lose or gain now (pregnant, breastfeeding, eating disorder) does not get the scale.
const numbers = () => (T.hasWeight() ? [showGap() && bmiCard(), calorieBars()] : [button('Add my weight', openWeight, { icon: 'plus', kind: 'primary wide' })]);
export const openNumbers = () => sheet(NUMBERS_NAME, () => [...numbers(), ...T.warnings().map((t) => h('p', { class: 'note warn' }, t))], { full: true, color: 'slim' });

const openCharts = (days) => sheet('More charts', () => {
  const of = (get) => days.map((d) => get(d) || null);
  return h('div', { class: 'charts' },
    chart({ title: 'Calories eaten', days, values: of((d) => T.eatenTotal(d).kcal), unit: 'cal', series: 'food', format: nice, mark: { name: 'Plan', value: T.plan().target }, empty: 'Add food to see your days.' }),
    chart({ title: 'Water in litres', days, values: of((d) => T.water(d) / 1000), unit: 'litres', series: 'water', mark: { name: 'Goal', value: T.goalWater() / 1000 }, empty: 'Add water to see your days.' }),
    chart({ title: 'Exercise in minutes', days, values: of((d) => T.workouts(d).reduce((a, r) => a + r.data.mins, 0)), unit: 'minutes', series: 'move', format: nice, empty: 'Your workouts will show here.' }),
    chart({ title: 'Calories burned in exercise', days, values: of(T.exerciseBurn), unit: 'cal', series: 'burn', format: nice, empty: 'Your workouts will show here.' }));
}, { full: true, hint: `Last ${days.length} days` });

// ---------- do I eat enough ----------
// The last 7 full days against the plan. Up to a tenth more or less is just right.
const NEAR = 0.1;
const judge = (part) => (part < 1 - NEAR ? 'low' : part > 1 + NEAR ? 'high' : 'ok');
const WORDS = { low: 'Eat a little more', ok: 'Yes, just right', high: 'A little over your plan' };
function eating() {
  const target = T.plan().target;
  const days = T.lastDays(8).slice(0, 7).map(T.dayBalance);
  const eat = average(days.filter((r) => r.full).map((r) => r.eaten));
  return { target, days, eat, how: eat && judge(eat / target) };
}
function eatCard(allDays) {
  const { target, days, eat, how } = eating();
  if (!eat) return h('div', { class: 'row' }, pic('🍽️', 'l'), h('p', { class: 'muted grow' }, 'Tick the food you eat. The answer comes tomorrow.'));
  if (!showGap()) return h('div', { class: 'goal-days' }, h('strong', {}, nice(eat)), h('span', {}, ' cal a day')); // no plan to compare with
  const mark = { low: ['down', 'Too little'], ok: ['check', 'Just right'], high: ['up', 'Too much'] };
  const place = Math.min(97, Math.max(3, (eat / target - 0.5) * 100));
  return h('section', { class: 'card eat-card' }, h('b', { class: `eat-say ${how}` }, WORDS[how]),
    h('div', { class: 'scale big', role: 'img', 'aria-label': mark[how][1] }, h('i', { class: 'low', style: 'flex:40' }, 'Too little'), h('i', { class: 'healthy', style: 'flex:20' }, 'Right'), h('i', { class: 'over', style: 'flex:40' }, 'Too much'), h('u', { class: 'you', style: `left:${place}%` }, h('b', {}, 'You'))),
    h('div', { class: 'eat-two' }, h('div', {}, h('small', {}, 'I eat in a day'), h('b', {}, `${nice(eat)} cal`)), h('div', {}, h('small', {}, 'My plan'), h('b', {}, `${nice(target)} cal`))),
    h('div', { class: 'eat-week' }, days.map((r) => { const id = r.full && judge(r.eaten / target); const name = dateText(r.day, { weekday: 'short' }); return h('span', { role: 'img', 'aria-label': `${name}: ${id ? `${mark[id][1]}, ${nice(r.eaten)} calories` : 'not ticked'}` }, h('i', { class: id || '' }, id && icon(mark[id][0])), h('small', {}, name)); })),
    button('See every day', () => sheet('Every day', () => dayTable(allDays), { full: true, hint: `Last ${allDays.length} days` }), { icon: 'calendar', kind: 'small' }));
}

function openSleep() {
  const id = `sleep:${S.today()}`;
  let n = S.get(id)?.n ?? null;
  sheet('Sleep', ({ close }) => [h('div', { class: 'center' }, pic('😴', 'xl')), h('label', { class: 'big-input' }, numberInput(n, (v) => { n = v; }, { 'aria-label': 'Sleep', autofocus: true, limits: [0, 24, 1, 'hours'] }), h('span', {}, 'hours')), h('p', { class: 'muted center' }, 'Most adults need 7 hours or more.'),
    button('Save', () => { if (!(n >= 0 && n <= 24)) { showBad(lastSheet()); return; } S.put('sleep', { n }, { id }); close(); }, { kind: 'primary wide tall', icon: 'check' })]);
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
  const has = T.hasWeight();
  const ahead = has && showGap();
  const slows = findings();
  const { eat, how } = eating();
  const [steps, sleep] = [stepsOn(), S.get(`sleep:${S.today()}`)?.n];
  const row = (id, art, title, small, inside) => fold(`progress:${id}`, { art, title, small }, inside);
  const later = ahead && outlook(28);
  const goalNow = T.plan().goalKg;
  const soon = later && (goalNow && (later.days.at(-1).kg - goalNow) * Math.sign(T.weightNow() - goalNow) <= 0 ? goalNow : later.days.at(-1).kg);
  // First where the person stands, then one closed row for each question.
  return page(band('Progress'), h('div', { class: 'halves progress' },
    h('div', { class: 'stack' },
      h('section', { class: 'card stand' },
        h('div', { class: 'stand-top' }, h('div', { class: 'weight-now' }, h('small', {}, 'My weight'), h('div', {}, has ? [count('progress-kg', T.weightNow(), (v) => v.toFixed(1)), h('span', {}, ' kg'), diff !== 0 && change(diff, 'kg', right)] : h('b', { class: 'title' }, 'A fresh start'))), button('Add weight', openWeight, { icon: 'plus', kind: 'primary small' })),
        p.goalWeight ? [has && bar('goal', way, 'big'), h('div', { class: 'row between' }, h('button', { type: 'button', class: 'plain-link', onclick: () => editStep('goal') }, `Goal ${p.goalWeight} kg`, icon('edit')), goal?.days > 0 && h('small', {}, `${nice(goal.days)} days left`))] : button('Set my goal', () => editStep('goal'), { icon: 'target', kind: 'small' })),
      slope !== null && slope < -1 && h('p', { class: 'note warn' }, 'You are losing more than 1 kg a week. That is fast. Please eat all the calories of your plan, and see a doctor if you are not trying to lose this much.'),
      chart({ title: 'My weight line', days, values: days.map((d) => byDay.get(d) ?? null), kind: 'line', unit: 'kg', series: 'weight', mark: p.goalWeight && { name: 'Goal', value: p.goalWeight }, empty: 'Add your weight to see the line.',
        below: segment([[7, '7 days'], [30, '30 days'], [90, '90 days']], range, (v) => { T.ui.range = v; T.ui.draw(); }, 'Time') })),
    h('div', { class: 'stack folds' },
      quick(['👟', steps ? `${nice(steps)} steps` : 'My steps', 'c-mint', openSteps], ['😴', sleep === undefined ? 'My sleep' : `${sleep} hours`, 'c-lav', openSleep], ['📏', 'My body size', 'c-cor', openBody]),
      fold('progress:slow', { art: '🎯', title: 'What slows me down?', small: slows.length ? slows[0].title : knownFor() < 4 ? 'After a few days here' : 'Nothing, go on like this', open: !!T.ui.slows }, () => slowCard(slows)),
      ahead && row('next', '✨', 'What will I weigh?', `${soon.toFixed(1)} kg in 1 month`, outlookCard),
      row('day', '🍽️', 'Do I eat enough?', eat ? (showGap() ? WORDS[how] : `${nice(eat)} cal a day`) : 'My food and my plan', () => eatCard(days)),
      row('numbers', '⚖️', NUMBERS_NAME, has ? `${showGap() ? `${zoneOf(bmi(T.weightNow(), p.height))[2]}, eat` : 'Eat'} ${nice(T.plan().target)} cal` : 'Add your weight first', numbers),
      h('div', { class: 'card rows' }, linkRow('progress', 'c-sky', 'Food, water and exercise charts', null, () => openCharts(days))))));
}
