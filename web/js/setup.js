// The questions at the start. The same screens are used later in More to change an answer.
import * as S from './store.js';
import { h, icon, ask, button, chip, segment, field, numberInput, vegMark, nice, pic, band, pickRow, tickBox, tile, stepBar, ring, count, party, helper, showBad } from './ui.js';
import { ACTIVITY, CONDITIONS, FAST, fastStop, healthyRange, dailyPlan, bmi } from './health.js';
import { fastSteps } from './fastplan.js';
import { GOALS, WAIST, wayOf } from './goals.js';
import { CARE } from './care.js';
import { DIETS, ALLERGIES, likesFor } from './foods.js';
import { GEAR, GEAR_LOOK, CARDIO_BY_ID, hasMachines } from './exercises.js';
import { figure } from './figure.js';
import { JOBS, WORK, SAYS, kindOf } from './jobs.js';
import { scene, activeLook, LOOKS } from './theme.js';
import * as T from './state.js';
import { whereKept } from './cloud.js';

const card = (on, onclick, art, title, hint) => pickRow({ on, onclick, title, hint, art: pic(art) });
const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const feet = (cm) => { const inches = Math.round(cm / 2.54); return [Math.floor(inches / 12), inches % 12]; };
// One number in big letters, with its picture and its unit
const number = (art, title, inputs, right) => h('section', { class: 'card num-card' }, h('header', {}, pic(art), h('h2', {}, title), right),
  h('div', { class: 'big-input' }, inputs.map(([input, unit]) => [input, h('span', { 'aria-hidden': 'true' }, unit)])));

// Age, height and weight as three closed rows in one card. A press on a row opens it, one more press closes it.
const openOf = new WeakMap(); // the open row, for each time the questions are shown
function bodyRow(d, id, art, title, value, inputs, right) {
  const small = h('small', {});
  const body = h('div', { class: 'body-in' }, h('div', { class: 'big-input' }, inputs.map(([input, unit]) => [input, h('span', { 'aria-hidden': 'true' }, unit)])), right || '');
  const head = h('button', { type: 'button', class: 'fold-head', onclick: () => { const on = !row.classList.contains('open'); openOf.set(d, on ? id : ''); row.parentNode.childNodes.forEach((r) => r.show(on && r === row)); if (on) body.querySelector('input').focus(); } },
    pic(art), h('b', { class: 'grow' }, title), small, h('i', { class: 'fold-sign', 'aria-hidden': 'true' }, icon('down')));
  const row = h('div', { class: 'body-row', oninput: () => tell() }, head, body);
  const tell = () => { small.textContent = value() || 'Add'; small.classList.toggle('none', !value()); };
  row.show = (on) => { row.classList.toggle('open', on); head.setAttribute('aria-expanded', String(on)); body.hidden = !on; };
  row.openRow = () => { openOf.set(d, id); row.parentNode.childNodes.forEach((r) => r.show(r === row)); };
  tell();
  row.show(openOf.get(d) === id);
  return row;
}
function height(d, redraw) {
  const unit = d.heightUnit || 'cm';
  const [ft, inch] = feet(d.height || 160);
  const pick = (cm) => { d.height = Math.round(cm * 100) / 100; };
  return bodyRow(d, 'height', '📏', 'Height', () => { if (!d.height) return ''; const [f, i] = feet(d.height); return unit === 'cm' ? `${d.height} cm` : `${f} ft ${i} in`; }, unit === 'cm' ? [[numberInput(d.height, (v) => { d.height = v; }, { 'aria-label': 'Height in centimetres', placeholder: '160', limits: LIMITS.height }), 'cm']]
    : [[numberInput(d.height ? ft : null, (v) => pick((v * 12 + feet(d.height || 152.4)[1]) * 2.54), { 'aria-label': 'Feet', placeholder: '5', class: 'slim', limits: [4, 7, 0, 'feet'] }), 'ft'], [numberInput(d.height ? inch : null, (v) => pick((feet(d.height || 152.4)[0] * 12 + v) * 2.54), { 'aria-label': 'Inches', placeholder: '3', class: 'slim', limits: [0, 11, 0, 'inches'] }), 'in']],
  segment([['cm', 'cm'], ['ft', 'ft in']], unit, (v) => { d.heightUnit = v; redraw(); }, 'Height unit'));
}

