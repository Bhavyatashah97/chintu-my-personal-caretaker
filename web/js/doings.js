// Everything Chintu can do in the app when the person asks for it in the chat. The words come from coach.js or from a language
// model, and both give a list like [{ type: 'water', ml: 250 }]. Here each one is checked, shown, done and taken back.
import * as S from './store.js';
import * as T from './state.js';
import * as C from './caring.js';
import { allowed, cookable, MORNING_DRINKS } from './foods.js';
import { clash } from './care.js';
import { PARTS, fitsIn } from './mealplan.js';
import { addDays } from './cycle.js';
import { CARDIO, kcalIn } from './exercises.js';
import { GOALS, wayOf } from './goals.js';
import { LOOKS, choice, setLook } from './theme.js';
import { STEPS, LIMITS, draft, save } from './setup.js';
import { FAST, fastStop } from './health.js';
import { doPlan } from './move.js';
import { dayDone, dayParts, setPart } from './dayparts.js';
import { canMove } from './skipmeal.js';
import { times } from './bells.js';
import { STUDY, isStudent, saveStudy, study } from './study.js';
import { nice, dateText, portionName } from './ui.js';
import { afterWeight } from './insight.js';
import { logWalk, walkNow } from './steps.js';

const between = (value, low, high) => (value !== null && value !== '' && Number(value) >= low && Number(value) <= high ? Number(value) : null);
const words = (text, most = 80) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
const low = (text) => words(text).toLowerCase();
const isTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
const mealOf = (meal) => (PARTS[meal] ? meal : null);
export const mealWord = (meal) => PARTS[meal].name.toLowerCase();

// "today", "tomorrow", "yesterday" or a date. Nothing said means today. null when it is no day.
export function dayFrom(text, today = S.today()) {
  if (!text || text === 'today') return today;
  if (text === 'tomorrow') return addDays(today, 1);
  if (text === 'yesterday') return addDays(today, -1);
  return /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : null;
}
// What the person tells about an earlier day goes there, up to two weeks back.
const earlier = (a) => { const day = dayFrom(a.day); return day && day < S.today() && day >= addDays(S.today(), -14) ? { day } : {}; };
const isAhead = (a) => !dayFrom(a.day) || dayFrom(a.day) > S.today() || dayFrom(a.day) < addDays(S.today(), -14);
const onDay = (day) => (day === S.today() ? 'today' : day === addDays(S.today(), -1) ? 'yesterday' : day === addDays(S.today(), 1) ? 'tomorrow' : dateText(day));

// A food of the app this person may have. Every word that was said must be in its name.
export function foodCalled(name, { any = false } = {}) {
  const all = [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])];
  const p = T.profile();
  const exact = all.find((f) => f.id === name);
  if (exact && (any || !(p.dislikes || []).includes(exact.id))) return exact;
  return name ? T.searchFoods(words(name), all).find((f) => any || !(p.dislikes || []).includes(f.id)) || null : null;
}
// Rows of the person's meals with this food: the newest meal last
function rowsWith(name, meal, day) {
  const asked = foodCalled(name, { any: true });
  return Object.keys(PARTS).filter((slot) => !meal || slot === meal).flatMap((slot) => T.plannedOn(slot, day).map((row, index) => ({ slot, index, row })))
    .filter(({ row }) => (asked && row.id === asked.id) || low(row.data.name).includes(low(name)));
}
const ownNow = () => C.settings().own.filter((r) => !r.day || r.day >= C.careDay());
// The reminder the person means: the one that shares most words with what they said
export function reminderCalled(text) {
  const said = low(text).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !['my', 'to', 'me', 'at', 'of', 'it', 'am', 'pm', 'for', 'took', 'the', 'reminder', 'remind', 'medicine', 'tablet', 'take'].includes(w));
  const all = ownNow();
  const best = all.map((r) => ({ r, n: said.filter((w) => low(r.text).includes(w)).length })).sort((a, b) => b.n - a.n)[0];
  if (best?.n) return best.r;
  const meds = all.filter((r) => r.med);
  return /medicine|tablet|dawai|pill|goli/i.test(text) && meds.length === 1 ? meds[0] : null;
}
// What the person did, as an exercise of the app
const SPORT = [[/brisk|fast walk/, 'brisk'], [/treadmill/, 'treadmill'], [/walk|chal|ghoom|stroll/, 'walk'], [/jog/, 'jog'], [/run|daud/, 'run'], [/skip|rope/, 'skip'], [/zumba/, 'zumba'], [/danc|nach/, 'dance'], [/surya/, 'surya'], [/yoga/, 'yoga'], [/stretch/, 'stretch'], [/swim|tair/, 'swim'], [/exercise bike|spinning/, 'bike'], [/cycl|bicycle|bike/, 'cycle'], [/badminton/, 'badminton'], [/table tennis|ping/, 'tabletennis'], [/cricket/, 'cricket'], [/stair|seedh/, 'stairs'], [/box/, 'kickbox'], [/hoop/, 'hoop'], [/aerobic/, 'aerobics'], [/row/, 'rowing']];
const sportOf = (name) => { const id = SPORT.find(([is]) => is.test(low(name)))?.[1]; return CARDIO.find((c) => c.id === id) || CARDIO.find((c) => low(c.name) === low(name)) || null; };