// Fast is only there for losing weight, and only for those who can do it safely.
function howFast(d, redraw) {
  const lose = wayOf(d.goal) === 'lose';
  const stop = lose && fastStop(d, d.weight);
  const pace = d.pace === FAST && (!lose || stop) ? 0.5 : d.pace;
  return h('section', { class: 'card' }, h('h2', {}, 'How fast?'), segment([[0.25, 'Slow'], [0.5, 'Normal'], ...(lose && !stop ? [[FAST, 'Fast']] : [])], pace, (v) => { d.pace = v; redraw(); }, 'Speed'),
    h('small', {}, pace === FAST ? 'Up to 1 kg a week. You eat less and move every day, and the app shows you how.' : pace === 0.25 ? '¼ kg a week' : '½ kg a week'), stop && h('small', {}, stop));
}

export const LIMITS = { age: [15, 100, 0, 'years'], height: [120, 220, 2, 'cm'], weight: [30, 250, 1, 'kg'] };
const inside = (v, [low, high]) => v >= low && v <= high;
const range = (what, [low, high, , unit]) => `Your ${what} must be from ${low} to ${high} ${unit}.`;
const DAY = { sitting: ['🪑', '🪑'], light: ['🚶‍♀️', '🚶‍♂️'], active: ['🏃‍♀️', '🏃‍♂️'], very: ['🏋️‍♀️', '🏋️‍♂️'] };
const EATS = { veg: 'palakpaneer', egg: '🥚', nonveg: '🍗', vegan: '🌱', jain: 'toordal' };
const BAD = { milk: '🥛', gluten: '🌾', nuts: '🥜', soy: 'soyaboiled', fish: '🐟' };

// The work tells what a normal day is like. The person can still pick another one.
const workOf = (d) => kindOf({ ...d, activity: null });
const typed = (d) => SAYS[workOf(d)] || '';
const work = (d) => { const day = WORK[workOf(d)]?.day; if (day) d.activity = day; };

export const STEPS = {
  you: {
    // The profession is asked for in the first questions. Later it can stay empty.
    title: 'About you', done: (d, first) => (!d.sex ? 'Please choose woman or man.' : first && !d.job ? 'Please choose your profession.' : first && d.job === 'other' && !d.jobName ? 'Please write your profession.' : ''),
    show: (d, redraw) => [
      field('Your name', h('input', { type: 'text', maxlength: '30', value: d.name || '', autocomplete: 'given-name', oninput: (e) => { d.name = e.target.value.trim(); } })),
      h('div', { class: 'tiles who', role: 'group', 'aria-label': 'Woman or man' }, [['f', 'Woman'], ['m', 'Man']].map(([id, name]) => tile(d.sex === id, () => { if (d.sex !== id) d.cycle = id === 'f'; d.sex = id; redraw(); }, h('span', { class: 'portrait' }, figure('portrait', { still: true, who: id, label: name })), name))),
      (() => {
      const said = h('p', { class: 'job-says', role: 'status' }, typed(d));
      return h('section', { class: 'field job-part', 'aria-labelledby': 'job-title' }, h('span', { id: 'job-title' }, 'Your profession'),
        h('div', { class: 'tiles jobs' }, Object.entries(JOBS).filter(([id, job]) => !job.old || d.job === id).map(([id, job]) => tile(d.job === id, () => { d.job = id; work(d); redraw(); }, pic(job.art), job.name, d.job === id && job.kind && h('small', {}, SAYS[job.kind])))),
        d.job === 'other' && h('input', { type: 'text', maxlength: '40', value: d.jobName || '', placeholder: 'Write your profession', 'aria-label': 'Your profession', oninput: (e) => { d.jobName = e.target.value.trim(); said.textContent = typed(d); }, onchange: () => { work(d); redraw(); } }), d.job === 'other' && said);
    })(),
      d.sex === 'f' && h('label', { class: 'card period-switch switch' }, h('input', { type: 'checkbox', checked: !!d.cycle, 'aria-label': 'Care for my period days', onchange: (e) => { d.cycle = e.target.checked; } }), helper('love'), h('span', {}, h('b', {}, 'Care for your period days'), h('small', {}, 'Your dates, comfort for pain and yummy treats'))),
    ],
  },
  body: {
    title: 'Your body',
    done: (d) => (!d.age ? 'Please write your age.' : d.age < LIMITS.age[0] ? 'This app is only for people of 15 or older. Growing bodies need a doctor\'s advice.' : ['age', 'height', 'weight'].filter((what) => !inside(d[what], LIMITS[what])).map((what) => range(what, LIMITS[what]))[0] || ''),
    show: (d, redraw) => {
      if (!openOf.has(d)) openOf.set(d, ['age', 'height', 'weight'].find((what) => !d[what]) || '');
      // During the first questions nothing is saved yet, so only the number goes away.
      const clear = () => {
        const empty = () => { d.weight = null; openOf.set(d, 'weight'); redraw(); };
        if (!T.profile() || !T.hasWeight()) empty(); else ask('Clear your weight? Progress starts again.', 'Yes, clear it', () => { T.clearWeight(); d.startWeight = null; d.tdeeShift = 0; empty(); });
      };
      return h('section', { class: 'card body-rows' },
        bodyRow(d, 'age', '🎂', 'Age', () => d.age && `${d.age} years`, [[numberInput(d.age, (v) => { d.age = v; }, { 'aria-label': 'Age in years', placeholder: '30', limits: LIMITS.age }), 'years']]),
        height(d, redraw),
        bodyRow(d, 'weight', 'scale', 'Weight', () => d.weight && `${d.weight} kg`, [[numberInput(d.weight, (v) => { d.weight = v; }, { 'aria-label': 'Weight in kg', placeholder: '65', limits: LIMITS.weight }), 'kg']], d.weight && button('Clear', clear, { kind: 'small', icon: 'trash' })));
    },
  },
  goal: {
    title: 'Your goal',
    done: (d) => {
      if (!d.goal) return 'Please choose a goal.';
      if (d.goalWaist && !(d.goalWaist >= 50 && d.goalWaist <= 180)) return 'Please check your waist.';
      const way = wayOf(d.goal);
      if (way === 'maintain' || !d.goalWeight) return '';
      const low = healthyRange(d.height)[0];
      if (way === 'lose' && d.weight && d.goalWeight >= d.weight) return 'Your goal weight should be lower than your weight now.';
      if (way === 'lose' && d.goalWeight < low) return `Below ${low} kg is not healthy for your height.`;
      if (way === 'gain' && d.goalWeight <= d.weight) return 'Your goal weight should be higher than your weight now.';
      return d.goalWeight > 250 ? 'Please check your goal weight.' : '';
    },
    show: (d, redraw) => {
      const [low, high] = healthyRange(d.height);
      const way = d.goal && wayOf(d.goal);
      const choose = (id) => { if (way !== wayOf(id) || wayOf(id) === 'maintain') d.goalWeight = null; if (id !== 'tone') d.goalWaist = null; d.goal = id; redraw(); };
      return [
        h('div', { class: 'choices goals' }, Object.entries(GOALS).map(([id, g]) => card(d.goal === id, () => choose(id), g.art, g.name, g.hint))),
        way && way !== 'maintain' && [
          number('🎯', 'Weight you want', [[numberInput(d.goalWeight, (v) => { d.goalWeight = v; }, { 'aria-label': 'Goal weight in kg', placeholder: String(Math.round(way === 'lose' ? Math.max(high, (d.weight || high) - 5) : (d.weight || low) + 3)), limits: LIMITS.weight }), 'kg']]),
          d.goal === 'tone' && [number('📏', 'Waist you want', [[numberInput(d.goalWaist, (v) => { d.goalWaist = v; }, { 'aria-label': 'Goal waist in cm', placeholder: String(WAIST[d.sex] || 80), limits: [50, 180, 1, 'cm'] }), 'cm']]),
            h('p', { class: 'note' }, pic('💡', 's'), h('span', { class: 'grow' }, `Try to stay below ${WAIST[d.sex] || 80} cm. No exercise takes fat only from the belly, it goes from the whole body.`))],
          GOALS[d.goal].pace ? null : howFast(d, redraw),
        ],
        h('p', { class: 'note' }, pic('💚', 's'), h('span', { class: 'grow' }, `${low} to ${high} kg is healthy for your height.`)),
      ];
    },
  },
  active: {
    title: 'Your normal day', done: (d) => (d.activity ? '' : 'Please choose one.'),
    show: (d, redraw) => {
      const usual = WORK[kindOf({ ...d, activity: null })]?.day; // what this work usually means
      return h('div', { class: 'choices tall' }, Object.entries(ACTIVITY).map(([id, a]) => card(d.activity === id, () => { d.activity = id; redraw(); }, DAY[id][d.sex === 'm' ? 1 : 0], [a.label, usual === id && h('span', { class: 'tag' }, 'Fits your work')], a.hint)));
    },
  },
  health: {
    title: 'Your health', ask: 'Tap what you have', done: () => '',
    show: (d, redraw) => [
      h('div', { class: 'tiles health-tiles' }, Object.keys(CONDITIONS).filter((id) => d.sex === 'f' || !['pregnant', 'breastfeeding'].includes(id)).map((id) => tile(d.conditions.includes(id), () => { d.conditions = toggle(d.conditions, id); redraw(); }, pic(CARE[id].icon), CARE[id].short || CARE[id].name))),
      card(!d.conditions.length, () => { d.conditions = []; redraw(); }, '😊', 'None of these'),
      h('p', { class: 'muted small center' }, `This keeps your plan safe. ${whereKept()}`),
    ],
  },
  diet: {
    title: 'What do you eat?', done: (d) => (d.diet ? '' : 'Please choose one.'),
    show: (d, redraw) => {
      const pick = (id) => { d.diet = id; const ok = likesFor(d).map((l) => l.id); d.likes = d.likes.filter((l) => ok.includes(l)); redraw(); };
      return [
        h('div', { class: 'choices' }, ['veg', 'egg', 'nonveg', 'vegan', 'jain'].map((id) => card(d.diet === id, () => pick(id), EATS[id], [vegMark(id === 'nonveg' ? 'n' : id === 'egg' ? 'e' : 'v'), DIETS[id].name], DIETS[id].hint))),
        h('section', { class: 'card' }, h('h2', {}, 'Any allergy?'), h('div', { class: 'chips' }, Object.entries(ALLERGIES).filter(([id]) => id !== 'fish' || d.diet === 'nonveg').map(([id, name]) => chip(name, d.allergies.includes(id), () => { d.allergies = toggle(d.allergies, id); pick(d.diet); }, pic(BAD[id]))))),
      ];
    },
  },
  likes: {
    title: 'Food you like', ask: 'Your dishes are made only from these',
    done: (d) => {
      const list = likesFor(d);
      const many = (kind) => list.filter((l) => l.kind === kind && d.likes.includes(l.id)).length;
      const need = (kind) => Math.min(2, list.filter((l) => l.kind === kind).length);
      return many('protein') < need('protein') || many('grain') < need('grain') ? 'Please pick at least 2 from each group, so your week is not boring.' : '';
    },
    show: (d, redraw) => {
      const list = likesFor(d);
      const group = (kind) => h('div', { class: 'tiles' }, list.filter((l) => l.kind === kind).map((l) => tile(d.likes.includes(l.id), () => { d.likes = toggle(d.likes, l.id); redraw(); }, pic(l.icon), d.diet !== 'veg' && l.type !== 'v' && vegMark(l.type), l.name)));
      const all = list.every((l) => d.likes.includes(l.id));
      return [
        button(all ? 'Take all away' : 'I like everything', () => { d.likes = all ? [] : list.map((l) => l.id); redraw(); }, { icon: all ? 'x' : 'check', kind: 'wide' }),
        h('h2', {}, 'Main foods'), group('protein'), h('h2', {}, 'Roti, rice and breakfast'), group('grain'),
      ];
    },
  },
  gear: {
    title: 'What do you have?', ask: 'For your exercise at home', done: (d) => (d.move.styles.some((s) => GEAR[s]) ? '' : 'Please pick at least one.'),
    show: (d, redraw) => [
      h('div', { class: 'tiles big', style: '--n:2' }, Object.entries(GEAR).map(([id, name]) => {
        const on = d.move.styles.includes(id);
        return tile(on, () => { d.move.styles = toggle(d.move.styles, id); redraw(); }, figure(GEAR_LOOK[id], { still: !on, label: name, who: d.sex }), name);
      })),
      h('div', { class: 'card' }, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: hasMachines(d.move), onchange: (e) => { d.move.machines = e.target.checked; if (!d.move.machines) d.move.cardio = d.move.cardio.filter((id) => CARDIO_BY_ID[id].place !== 'machine'); redraw(); } }), h('span', {}, 'I have machines', h('small', {}, 'Treadmill or exercise bike')))),
      h('section', { class: 'card' }, h('h2', {}, 'How strong are you?'), segment([[1, 'Beginner'], [2, 'Medium'], [3, 'Strong']], d.move.level, (v) => { d.move.level = v; redraw(); }, 'Level')),
    ],
  },
};