// Parts of today's workout in a sentence: "cardio", "abs", "warm up". Gives the names as the app writes them.
const PARTWORD = { 'Warm-up': /\bwarm ?-?up\b/, 'Cool-down': /\bcool ?-?down\b/, Cardio: /\bcardio\b/, HIIT: /\bhiit\b/, Abs: /\b(abs|core|stomach)\b/ };
const partsIn = (text, day = S.today()) => [...new Set(dayParts(day).map((p) => p.name))].filter((name) => (PARTWORD[name] || new RegExp(`\\b${low(name).split(/ and | /)[0].replace(/s$/, '')}s?\\b`)).test(low(text)));
const openPart = (name, day) => dayParts(day).some((p) => p.name === name && p.state === 'open');
const markPart = (name, day, state) => dayParts(day).filter((p) => p.name === name && p.state === 'open').forEach((p) => setPart(day, p.key, state));

const TOPICS = { water: ['water'], food: ['food', 'tips'], steps: ['walk'], workout: ['move'], breaks: ['work'], teeth: ['teeth'], sleep: ['sleep'], mood: ['mood'], medicine: ['medicine'], own: ['own'] };
const PAGES = { today: 'Home', food: 'Food', move: 'Exercise', progress: 'Progress', health: 'Health', cycle: 'Period', settings: 'More', play: 'Games', reminders: 'Reminders', care: 'My care', brush: 'Brush with me', breathe: 'Breathe with me', rain: 'Rain sound', yoga: 'Gentle yoga', jump: 'Chintu Jump', adventure: 'Chintu\'s Adventure', commando: 'Chintu Commando', crate: 'Chintu\'s Crate Bash' };
const DAYTIMES = { wake: 'Wake up', workout: 'Workout', breakfast: 'Breakfast', from: 'Work starts', lunch: 'Lunch', to: 'Work ends', dinner: 'Dinner', bed: 'Sleep' };

// Changes the profile like the pages do. Gives the words of what is wrong, or nothing.
function changed(more, step) { const d = { ...draft(), ...more }; return STEPS[step].done(d) ? null : d; }