export const blank = () => ({ name: '', conditions: [], allergies: [], likes: [], dislikes: [], pace: 0.5, move: structuredClone(T.DEFAULT_MOVE) });

export function save(d) {
  const { weight, ...rest } = d;
  const before = T.profile();
  // When the body or activity changes, the correction learned earlier no longer fits.
  if (before && (before.activity !== rest.activity || before.height !== rest.height || before.age !== rest.age)) rest.tdeeShift = 0;
  T.saveProfile({ ...rest, startWeight: before?.startWeight ?? weight });
  if (weight && weight !== T.weights().at(-1)?.kg) T.saveWeight(weight);
}

export const draft = () => ({ ...blank(), ...structuredClone(T.profile()), weight: T.hasWeight() ? T.weightNow() : null });

// What the body needs, in one big number
function result(d) {
  const plan = dailyPlan(d, d.weight);
  const box = (art, name, value, hint) => h('div', { class: 'card num-box' }, pic(art), h('small', {}, name), h('strong', {}, value), h('small', {}, hint));
  return [
    h('section', { class: 'card today' }, ring('plan-ring', 1, { size: 220, wide: 20, label: `${nice(plan.target)} calories a day`, inside: [count('plan-cal', plan.target), h('span', {}, 'calories a day')] }),
      h('b', { class: 'title' }, GOALS[wayOf(d.goal) === plan.goal ? d.goal : plan.goal].eat)),
    h('div', { class: 'three' }, box('🛌', 'BMR', nice(plan.bmr), 'cal at rest'), box('🔥', 'You use', nice(plan.tdee), 'cal a day'), box('⚖️', 'BMI', `${Math.round(bmi(d.weight, d.height) * 10) / 10}`, plan.band.label)),
    fastSteps(plan),
    plan.weeks > 0 && d.goalWeight && h('p', { class: 'note' }, pic('🎯', 's'), h('b', { class: 'grow' }, `${d.goalWeight} kg in about ${plan.weeks} weeks`)),
    [...plan.doctor, ...plan.notes].map((text) => h('p', { class: 'note warn' }, text)),
    h('p', { class: 'muted small center' }, 'These are good estimates, not medical advice.'),
  ];
}

// The big picture beside the questions: the person says hello and moves with each question.
const MOVE = { you: 'hello', body: 'sidestretch', goal: 'run', active: 'walk', health: 'resting', diet: 'dance', likes: 'zumba', gear: 'curl', plan: 'jacks' };
function welcome() {
  const look = activeLook(S.today());
  const text = h('strong', {});
  const person = h('div', { class: 'hello-person' });
  let shown = '';
  const node = h('aside', { class: `welcome ${LOOKS[look] ? 'seasonal' : ''}`, 'aria-hidden': 'true' }, LOOKS[look] && scene(look),
    h('b', { class: 'hello-logo' }, h('img', { src: 'icons/app-192.png', alt: '', width: 40, height: 40 }), 'In Shape Daily'),
    h('p', { class: 'hello-text' }, h('span', {}, 'Welcome'), text), person,
    ['palakpaneer', 'water', '👟'].map((x, i) => h('span', { class: `float f${i + 1}` }, pic(x))));
  return { node, set(d, name) {
    text.textContent = name === 'plan' ? `All set${d.name ? `, ${d.name}` : ''}` : `Hi ${d.name || 'there'}`;
    const key = `${MOVE[name]}${d.sex || 'f'}`;
    if (key !== shown) person.replaceChildren(figure(MOVE[name], { who: d.sex || 'f', label: 'In Shape Daily' }));
    shown = key;
  } };
}