// check: gives the clean entry, or null when it makes no sense. line: [picture, name, small text].
// now: it is done at once and can be taken back. The others wait for a yes.
const DOINGS = {
  water: { now: true, check: (a) => { const ml = between(a.ml, 50, 3000); return ml && !isAhead(a) && { ml: Math.round(ml), ...earlier(a) }; }, line: (a) => ['water', `${nice(a.ml)} ml`, a.day ? `Water, ${onDay(a.day)}` : 'Water'], run: (a) => T.logWater(a.ml, a.day) },
  weight: { check: (a) => { const kg = between(a.kg, 30, 250); return kg && !isAhead(a) && { kg: Math.round(kg * 10) / 10, ...earlier(a) }; }, line: (a) => ['scale', `${a.kg} kg`, `Weight ${onDay(a.day || S.today())}`], run: (a) => { if (a.day) { T.saveWeight(a.kg, a.day); return null; } const before = T.weights().at(-1)?.kg; T.saveWeight(a.kg); return { text: afterWeight(a.kg, before), fine: true }; } },
  walk: { now: true, check: (a) => { const way = { km: between(a.km, 0.1, 100), mins: between(a.minutes, 1, 1200) }; const w = way.km && walkNow(way); return w && { km: way.km, ...(way.mins && { minutes: way.mins }), steps: w.steps, kcal: w.kcal }; }, line: (a) => ['👟', `${a.km} km${a.minutes ? ` in ${a.minutes} min` : ''}`, `${nice(a.steps)} steps, ${nice(a.kcal)} cal`], run: (a) => { logWalk({ km: a.km, mins: a.minutes }); } },
  steps: { now: true, check: (a) => { const n = between(a.n, 1, 100000); return n && !isAhead(a) && { n: Math.round(n), ...earlier(a) }; }, line: (a) => ['👟', `${nice(a.n)} steps`, onDay(a.day || S.today()).replace(/^./, (c) => c.toUpperCase())], run: (a) => { const day = a.day || C.careDay(); S.put('steps', { n: a.n }, { id: `steps:${day}`, day }); } },
  sleep: { now: true, check: (a) => { const n = between(a.hours, 0.5, 24); return n && { hours: Math.round(n * 10) / 10 }; }, line: (a) => ['🌙', `${a.hours} hours`, 'Sleep'], run: (a) => S.put('sleep', { n: a.hours }, { id: `sleep:${C.careDay()}`, day: C.careDay() }) },
  // A food that was eaten. A food of the app has its own calories, another one brings them along.
  food: {
    check: (a) => {
      const meal = mealOf(a.meal) || T.mealNow();
      const qty = between(a.qty, 0.25, 20) || 1;
      if (isAhead(a)) return null;
      if (a.food) return T.allFoods()[a.food] ? { ...earlier(a), food: a.food, qty, meal, label: a.label || portionName(T.allFoods()[a.food], qty), kcal: Math.round(T.allFoods()[a.food].kcal * qty) } : null;
      const mine = foodCalled(a.name, { any: true });
      if (mine && low(mine.name) === low(a.name)) return { ...earlier(a), food: mine.id, qty, meal: MORNING_DRINKS.includes(mine.id) ? 'morning' : meal, label: portionName(mine, qty), kcal: Math.round(mine.kcal * qty) };
      const kcal = between(a.kcal, 1, 3000);
      return kcal && words(a.name) && { ...earlier(a), name: `${qty !== 1 ? `${qty} ` : ''}${words(a.name, 60)}`, kcal: Math.round(kcal), protein: Math.round((between(a.protein, 0, 300) || 0) * 10) / 10, meal };
    },
    line: (a) => [{ id: a.food, icon: T.allFoods()[a.food]?.icon || '🍽️' }, a.label || a.name, `${nice(a.kcal)} cal, ${mealWord(a.meal)}${a.day ? `, ${onDay(a.day)}` : ''}`],
  },
  // The planned food of a meal was eaten
  ate: { check: (a) => mealOf(a.meal) && T.mealOn(a.meal, S.today()).left.length > 0 && { meal: a.meal }, line: (a) => ['🍽️', PARTS[a.meal].name, 'Eaten as planned'], run: (a) => T.tickAll(a.meal, S.today()), now: true },
  // A planned meal or the workout was left out
  skip: {
    now: true,
    check: (a) => { const what = a.what === 'workout' ? 'workout' : mealOf(a.what || a.meal); const day = dayFrom(a.day); const [part] = a.part && what === 'workout' && day ? partsIn(a.part, day) : []; if (part) return !isAhead(a) && openPart(part, day) && { what, part, ...earlier(a) }; return what && !isAhead(a) && !T.isSkipped(what, day) && (what === 'workout' ? T.planOn(day).list.length > 0 && !dayDone(day) : T.mealOn(what, day).rows.every((r) => !r.rec)) && { what, ...earlier(a) }; },
    line: (a) => (a.what === 'workout' ? ['🏃', a.part || 'Workout', `Skipped ${onDay(a.day || S.today())}`] : ['🍽️', PARTS[a.what].name, `Skipped ${onDay(a.day || S.today())}`]),
    // The calories of a skipped meal are not lost: he asks where they should go.
    run: (a) => { if (a.part) { markPart(a.part, a.day || S.today(), 'skipped'); return null; } T.skip(a.what, a.day); const day = a.day || S.today(); return a.what !== 'workout' && canMove(a.what, day) ? { text: `${nice(T.freeOf(a.what, day))} calories are free now. Shall I give them to your other meals?`, does: T.takers(a.what, day).length > 1 ? [['Divide them', 'movecal', a.what, day], ['I choose the meal', 'choosecal', a.what, day]] : [[`Yes, to ${mealWord(T.takers(a.what, day)[0])}`, 'movecal', a.what, day]] } : null; },
  },
  // Puts a food in a meal that comes, when there is place for it
  plan: {
    check: (a) => {
      const day = dayFrom(a.day);
      const food = foodCalled(a.food || a.name);
      if (!food || !day || day < S.today() || !allowed(food, T.profile()) || clash(food.id, T.profile().conditions)) return null;
      const meal = MORNING_DRINKS.includes(food.id) ? 'morning' : mealOf(a.meal) || T.mealNow();
      // When the whole amount has no place, he offers the amount that fits. The person sees it before the yes.
      const qty = between(a.qty, 0.25, 20) || 1;
      const { left } = T.room(meal, day);
      return { food: food.id, qty: food.kcal * qty > left + 1 ? fitsIn(food, qty, left) || qty : qty, meal, day };
    },
    line: (a) => [T.allFoods()[a.food], portionName(T.allFoods()[a.food], a.qty), `${PARTS[a.meal].name}, ${onDay(a.day)}`],
    run: (a) => {
      const food = T.allFoods()[a.food];
      if (food.kcal * a.qty > T.room(a.meal, a.day).left + 1) return { text: `${PARTS[a.meal].name} is full. Open it, and we make some place for ${food.name}.`, does: [['Open it', 'mealon', a.meal, a.day]] };
      const { ai } = T.mealOn(a.meal, a.day);
      T.saveRows(a.meal, a.day, [...T.plannedOn(a.meal, a.day), { id: a.food, qty: a.qty }], ai);
      return null;
    },
  },
  unfood: {
    check: (a) => { const day = dayFrom(a.day); const name = words(a.food || a.name); return name && day && rowsWith(name, mealOf(a.meal), day).length ? { food: name, meal: rowsWith(name, mealOf(a.meal), day).at(-1).slot, day } : null; },
    line: (a) => { const { row } = rowsWith(a.food, a.meal, a.day).at(-1) || {}; return [row ? { id: row.id, icon: row.data.icon } : foodCalled(a.food, { any: true }) || '🍽️', row?.data.name || a.food, `Take away from ${mealWord(a.meal)}, ${onDay(a.day)}`]; },
    run: (a) => { const hit = rowsWith(a.food, a.meal, a.day).at(-1); if (hit) T.removeRow(hit.slot, a.day, hit.index); },
  },
  dislike: { check: (a) => { const f = foodCalled(a.food || a.name, { any: true }); return f && !(T.profile().dislikes || []).includes(f.id) && { food: f.id }; }, line: (a) => [T.allFoods()[a.food], T.allFoods()[a.food].name, 'I never suggest it again'], run: (a) => { T.saveDislikes([...(T.profile().dislikes || []), a.food]); } },
  like: { check: (a) => { const f = foodCalled(a.food || a.name, { any: true }); return f && (T.profile().dislikes || []).includes(f.id) && { food: f.id }; }, line: (a) => [T.allFoods()[a.food], T.allFoods()[a.food].name, 'I may suggest it again'], run: (a) => { T.saveDislikes(T.profile().dislikes.filter((id) => id !== a.food)); } },
  // The planned workout, or something else the person did
  workout: {
    now: true,
    check: (a) => {
      if (isAhead(a)) return null;
      const day = S.today();
      const mins = between(a.minutes, 1, 600);
      const [part] = a.part && !earlier(a).day ? partsIn(a.part, day) : [];
      if (part) return openPart(part, day) ? { part } : null;
      if (!earlier(a).day && (!mins || /^(plan|planned|my workout|workout)$/.test(low(a.name)))) if (T.planOn(day).list.length && !T.workouts(day).length && !dayDone(day)) return { plan: true };
      const sport = sportOf(a.name || '');
      return mins && words(a.name) ? { ...earlier(a), ...(sport && { sport: sport.id }), name: sport?.name || words(a.name, 40).replace(/^./, (c) => c.toUpperCase()), minutes: Math.round(mins) } : null;
    },
    line: (a) => (a.part ? ['💪', a.part, 'Done'] : a.plan ? ['💪', 'Workout', 'Done as planned'] : [CARDIO.find((c) => c.id === a.sport)?.icon || '⭐', a.name, `${a.minutes} min, about ${nice(burnOf(a))} cal${a.day ? `, ${onDay(a.day)}` : ''}`]),
    run: (a) => { if (a.part) markPart(a.part, S.today(), 'done'); else if (a.plan) doPlan(S.today()); else S.put('workout', { name: a.name, icon: CARDIO.find((c) => c.id === a.sport)?.icon || '⭐', mins: a.minutes, kcal: burnOf(a), plan: false, items: a.sport ? [{ id: a.sport, mins: a.minutes, pace: 'mid' }] : [] }, { day: a.day || S.today() }); },
  },
  reminder: {
    now: true, rings: true,
    check: (a) => {
      const text = words(a.text);
      if (!text || !isTime(a.time)) return null;
      const once = a.day && a.day !== 'daily' && a.day !== 'every day';
      const day = once ? (a.day === 'today' ? C.nextDay(a.time) : dayFrom(a.day)) : null;
      return once && (!day || day < C.careDay()) ? null : { text: text.replace(/^./, (c) => c.toUpperCase()), time: a.time, ...(day && { day }), ...((a.medicine || a.med) && { med: true }) };
    },
    line: (a) => [a.med ? '💊' : '🔔', a.text, `${a.day ? onDay(a.day).replace(/^./, (c) => c.toUpperCase()) : 'Every day'}, ${C.timeText(a.time)}`],
    run: ({ type, ...a }) => C.addOwn(a),
  },
  // Another time for a reminder that is there
  retime: {
    now: true, rings: true,
    check: (a) => { const r = ownNow().find((x) => x.id === a.id) || reminderCalled(a.text); return r && isTime(a.time) && r.time !== a.time ? { id: r.id, text: r.text, time: a.time, was: r.time } : null; },
    line: (a) => ['🔔', a.text, `${C.timeText(a.was)}, now ${C.timeText(a.time)}`],
    run: (a) => { const { own } = C.settings(); C.saveSettings({ own: own.map((r) => (r.id === a.id ? { ...r, time: a.time, ...(r.day && !r.about && { day: C.nextDay(a.time) }) } : r)) }); },
  },
  unremind: {
    check: (a) => { if (low(a.text) === 'all') return ownNow().length ? { all: true } : null; const r = reminderCalled(a.text); return r && { id: r.id, text: r.text, time: r.time }; },
    line: (a) => ['🔔', a.all ? 'All my reminders' : a.text, a.all ? 'Take them away' : `Take away, ${C.timeText(a.time)}`], run: (a) => (a.all ? C.saveSettings({ own: [] }) : C.dropOwn(a.id)),
  },
  // A medicine or another own reminder is done for today
  took: { now: true, check: (a) => { const r = reminderCalled(a.text); return r && !(C.doneOn().own || []).includes(r.id) ? { id: r.id, text: r.text, med: !!r.med } : null; }, line: (a) => [a.med ? '💊' : '🔔', a.text, 'Done today'], run: (a) => { C.saveDone({ own: [...(C.doneOn().own || []), a.id] }); } },
  goal: {
    check: (a) => {
      const p = T.profile();
      const kg = between(a.kg, 30, 250);
      let goal = GOALS[a.goal] ? a.goal : p.goal;
      const way = !kg ? null : kg < T.weightNow() ? 'lose' : kg > T.weightNow() ? 'gain' : null;
      if (way && wayOf(goal) !== way && !GOALS[a.goal]) goal = way;
      // Fast only for those who can do it safely
      const pace = { slow: 0.25, normal: 0.5, fast: FAST }[a.speed];
      if (pace === FAST && (wayOf(goal) !== 'lose' || fastStop(p, T.weightNow()))) return null;
      if (!kg && goal === p.goal && (!pace || pace === p.pace)) return null;
      const goalWeight = kg || (wayOf(goal) === wayOf(p.goal) ? p.goalWeight : null);
      return changed({ goal, goalWeight, ...(goal !== 'tone' && { goalWaist: null }) }, 'goal') && { goal, ...(goalWeight && { kg: Math.round(goalWeight * 10) / 10 }), ...(pace && { speed: a.speed }) };
    },
    line: (a) => ['🎯', GOALS[a.goal].name, `${a.kg && wayOf(a.goal) !== 'maintain' ? `Goal: ${a.kg} kg` : 'My goal'}${a.speed ? `, ${a.speed}` : ''}`],
    run: (a) => { const d = changed({ ...(a.speed && { pace: { slow: 0.25, normal: 0.5, fast: FAST }[a.speed] }), goal: a.goal, goalWeight: wayOf(a.goal) === 'maintain' ? null : a.kg || null, ...(a.goal !== 'tone' && { goalWaist: null }) }, 'goal'); if (d) save(d); },
  },
  about: {
    check: (a) => {
      const more = { ...(words(a.name, 40) && { name: words(a.name, 40) }), ...(between(a.age, ...LIMITS.age) && { age: Math.round(a.age) }), ...(between(a.height, ...LIMITS.height) && { height: Math.round(a.height * 100) / 100 }), ...(between(a.waterGoal, 1000, 5000) && { waterGoal: Math.round(a.waterGoal) }), ...(between(a.stepGoal, 1000, 30000) && { stepGoal: Math.round(a.stepGoal) }) };
      return Object.keys(more).length && (!(more.age || more.height) || changed(more, 'body')) ? more : null;
    },
    line: (a) => ['📝', [a.name, a.age && `${a.age} years`, a.height && `${a.height} cm`, a.waterGoal && `${nice(a.waterGoal)} ml water a day`, a.stepGoal && `${nice(a.stepGoal)} steps a day`].filter(Boolean).join(', '), 'About me'],
    run: ({ type, ...more }) => { if (more.age || more.height) save({ ...draft(), ...more }); else T.saveProfile(more); },
  },
  // The times of the day: Chintu speaks around them
  times: {
    check: (a) => {
      const learns = isStudent();
      const set = Object.fromEntries(Object.keys(DAYTIMES).filter((k) => isTime(a[k]) && !(learns && ['from', 'to'].includes(k))).map((k) => [k, a[k]]));
      // A student: "college": "09:00-15:00", or "off"
      if (learns) for (const id of Object.keys(STUDY)) { const text = String(a[id] || ''); const [from, to] = text.split(/ ?(?:-|–|to) ?/); if (text === 'off' || (isTime(from) && isTime(to) && from < to)) set[id] = text === 'off' ? text : `${from}-${to}`; }
      return Object.keys(set).length ? set : null;
    },
    line: (a) => ['🌅', [...Object.keys(DAYTIMES).filter((k) => a[k]).map((k) => `${DAYTIMES[k]} ${C.timeText(a[k])}`), ...Object.keys(STUDY).filter((id) => a[id]).map((id) => `${STUDY[id][1]} ${a[id] === 'off' ? 'off' : a[id].split('-').map(C.timeText).join(' to ')}`)].join(', '), 'My day'],
    run: ({ type, bed, ...set }) => {
      const places = study();
      const told = Object.keys(STUDY).filter((id) => set[id]);
      for (const id of told) { places.on = places.on.filter((x) => x !== id); if (set[id] !== 'off') { places.on.push(id); places.hours[id] = set[id].split('-'); } delete set[id]; }
      if (told.length) saveStudy(places);
      if (bed || Object.keys(set).length) C.saveSettings({ ...(bed && { bed }), ...(Object.keys(set).length && { times: { ...times(), ...set } }) });
    },
  },
  // Which messages come, and how many
  messages: {
    now: true,
    check: (a) => { const often = ['few', 'normal', 'often'].includes(a.often) && a.often; if (between(a.every, 1, 1440)) return { every: Math.min(240, Math.max(30, Math.round(a.every / 30) * 30)) }; return often ? { often } : TOPICS[a.topic] && typeof a.on === 'boolean' ? { topic: a.topic, on: a.on } : null; },
    line: (a) => [a.every ? 'water' : '💌', a.every ? `Every ${a.every % 60 ? `${a.every} minutes` : a.every === 60 ? 'hour' : `${a.every / 60} hours`}` : a.often ? `${{ few: 'Few', normal: 'Normal', often: 'Many' }[a.often]} messages` : `${a.topic === 'own' ? 'My reminders' : a.topic.replace(/^./, (c) => c.toUpperCase())}: ${a.on ? 'on' : 'off'}`, 'My messages'],
    run: (a) => { const { off } = C.settings(); C.saveSettings(a.every ? { every: a.every, off: off.filter((x) => x !== 'water') } : a.often ? { often: a.often } : { off: a.on ? off.filter((x) => !TOPICS[a.topic].includes(x)) : [...new Set([...off, ...TOPICS[a.topic]])] }); },
  },
  look: {
    now: true,
    check: (a) => (['light', 'dark'].includes(a.mode) ? { mode: a.mode } : LOOKS[a.season] || a.season === 'auto' || a.mode === 'season' ? { mode: 'season', season: LOOKS[a.season] ? a.season : 'auto' } : null),
    line: (a) => ['🎨', a.mode === 'season' ? LOOKS[a.season]?.name || 'Festival' : `${a.mode.replace(/^./, (c) => c.toUpperCase())} colours`, 'Colours'], run: (a) => setLook(a, S.today()),
  },
  period: { now: true, check: (a) => (T.profile().cycle && !isAhead(a) && !S.get(`pday:${dayFrom(a.day)}`) ? { day: dayFrom(a.day) } : null), line: (a) => ['🌸', 'Period', `Started ${onDay(a.day)}`], run: (a) => S.put('pday', { on: true }, { id: `pday:${a.day}`, day: a.day }) },
  clearweight: { check: () => (T.clearWeight && T.weights().length ? {} : null), line: () => ['scale', 'All my weights', 'Clear and start again'], run: () => { T.clearWeight(); } },
  // These only open something. The page of the chat does it (chat.js).
  open: { now: true, opens: true, check: (a) => (Object.hasOwn(PAGES, a.page) && (a.page !== 'cycle' || T.profile().cycle) ? { page: a.page } : null), line: (a) => ['✨', PAGES[a.page], 'Opening'] },
  recipe: { now: true, opens: true, check: (a) => { const f = foodCalled(a.food || a.name, { any: true }); return cookable(f) && { food: f.id }; }, line: (a) => [T.allFoods()[a.food], T.allFoods()[a.food].name, 'Recipe'] },
};
const burnOf = (a) => Math.round(kcalIn(a.sport || 'walk', a.minutes, T.weightNow(), 'mid'));

// It is like that already, so there is nothing to do and nothing went wrong.
const ALREADY = {
  skip: (a) => (a.part && partsIn(a.part).length > 0) || T.isSkipped(a.what === 'workout' ? a.what : mealOf(a.what || a.meal), dayFrom(a.day) || undefined),
  unfood: (a) => !!words(a.food || a.name),
  unremind: () => true,
  took: (a) => !!reminderCalled(a.text),
  like: () => true,
  dislike: (a) => !!foodCalled(a.food || a.name, { any: true }),
  retime: (a) => reminderCalled(a.text)?.time === a.time,
};
// Why a food cannot go in the plan
const whyNot = (a) => {
  if (a?.type !== 'plan' || !words(a.food || a.name)) return '';
  const food = foodCalled(a.food || a.name, { any: true });
  if (!food) return `I do not find "${words(a.food || a.name, 40)}" in the app. You can add it in Food as your own food.`;
  return !allowed(food, T.profile()) || clash(food.id, T.profile().conditions) ? `${food.name} does not fit your diet, allergies or health, so I did not add it.` : '';
};
// Keeps what makes sense, with how many did not.
export function checked(list) {
  const good = (Array.isArray(list) ? list : []).slice(0, 8).map((a) => { const how = a && Object.hasOwn(DOINGS, a.type) && DOINGS[a.type]; const clean = how && how.check(a); return clean ? { type: a.type, ...clean } : null; });
  return { list: good.filter(Boolean), bad: good.filter((a, i) => !a && !(list[i] && Object.hasOwn(ALREADY, list[i].type) && ALREADY[list[i].type](list[i]))).length, why: good.map((a, i) => !a && whyNot(list[i])).find(Boolean) || '' };
}
export const lineOf = (a) => DOINGS[a.type].line(a);
export const isNow = (a) => !!DOINGS[a.type].now;
export const isOpen = (a) => !!DOINGS[a.type].opens;
export const rings = (a) => !!DOINGS[a.type].rings;