export function onboarding(root, done) {
  const d = blank();
  const names = Object.keys(STEPS);
  let at = 0;
  const hello = welcome();
  const form = h('div', { class: 'form', oninput: () => hello.set(d, names[at] || 'plan') });
  const main = h('main', { class: 'page setup' }, hello.node, form);
  const draw = (moved) => {
    const step = STEPS[names[at]];
    const error = h('p', { class: 'error center', role: 'alert' });
    // The work already tells what a normal day is like. The person can pick another one.
    if (names[at] === 'active' && !d.activity) d.activity = WORK[kindOf(d)]?.day;
    const go = (n) => { at += n; draw(true); scrollTo(0, 0); };
    const next = () => { const problem = step.done(d, true); if (problem) { error.textContent = problem; showBad(form); } else go(1); };
    const finish = () => { T.ui.finishing = true; save(d); T.saveProfile({ warnSeen: T.warnings().join(' ') }); scrollTo(0, 0); done(); };
    const redraw = () => { const top = scrollY; draw(); scrollTo(0, top); };
    const title = step ? step.title : `Your plan${d.name ? `, ${d.name}` : ''}`;
    main.classList.toggle('first', at === 0);
    form.classList.toggle('moved', !!moved);
    form.replaceChildren(
      band(title, step?.ask, { back: at > 0 && (() => go(-1)), right: step ? h('span', { class: 'pill' }, `${at + 1} of ${names.length}`) : null }),
      h('div', { class: 'body' }, step && stepBar(at + 1, names.length), step ? step.show(d, redraw) : result(d)),
      h('div', { class: 'foot stack' }, step && error, step ? button('Next', next, { kind: 'primary wide tall', after: 'next' }) : button('Go to Home', finish, { kind: 'primary wide tall', after: 'next' })));
    hello.set(d, names[at] || 'plan');
    if (!step && moved) setTimeout(() => party(form.querySelector('.ring')), 700);
  };
  root.replaceChildren(main);
  draw(true);
}