// Does the entries. Gives back how to undo them, and what still has to be said.
const KINDS = ['water', 'weight', 'steps', 'sleep', 'mood', 'food', 'foodday', 'foodweek', 'dietplan', 'workout', 'dayplan', 'skip', 'care', 'done', 'profile', 'pday', 'periodover'];
export function doAll(list) {
  const now = () => new Map(KINDS.flatMap((kind) => S.list(kind)).map((r) => [r.id, r]));
  const before = now();
  const look = choice();
  const said = [];
  S.together(() => { for (const a of list) { const next = DOINGS[a.type].run?.(a); if (next?.text) said.push(next); } });
  // Only what changed here goes back, not what the person did later.
  const after = now();
  const fresh = [...after.keys()].filter((id) => !before.has(id));
  const old = [...before.values()].filter((r) => after.get(r.id) !== r);
  const undo = () => {
    S.together(() => { fresh.forEach((id) => S.remove(id)); old.forEach(S.restore); });
    if (list.some((a) => a.type === 'look')) setLook(look, S.today());
  };
  return { undo, said };
}

// ---------- plain sentences the app understands by itself ----------
const clock = (text) => { const r = C.readReminder(`remind me x ${text}`); return r?.time || null; };
const MEALS = [[/breakfast|nashta/, 'breakfast'], [/lunch|dopahar/, 'lunch'], [/dinner|raat ka/, 'dinner'], [/snack/, 'snack'], [/detox/, 'morning']];
const PLACE = [[/\breminders?\b/, 'reminders'], [/\bmy care\b|care page/, 'care'], [/progress|graph|chart/, 'progress'], [/\bperiod|cycle page/, 'cycle'], [/health/, 'health'], [/\b(exercise|workout) ?(page|plan)?$/, 'move'], [/\b(food|diet|meals?) ?(page|plan)?$/, 'food'], [/\bhome\b/, 'today'], [/\b(settings?|more)\b/, 'settings'], [/\badventure\b/, 'adventure'], [/\bcommando\b/, 'commando'], [/\bcrates?\b/, 'crate'], [/\bjump\b/, 'jump'], [/\bgames?\b/, 'play']];
// Gives { reply, actions }, or null when it is something else. Only clear orders, so a talk is never taken for one.
export function readDoing(text) {
  const t = low(text).replace(/^(hey |hi |ok |okay |please |pls |chintu[, ]*|can you |could you |zara )+/, '').replace(/[.!]+$/, '');
  if (/\?$/.test(t) && !/^(open|show|play)/.test(t)) return null;
  const many = (type, a, reply) => { const { list } = checked([{ type, ...a }]); return list.length ? { reply, actions: list } : null; };
  let m = t.match(/^(?:open|show(?: me)?|go to|take me to|kholo|dikhao)\s+(?:the |my |mera |meri )?(.+?)(?: page| kholo| dikhao)?$/) || t.match(/^(?:let'?s |i want to )?(play)\b/);
  if (m) {
    const page = m[1] === 'play' ? PLACE.slice(-3).find(([is]) => is.test(t))?.[1] || 'play' : PLACE.find(([is]) => is.test(m[1]))?.[1];
    const out = page && many('open', { page }, `Here we go: ${PAGES[page]}!`);
    if (out) return out;
  }
  if (/\b(dark|night|light|day) (mode|theme|colou?rs?)\b/.test(t) && t.split(' ').length < 9) { const mode = /dark|night/.test(t) ? 'dark' : 'light'; return many('look', { mode }, mode === 'dark' ? 'Cosy! Dark colours are on.' : 'Bright and fresh! Light colours are on.'); }
  if (/\bperiods?\b.*\b(started|start ho|aa ga\w+|came|has come|shuru)\b/.test(t) && !/when|kab|did|not|late/.test(t)) { const out = many('period', { day: /yesterday/.test(t) ? 'yesterday' : 'today' }, 'I marked it for you. Be extra kind to yourself now: something warm, slow breaths, and rest.'); if (out) return { ...out, own: true, body: true, does: [['Breathe with me', 'calm', 'breathe'], ['Something warm', 'calm', 'warm']] }; }
  if (/\bfestival (mode|theme|colou?rs?|look)\b/.test(t)) return many('look', { mode: 'season' }, 'Festive! I changed the colours.');
  m = t.match(/\b(\d[\d,]*)\s*(?:steps?|kadam)\b/);
  if (m && /\b(walk|walked|did|done|today|chal|chala|chali|kiye|have|got|add|log)\b/.test(t) && !/goal|target/.test(t)) return many('steps', { n: m[1].replace(/,/g, '') }, 'Look at you go! I wrote down your steps.');
  m = t.match(/\b(?:slept|sleep|soya|soyi)\b.*?\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ghante)\b/) || t.match(/\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ghante)\b.*\b(?:slept|sleep last night|soya|soyi)\b/);
  if (m && !/should|need|want|chahiye|daily|every|usually|always|normally|\bonly .* a (day|night)|roz/.test(t)) return many('sleep', { hours: m[1] }, C.sleepReply(Number(m[1])).text);
  if (/\b(took|taken|had|kha li|le li|finished)\b/.test(t) && /\b(medicine|tablet|pill|dawai|goli)\b/.test(t)) { const out = many('took', { text: t }, 'Very good! That is done for today.'); if (out) return out; }
  // "Cardio done, but I skipped abs": every piece of the sentence says what happened to its own part
  if (t.split(' ').length < 18 && /\b(did|done|finished|completed|skip(ped)?|missed|kar liya|kiya|ho gaya|nahi)\b/.test(t) && !/yesterday|\bkal\b|should|want|will|tomorrow/.test(t) && partsIn(t).length) {
    const NOT = /\b(skip(ped)?|missed|left|not|nahi|chhod\w*)\b|n['’ ]?t\b/;
    const acts = []; let last = null;
    for (const piece of t.replace(/\b(kiya|kari|ho gaya|kar liya)\b/g, '$1,').split(/,|;|\.|\bbut\b|\band\b|\baur\b|\bpar\b|\blekin\b/)) {
      if (NOT.test(piece)) last = 'skip'; else if (/\b(did|done|finished|completed|kar liya|kiya|ho gaya)\b/.test(piece)) last = 'workout';
      for (const part of partsIn(piece)) acts.push({ part, how: last });
    }
    const all = acts.map((x) => ({ part: x.part, how: x.how || acts.find((y) => y.how)?.how })).filter((x) => x.how);
    const { list } = checked(all.map((x) => (x.how === 'skip' ? { type: 'skip', what: 'workout', part: x.part } : { type: 'workout', part: x.part })));
    if (list.length) return { reply: list.every((a) => a.type === 'skip') ? 'That is okay. I marked only that as skipped, the rest still counts.' : list.some((a) => a.type === 'skip') ? 'Well done! I counted what you did and marked the rest as skipped.' : 'Well done! I counted it.', actions: list };
  }
  if (/\b(did|done|finished|completed|kar liya|ho gaya|khatam)\b/.test(t) && /\b(workout|exercise|kasrat|gym)\b/.test(t) && !/\bnot\b|n't|nahi/.test(t)) { const out = many('workout', { name: 'plan' }, 'You did it! I am so proud of you. I wrote it down.'); if (out) return out; }
  if (/\b(skipped|missed|did ?n.?t (eat|have|do)|did not (eat|have|do)|nahi (khaya|khayi|kiya|kari|ki))\b/.test(t) && !/yesterday|kal\b|always|often|every|usually|last|week/.test(t) && t.split(' ').length < 10) {
    const what = /\b(workout|exercise|gym|kasrat)\b/.test(t) ? 'workout' : MEALS.find(([is]) => is.test(t))?.[1];
    const out = what && many('skip', { what }, what === 'workout' ? 'That is okay, I marked it as skipped. Even 5 easy minutes later today would be lovely.' : T.profile().conditions.includes('diabetes') ? 'I marked it as skipped. With diabetes, please do not stay without food for long. Eat something small soon.' : 'Okay, I marked it as skipped. Eat something small when you get hungry.');
    if (out) return out;
    if (what && T.isSkipped(what)) return { reply: `Yes, ${what === 'workout' ? 'your workout' : `your ${mealWord(what)}`} is already marked as skipped today. No problem at all.` };
  }
  m = t.match(/\b(\d+(?:\.\d+)?)\s*(?:kms?|kilomet\w+)\b/);
  if (m && /\b(walk(ed)?|ran|run|jogged|chal\w*|daud\w*)\b/.test(t) && !/\bnot\b|n't|nahi|goal|remind|should|want|will/.test(t)) {
    const [, n, unit] = t.match(/\b(\d+(?:\.\d+)?)\s*(min\w*|hours?|hrs?|ghant\w)\b/) || [];
    return many('walk', { km: m[1], minutes: n && Number(n) * (/^m/.test(unit) ? 1 : 60) }, 'Look at you go! I worked out the steps and calories.') || { reply: 'That is very fast! Please check the distance and the time, and tell me again.' };
  }
  m = t.match(/\b(\d+)\s*(?:min(?:ute)?s?|mins)\b/) || t.match(/\b(\d+|an?|half an?|one|two)\s*(?:hours?|hrs?|ghanta|ghante)\b/);
  if (m && /\b(did|walked|ran|danced|swam|cycled|played|jogged|kiya|kari|ki)\b/.test(t) && !/\bnot\b|n't|nahi/.test(t)) {
    const name = t.replace(/\bran\b/, 'run').replace(/\bswam\b/, 'swim');
    const n = /half/.test(m[1]) ? 30 : /min/.test(m[0]) ? Number(m[1]) : 60 * ({ a: 1, an: 1, one: 1, two: 2 }[m[1]] || Number(m[1]));
    if (sportOf(name)) return many('workout', { name, minutes: n }, 'Wow, well done! I wrote it down.');
  }
  if (/^(i |maine |i have |i've )*(just )?(ate|had|eaten|finished)\b.*\b(planned|my)\b/.test(t) || /\b(breakfast|lunch|dinner|snacks?|nashta)\b (kar liya|ho gaya|kha liya|done)$/.test(t)) {
    const meal = MEALS.find(([is]) => is.test(t))?.[1];
    if (meal && t.split(' ').length < 9) { const out = many('ate', { meal }, 'Yummy! I wrote it down as planned.'); if (out) return out; }
  }
  m = t.match(/^(?:recipe (?:of|for)|how (?:do i|to|can i) (?:make|cook|prepare)|give me (?:the |a )?recipe (?:of|for))\s+(.+)$/) || t.match(/^(.+?) (?:ki recipe|recipe|kaise bana\w*)$/);
  if (m) { const out = many('recipe', { food: m[1] }, 'Here is how we make it. Yum!'); if (out) return out; }
  m = t.match(/^i (?:do not|don'?t) (?:like|want to eat|eat) (.+)$/);
  if (m) { const out = many('dislike', { food: m[1] }, 'Okay. Shall I never suggest this again?'); if (out) return out; }
  m = t.match(/^(?:remove|delete|take away|hatao)\s+(?:the |my )?(.+?)(?:\s+from\s+(?:my |today'?s )?(breakfast|lunch|dinner|snacks?))?$/);
  if (m && !/remind|everything|all|weight/.test(m[1])) { const out = many('unfood', { food: m[1], meal: MEALS.find(([is]) => is.test(m[2] || ''))?.[1] }, 'Shall I take this away?'); if (out) return out; }
  if (/\b(clear|delete|remove|reset)\b.*\bweights?\b/.test(t)) { const out = many('clearweight', {}, 'Shall I clear all your weights, so you start fresh?'); if (out) return out; }
  m = /\b(goal|target)\b/.test(t) && /\b(change|set|make|update|want)\b/.test(t) && t.match(/\b(\d{2,3}(?:\.\d)?)\s*(?:kgs?|kilos?)?$/);
  if (m && !/step|water|calor/.test(t)) return many('goal', { kg: m[1] }, 'A new goal! Shall I set it?') || { reply: `That goal does not fit you. For your height, ${T.plan().range[0]} to ${T.plan().range[1]} kg is healthy. Tell me another one.` };
  if (/^(i )?(wake|get) up\b/.test(t)) return clock(`${t.replace(/^.*?up/, '')} morning`) && many('times', { wake: clock(`${t.replace(/^.*?up/, '')} morning`) }, 'Shall I keep this for my good morning?');
  return null;
}
