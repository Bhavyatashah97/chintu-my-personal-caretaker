// What the helper says by himself, and when. `dayNow` looks at the day of the person, `nextNudge` gives the one message
// that is needed now, or null. Nothing here draws anything. Moods and the period stay on the person's own devices, or in their account after a login.
import { herNear } from './herperiod.js';
import { atBooks } from './study.js';
import { findings } from './insight.js';
import { comesOn, ownWords, remindText, ringAt } from './moments.mjs';
import * as S from './store.js';
import * as T from './state.js';
import { FOOD, allowed } from './foods.js';
import { OMEGA, OMEGA_FISH, clash } from './care.js';
import { kindOf } from './jobs.js';
import { TIPS, fits, tipsFor } from './tips.js';
import { fastDay } from './dayparts.js';

// The helper's day starts at 4 in the morning, so an evening after midnight still belongs to the day before.
const START = 4 * 60;
const MIN = 60000;
const DAY = 24 * 60;
export const clock = (hour, min = 0) => (hour * 60 + min - START + DAY) % DAY;
const minutesOf = (time) => { const [hour, min] = time.split(':').map(Number); return clock(hour, min); };
export const careDay = (ms = Date.now()) => S.dayOf(new Date(ms - START * MIN));
const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
// "21:00" as "9:00 pm"
export const timeText = (time) => { const [hour, min] = time.split(':').map(Number); return `${hour % 12 || 12}:${String(min).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`; };

// ---------- what the person picked ----------
// `off` are the groups they do not want, `bed` is the bedtime, `own` are their own reminders: { id, text, time, day }. Without `day` it comes every day.
export const GROUPS = ['teeth', 'water', 'walk', 'tips', 'food', 'work', 'move', 'sleep', 'mood', 'medicine', 'own'];
export const settings = () => ({ off: [], bed: '22:30', own: [], ...S.get('care') });
// Minutes between two water and washroom breaks
export const breakEvery = () => settings().every || 120;
export const saveSettings = (more) => S.put('care', { ...settings(), ...more }, { id: 'care' });
export const STEP_GOAL = 7000;
export const stepGoal = () => T.profile().stepGoal || STEP_GOAL;
// What was done today that no other page keeps: the teeth and the own reminders
export const doneOn = (day = careDay()) => S.get(`done:${day}`) || {};
export const saveDone = (more, day = careDay()) => S.put('done', { ...doneOn(day), ...more }, { id: `done:${day}`, day });
// `old` is the reminder that gets changed. It gets a new id, so one that was already done today comes again.
// The first two days of her period, and the two days before it
const herFor = (day) => { const x = herNear(day).find(({ info }) => (info.bleeding && info.cycleDay <= 2) || (!info.bleeding && info.daysToNext > 0 && info.daysToNext <= 2)); return x ? { name: x.her.name, now: x.info.bleeding, day: x.info.cycleDay } : null; };
export function addOwn({ text, time, day, med }, old) {
  const own = settings().own.filter((r) => !r.day || r.day >= careDay());
  const mine = { id: S.newId(), text, time, ...(day && { day }), ...(med && { med }) };
  saveSettings({ own: own.some((r) => r.id === old) ? own.map((r) => (r.id === old ? mine : r)) : [...own, mine] });
}
// The two reminders about shopping: `plan` (choose the meals and buy ahead) and `shop` (the time of going, it rings 10 minutes before). null takes one away.
export const AHEAD = 10;
export const shopCare = (about) => settings().own.find((r) => r.about === about && (!r.day || r.day >= careDay())) || null;
export function saveShopCare({ plan, shop }) {
  const one = (about, text, x) => x && { id: S.newId(), about, text, time: x.time, ...(x.each ? { each: x.each, from: x.from } : { day: x.from }), ...(about === 'shop' && { ahead: AHEAD }) };
  saveSettings({ own: [...settings().own.filter((r) => !r.about && (!r.day || r.day >= careDay())), one('plan', 'Plan my meals', plan), one('shop', 'Go shopping', shop)].filter(Boolean) });
}
const ringMin = (r) => { const at = ringAt(r); return clock(Math.floor(at / 60), at % 60); };
// The day on which this time comes next
export function nextDay(time, now = new Date()) {
  const at = new Date(now);
  const [hour, min] = time.split(':').map(Number);
  at.setHours(hour, min, 0, 0);
  if (at <= now) at.setDate(at.getDate() + 1);
  return careDay(at.getTime());
}
export const dropOwn = (id) => saveSettings({ own: settings().own.filter((r) => r.id !== id) });

export const MOODS = { good: ['Good', '😊'], tired: ['Tired', '🥱'], stressed: ['Stressed', '😟'], low: ['Low', '😔'], unwell: ['Unwell', '🤕'] };
export const saveMood = (id, day = careDay()) => S.put('mood', { id, at: Date.now() }, { id: `mood:${day}`, day });

// ---------- the day ----------
const SALADS = ['salad', 'vegbasket', 'sproutschaat', 'kalachanachaat', 'soup', 'ragisoup'];
const OMEGAS = [...OMEGA.map(([id]) => id), ...OMEGA_FISH];
const SLOT_NAMES = ['morning', 'breakfast', 'lunch', 'snack', 'dinner', 'bed'];
const mayHave = (p) => (id) => allowed(FOOD[id], p) && !(p.dislikes || []).includes(id) && !clash(id, p.conditions);
// Is this tip good for the health of the person? The food list knows which tea does not go with which problem.
export function suits(id) {
  const p = T.profile();
  const food = FOOD[TIPS[id].food];
  return fits(id, (condition) => p.conditions.includes(condition)) && (!food || allowed(food, p));
}
// The tips that fit the person. A tea they do not want is left out.
export function tipsNow(goal) {
  const p = T.profile();
  return tipsFor(goal || p.goal, (condition) => p.conditions.includes(condition), mayHave(p)).filter((id) => !FOOD[TIPS[id].food] || mayHave(p)(TIPS[id].food));
}
// `memory` is what this device knows: { log: [{ id, at }], snooze: { id: until }, since }. Parts that take time to count are only counted when a message asks for them.
export function dayNow(memory = {}, now = Date.now()) {
  const day = careDay(now);
  const p = T.profile();
  const set = settings();
  const date = new Date(now);
  const ok = mayHave(p);
  const since = (ms) => (ms ? (now - ms) / MIN : Infinity);
  const drinks = S.list('water', day);
  const daysAgo = (d) => (d ? dayNumber(day) - dayNumber(d) : Infinity);
  const lastOf = (list) => list.reduce((most, r) => Math.max(most, r.updated), 0);
  const meals = {};
  const mealAt = (slot) => (meals[slot] ||= (() => {
    const { rows, left } = T.mealOn(slot, day);
    return { rows: rows.length, left: left.length, salad: rows.some((r) => SALADS.includes(r.id)), ate: since(lastOf(rows.filter((r) => r.rec).map((r) => r.rec))) };
  })());
  const mood = S.get(`mood:${day}`);
  const info = p.cycle ? T.cycleNow(day) : null;
  return {
    now, day, set, t: clock(date.getHours(), date.getMinutes()), bed: minutesOf(set.bed), weekday: T.weekday(day), dayNo: dayNumber(day),
    name: (p.name || '').trim().split(/\s+/)[0] || '', has: (condition) => p.conditions.includes(condition), kind: kindOf(p),
    log: (memory.log || []).map((l) => ({ ...l, day: careDay(l.at) })), snooze: memory.snooze || {},
    // On the first day the water starts to count when the person starts.
    from: memory.since && careDay(memory.since) === day ? clock(new Date(memory.since).getHours(), new Date(memory.since).getMinutes()) : 0,
    done: { teeth: doneOn(day).teeth, own: doneOn(day).own || [] },
    water: { ml: drinks.reduce((sum, r) => sum + r.data.ml, 0), goal: T.goalWater(), ago: since(lastOf(drinks)) },
    steps: { n: S.get(`steps:${day}`)?.n, goal: stepGoal(), ago: since(S.record(`steps:${day}`)?.updated) },
    slept: S.get(`sleep:${day}`)?.n,
    meal: mealAt,
    salad: ok('salad'),
    tips: tipsNow(),
    get omega() {
      const week = Array.from({ length: 7 }, (_, i) => S.dayOf(new Date(now - START * MIN - i * 864e5))).map((d) => SLOT_NAMES.flatMap((slot) => T.mealOn(slot, d).rows.map((r) => r.id)));
      return { had: week.flat().some((id) => OMEGAS.includes(id)), known: week.filter((ids) => ids.length).length, id: ['walnuts', 'flax'].find(ok) };
    },
    get protein() { const { total } = T.dayFood(day); const plan = T.plan(); return { got: Math.round(total.protein), goal: plan.macros.protein, full: total.kcal >= plan.target * 0.6 }; },
    get workout() {
      const all = S.list('workout');
      const mine = all.filter((r) => r.day === day);
      return { open: T.planOn(day).list.length > 0 && !mine.some((r) => r.data.plan) && !T.isSkipped('workout', day), planned: T.planOn(day).list.length > 0, ago: since(lastOf(mine)), full: mine.some((r) => r.data.plan), idle: Math.min(daysAgo(all.at(-1)?.day), daysAgo(T.weights()[0]?.day)) };
    },
    get fast() { return day === S.today() && fastDay(day); },
    mood: mood && { ...mood, ago: since(mood.at) },
    moodAgo: daysAgo(S.list('mood').at(-1)?.day),
    counts: S.list('steps').length > 0,
    get lows() { return S.list('mood').filter((r) => r.data.id === 'low' && daysAgo(r.day) < 14).length; },
    hers: p.sex === 'm' ? herFor(day) : null,
    period: info && { day: info.bleeding ? info.cycleDay : 0, soon: !info.bleeding && info.daysToNext > 0 && info.daysToNext <= 2 },
    get finding() { return findings()[0]; },
    weightAgo: daysAgo(T.weights().at(-1)?.day),
  };
}

// ---------- the messages ----------
const nice = (n) => Math.round(n).toLocaleString('en-IN');
const glasses = (ml) => Math.max(1, Math.round(ml / 250));
const saidToday = (s, id) => s.log.filter((l) => l.id === id && l.day === s.day).length;
// Another version every day, and another one again when it comes twice on a day
const one = (s, id, list) => list[(s.dayNo + saidToday(s, id)) % list.length];
const hey = (s) => (s.name ? `${s.name}, ` : '');
const big = (text) => text[0].toUpperCase() + text.slice(1);
const LATER = ['Later', 'later'];
const soft = (s) => ['tired', 'low'].includes(s.mood?.id) || s.period?.day === 1 || s.period?.day === 2;
const between = (s, from, to) => s.t >= from && s.t < to;
// Between two meals of the day a break from work can fit.
const atWork = (s) => (T.profile().job === 'student' && settings().study ? atBooks(s.t) : inOffice(s));
const inOffice = (s) => s.weekday < 6 && (between(s, clock(10), clock(13)) || between(s, clock(14, 30), clock(18)));

// Each with its button
const EYES = ['I looked away', 'eyes'];
const MOVE = ['Move with me', 'break'];
const REST = ['I take a break', 'rested'];
const BREAKS = {
  desk: [['Stand up and stretch with me. Your back will thank you.', MOVE], ['Look at something far away for 20 seconds. Your eyes need a break too.', EYES], ['You sat for long. Come, 5 minutes only.', MOVE]],
  study: [['You studied well. Stand up for 5 minutes, then the next page.', MOVE], ['Look out of the window for 20 seconds. Then we go on.', EYES], ['Even smart heads need a break. Move with me.', MOVE]],
  teach: [['Rest your voice for 5 minutes, and take a sip of water.', REST], ['You talk so much for others. Now a quiet break for you.', REST], ['A little stretch between two classes?', MOVE]],
  care: [['You take care of everyone. Now sit down for 5 minutes, just for you.', REST], ['Long shift? Rest your feet, and breathe out slowly.', REST]],
  home: [['You do so much at home. Sit down for 5 minutes, the work can wait.', REST], ['The house looks fine. Now it is your turn to rest.', REST]],
  stand: [['So long on your feet! Sit down for 5 minutes and lift your legs.', REST], ['Tired feet? Roll your ankles with me.', MOVE]],
  drive: [['Driving today? Stop every 2 hours, get out and stretch.', MOVE], ['Park first, then look at me. A short walk keeps you awake.', REST]],
  labour: [['Hard work needs shade and water. Take 5 minutes now.', REST], ['You are so strong. Strong people rest too, so sit down a little.', REST]],
};

const LOVE = [
  'Take care of yourself today. You are my favourite human.', 'You are doing better than you think. I see it every day.', 'Small steps count. I counted yours.', 'I am small, but I am very proud of you.',
  'Eat well, drink well, laugh a lot. That is my secret.', 'You look after everyone. Please look after yourself too.', 'A little kheera or tomato goes well with every meal, also with breakfast.', 'You do not have to be perfect. Just come back tomorrow.',
  'If today is heavy, be soft with yourself.', 'My leaf stands up straight each time you open the app.', 'Your body works for you all day. Say thank you to it.', 'One good choice is enough for today. You made it here already.',
];

// The most important first. `gap` is minutes and `days` are days until the same one may come again, `times` is how often in one day.
// `now` may come right after another message. `hush` never goes into a system message, because others can see the screen.
const RULES = [
  { id: 'own', group: 'own', now: true, gap: 30, times: 3, when: (s) => {
    const due = s.set.own.find((r) => comesOn(r, s.day) && !s.done.own.includes(r.id) && between(s, ringMin(r), ringMin(r) + (r.about === 'shop' ? 60 : 180)) && !((s.snooze[`own-${r.id}`] || 0) > s.now) && spoke(s, `own-${r.id}`, { gap: 30, times: 3 }));
    return due && { id: `own-${due.id}`, pose: 'plan', text: remindText(ownWords(due), s.name, s.dayNo), do: [...(due.about === 'shop' ? [['Show my list', 'shoplist']] : due.about === 'plan' ? [['Plan my food', 'open', 'food']] : []), ['Done', 'own', due.id], LATER] };
  } },

  { id: 'cheer-water', group: 'water', now: true, short: true, when: (s) => s.water.ml >= s.water.goal && s.water.ago < 3 && { pose: 'cheer', text: one(s, 'cheer-water', ['Yay! All the water for today is done!', `Glug glug, done! ${big(`${hey(s)}you did it!`)}`]) } },
  { id: 'cheer-move', group: 'move', now: true, short: true, when: (s) => s.workout.full && s.workout.ago < 3 && { pose: 'strong', text: one(s, 'cheer-move', ['Wow, workout done! Look at our muscles!', 'You did it! I am sweating too, and I only watched.']) } },
  { id: 'cheer-food', group: 'food', now: true, short: true, when: (s) => !s.has('eating') && ['breakfast', 'lunch', 'dinner'].every((slot) => s.meal(slot).rows && !s.meal(slot).left) && s.meal('dinner').ate < 3 && { pose: 'cheer', text: 'All meals of today, eaten on time. I am so proud!' } },
  { id: 'cheer-steps', group: 'walk', now: true, short: true, when: (s) => s.steps.n >= s.steps.goal && s.steps.ago < 3 && { pose: 'cheer', text: `${nice(s.steps.n)} steps! Your legs are heroes today.` } },

  { id: 'bedmeal', group: 'food', when: (s) => !s.has('eating') && !s.done.teeth && s.meal('bed').left > 0 && between(s, s.bed - 75, s.bed - 20) && { pose: 'sleep', text: one(s, 'bedmeal', ['Your little night snack is waiting. After it we brush together.', 'Something warm now, then teeth, then sleep. Good plan?']), do: [['I had it', 'ate', 'bed'], LATER] } },
  { id: 'teeth', group: 'teeth', now: true, gap: 45, times: 3, when: (s) => {
    const fed = s.meal('bed').rows > 0 && !s.meal('bed').left;
    if (s.done.teeth || !(between(s, s.bed - 60, s.bed + 150) || (fed && between(s, clock(20), s.bed)))) return null;
    if (s.meal('bed').left > 0 && s.t < s.bed - 20) return null; // the night snack comes first
    return { pose: 'brush', text: one(s, 'teeth', [fed ? 'That was yummy! Now we brush, so nothing stays on your teeth.' : 'Brush brush! 2 minutes with me, and your teeth stay strong.', 'Last job of the day: teeth. I have my brush already!', 'Sweet dreams need clean teeth. Shall we brush together?', `${big(`${hey(s)}your`)} smile is my favourite. Let us keep it clean.`]), do: [['Brush with me', 'brush'], ['Done', 'teeth']] };
  } },
  { id: 'night', group: 'sleep', when: (s) => (s.done.teeth || s.set.off.includes('teeth')) && between(s, s.bed - 10, s.bed + 60) && { pose: 'sleep', text: one(s, 'night', ['Bedtime! Put the phone away, I will look after the app.', `Good night${s.name ? `, ${s.name}` : ''}. Sleep tight, I am already yawning.`, 'Lights off, phone away. See you tomorrow!']), do: [['Good night', 'bye']] } },
  { id: 'late', group: 'sleep', when: (s) => s.t >= Math.min(s.bed + 100, DAY - 90) && { pose: 'sleep', text: one(s, 'late', ['Still awake? Come, breathe with me for 1 minute, then sleep.', 'It is so late. Whatever it is, it can wait until tomorrow.']), do: [['Breathe with me', 'calm', 'breathe'], ['Good night', 'bye']] } },

  { id: 'slept', group: 'sleep', when: (s) => s.slept === undefined && between(s, clock(5), clock(12)) && { pose: 'hi', text: one(s, 'slept', [`Good morning${s.name ? `, ${s.name}` : ''}! How long did you sleep?`, 'Good morning, sunshine! How many hours of sleep?']), ask: 'sleep' } },
  { id: 'period', group: 'mood', hush: true, when: (s) => s.period?.day > 0 && s.period.day <= 2 && between(s, clock(8), s.bed) && { pose: 'love', text: ['These days can be hard. Something warm, and slow steps today?', 'Be extra soft with yourself today. I made a cosy corner for you.'][s.period.day - 1], do: [['Comfort me', 'open', 'cycle'], ['I am fine', 'bye']] } },
  { id: 'periodsoon', group: 'mood', hush: true, days: 10, when: (s) => s.period?.soon && between(s, clock(8), s.bed) && { pose: 'love', text: 'Your period may come soon. Keep what you need in your bag.', do: [['Okay', 'bye']] } },
  { id: 'hers', group: 'mood', hush: true, when: (s) => s.hers && between(s, clock(9), s.bed - 60) && { pose: 'love', text: s.hers.now ? `It is day ${s.hers.day} for ${s.hers.name}. Something warm and a kind word would make them smile.` : `${s.hers.name} may need some extra care soon. A little surprise ready?`, do: [['Show me ideas', 'open', 'cycle'], ['Okay', 'bye']] } },
  { id: 'mood', group: 'mood', hush: true, when: (s) => {
    // Nobody answered the last two times: ask less often.
    const asked = [...new Set(s.log.filter((l) => l.id === 'mood' && l.day !== s.day).map((l) => l.day))].sort();
    const ignored = asked.length > 1 && s.moodAgo > s.dayNo - dayNumber(asked.at(-2));
    if (s.mood || !between(s, clock(9), s.bed - 90) || (ignored && s.dayNo - dayNumber(asked.at(-1)) < 3)) return null;
    return { pose: 'love', text: one(s, 'mood', [`${big(`${hey(s)}how`)} are you today?`, 'How is your mood today?', 'Tell me, how do you feel today?']), ask: 'mood' };
  } },
  { id: 'better', group: 'mood', hush: true, when: (s) => s.mood && s.mood.id !== 'good' && !s.mood.later && s.mood.ago >= 180 && s.t < s.bed && { pose: 'love', text: { tired: 'I kept thinking of you. Are you less tired now?', stressed: 'Is it a little calmer now?', low: 'I am still here. Do you feel a little better?', unwell: 'Do you feel a little better now?' }[s.mood.id], do: [['Yes, better', 'better', 'yes'], ['Not yet', 'better', 'no']] } },

  { id: 'afterfood', group: 'walk', times: 2, gap: 180, when: (s) => {
    const slot = between(s, clock(12), clock(16, 30)) ? 'lunch' : between(s, clock(18, 30), s.bed) ? 'dinner' : null;
    const ate = slot && s.meal(slot).ate;
    if (!slot || !(ate >= 10 && ate <= 60) || s.mood?.id === 'unwell' || (slot === 'lunch' && ['labour', 'stand'].includes(s.kind))) return null;
    return { pose: 'walk', text: one(s, 'afterfood', ['Food is in! A slow 10 minute walk now is good for your blood sugar.', 'Come, 10 slow minutes. I walk with my tiny legs.', 'Little walk after food? Your tummy will like it.']), do: [['I walked 10 minutes', 'walked'], LATER] };
  } },
  { id: 'salad', group: 'food', times: 2, gap: 120, when: (s) => {
    const slot = between(s, clock(11, 30), clock(15)) ? 'lunch' : between(s, clock(18, 30), clock(22)) ? 'dinner' : null;
    if (!slot || !s.salad || s.has('eating')) return null;
    const meal = s.meal(slot);
    if (!meal.left || meal.salad) return null;
    return { pose: 'salad', text: one(s, 'salad', [`Something green for ${slot}? A plate of salad fits so well.`, `Your ${slot} is lonely without salad. Shall I add some?`, `Crunch crunch! Add a little salad to ${slot}.`]), do: [['Add salad', 'food', slot, 'salad'], LATER] };
  } },
  { id: 'missed', group: 'food', times: 2, gap: 180, when: (s) => {
    const slot = between(s, clock(10, 45), clock(12)) ? 'breakfast' : between(s, clock(15), clock(17)) ? 'lunch' : between(s, clock(21, 15), clock(23)) ? 'dinner' : null;
    if (!slot || s.has('eating')) return null;
    const meal = s.meal(slot);
    return meal.rows && meal.left === meal.rows ? { pose: 'think', text: one(s, 'missed', [`Did you eat ${slot}? I do not want you to stay hungry.`, `Hmm, ${slot} is still open. Did you forget to eat, or to tell me?`]), do: [['Yes, I ate', 'ate', slot], ['Not yet', 'hungry']] } : null;
  } },
  { id: 'water', group: 'water', gap: 75, times: 5, when: (s) => {
    if (s.has('kidney') || s.has('heart')) return null; // their doctor says how much
    if (s.set.every > 75 && !spoke(s, 'water', { gap: s.set.every, times: 5 })) return null; // as often as the person picked
    const from = Math.max(clock(7), s.from);
    const end = s.bed - 60;
    if (!between(s, from + 20, end) || s.water.ago < 60) return null;
    const behind = Math.min(1, (s.t - from) / Math.max(60, end - 30 - from)) * s.water.goal - s.water.ml;
    if (behind < 350 && !(s.water.ml === 0 && behind > 60)) return null;
    const n = glasses(behind);
    const texts = !s.water.ml ? ['The first glass of water, together with me? Cheers!', 'No water yet today. One glass, and we both wake up.']
      : [n > 3 ? 'We forgot the water! One glass now, slowly. No hurry.' : `Sip sip! We are ${n} ${n === 1 ? 'glass' : 'glasses'} behind. One with me?`, 'My straw is ready. Is your glass ready too?', `${big(`${hey(s)}time`)} for a glass of water. Your body and I will love it.`, 'Even a garlic clove needs water. Drink one with me!'];
    return { pose: 'water', text: one(s, 'water', texts), do: [['I drank 1 glass', 'water'], LATER] };
  } },
  { id: 'move', group: 'move', when: (s) => {
    if (!between(s, clock(17), s.bed - 90) || s.mood?.id === 'unwell' || !s.workout.open) return null;
    return soft(s) ? { pose: 'love', text: 'Your workout is open, but today can be soft. A little yoga, or just rest?', do: [['Gentle yoga', 'calm', 'yoga'], ['I rest today', 'rest']] }
      : { pose: 'strong', text: one(s, 'move', ['Your workout is waiting for us. I have my headband on!', `${big(`${hey(s)}shall`)} we do our workout now? We both feel better after it.`, 'Tiny arms, big plans. Shall we start the workout?']), do: [['Open my workout', 'workout'], LATER] };
  } },
  // Someone with a fast plan still has something to burn today, and no workout that does it.
  { id: 'fast', group: 'move', when: (s) => between(s, clock(16), s.bed - 90) && !soft(s) && s.mood?.id !== 'unwell' && s.fast?.miss >= 40 && { pose: 'walk', text: `Your fast plan needs ${s.fast.mins} more minutes of fast walking today. Shall we go?`, do: [['Write my walk', 'steps'], ['Show my plan', 'workout'], LATER] } },
  { id: 'idle', group: 'move', days: 3, when: (s) => between(s, clock(9), s.bed - 120) && s.workout.idle >= 3 && !s.workout.planned && !soft(s) && s.mood?.id !== 'unwell' && { pose: 'strong', text: 'We did not move for some days. Shall we make a small workout?', do: [['Make my workout', 'makeworkout'], LATER] } },
  { id: 'steps', group: 'walk', when: (s) => {
    if (!between(s, clock(17), s.bed - 60) || s.steps.n === undefined || s.steps.n >= s.steps.goal || s.mood?.id === 'unwell') return null;
    const left = s.steps.goal - s.steps.n;
    const mins = Math.ceil(left / 500) * 5; // about 100 steps in a minute
    return { pose: 'walk', text: soft(s) ? 'A slow walk of 10 minutes is enough for today. Fresh air helps.' : mins <= 40 ? `Only ${nice(left)} steps left! That is about ${mins} minutes of walking.` : `${nice(left)} steps are left. 10 minutes now is a good start.`, do: [['I walked 10 minutes', 'walked'], LATER] };
  } },
  { id: 'asksteps', group: 'walk', when: (s) => {
    const asked = [...new Set(s.log.filter((l) => l.id === 'asksteps').map((l) => l.day))].sort();
    const often = asked.length > 1 && !s.counts ? 7 : 1; // not everyone counts steps
    if (!between(s, clock(18), s.bed - 60) || s.steps.n !== undefined || (asked.length && s.dayNo - dayNumber(asked.at(-1)) < often)) return null;
    return { pose: 'walk', text: 'How many steps did you walk today? Your phone or watch knows it.', do: [['Write my steps', 'steps'], LATER] };
  } },
  { id: 'work', group: 'work', gap: 110, times: 3, when: (s) => {
    if (!atWork(s) || !BREAKS[s.kind] || s.workout.ago <= 100) return null;
    const [text, act] = one(s, 'work', BREAKS[s.kind]);
    return { pose: act === MOVE ? 'walk' : act === EYES ? 'think' : 'love', text, do: [act, LATER] };
  } },
  { id: 'tip', group: 'tips', when: (s) => {
    const said = s.log.filter((l) => l.id.startsWith('tip-'));
    if (said.filter((l) => l.day === s.day).length >= 2 || (said.length && s.now - said.at(-1).at < 240 * MIN)) return null;
    // The one that was not said for the longest time
    const at = (id) => said.findLastIndex((l) => l.id === `tip-${id}`);
    const [id] = s.tips.filter((x) => between(s, clock(TIPS[x].time[0]), Math.min(clock(TIPS[x].time[1]), s.bed - 30))).sort((a, b) => at(a) - at(b));
    return id && { id: `tip-${id}`, pose: TIPS[id].pose, text: TIPS[id].say, do: [['Tell me more', 'tip', id], ['Nice', 'bye']] };
  } },
  { id: 'chai', group: 'sleep', when: (s) => (s.slept < 6 || s.mood?.id === 'tired') && between(s, clock(16), clock(18)) && { pose: 'think', text: 'No more chai or coffee today, so you sleep well tonight. Deal?', do: [['Deal', 'bye']] } },
  { id: 'omega', group: 'food', days: 4, when: (s) => between(s, clock(10), clock(20)) && !s.has('kidney') && !s.has('eating') && s.omega.known >= 4 && !s.omega.had && { pose: 'think', text: s.omega.id === 'walnuts' ? 'I saw no omega 3 this week! Your body cannot make enough of it. A few walnuts bring it.' : s.omega.id === 'flax' ? 'I saw no omega 3 this week! Mix 1 spoon of alsi powder in your dal or atta.' : 'I saw no omega 3 this week! Your body cannot make enough of it, so let us find some.', do: [s.omega.id === 'walnuts' ? ['Add walnuts', 'food', 'snack', 'walnuts'] : ['Show me food', 'omega'], LATER] } },
  { id: 'protein', group: 'food', days: 2, when: (s) => between(s, clock(16, 30), clock(20)) && !s.has('kidney') && !s.has('eating') && s.meal('dinner').left > 0 && s.protein.full && s.protein.got < s.protein.goal * 0.7 && { pose: 'strong', text: `Today has only ${s.protein.got} g protein, and you need ${s.protein.goal} g. A protein dish for dinner?`, do: [['Choose dinner', 'meal', 'dinner'], LATER] } },
  // Once in a few days the one thing that slows the person down most, with what helps.
  { id: 'insight', group: 'tips', hush: true, days: 4, when: (s) => { const f = between(s, clock(17), clock(21)) && !s.has('eating') && s.finding; return f && { pose: 'think', text: `I looked at your last days. ${f.title}. ${f.fix}`, do: [['Tell me more', 'insight'], LATER] }; } },
  { id: 'weight', group: 'move', hush: true, days: 3, when: (s) => between(s, clock(6), clock(11)) && s.weightAgo >= 7 && !s.has('eating') && !s.has('pregnant') && { pose: 'plan', text: 'One week is over. Shall we write down your weight? Any number is okay.', do: [['Add my weight', 'weight'], LATER] } },
  { id: 'love', group: 'mood', when: (s) => between(s, clock(9), s.bed) && (!s.log.length || s.now - s.log.at(-1).at > 90 * MIN) && { pose: 'love', text: LOVE[s.dayNo % LOVE.length] } },
];

export const BETWEEN = 20; // minutes between two messages
function spoke(s, id, { gap = 0, times = 1, days = 0 }) {
  const last = s.log.filter((l) => l.id === id).at(-1);
  return saidToday(s, id) < times && !(last && s.now - last.at < gap * MIN) && !(last && days && s.dayNo - dayNumber(last.day) < days);
}
const asMessage = (rule, m) => ({ id: rule.id, group: rule.group, hush: !!rule.hush, short: !!rule.short, ...m });
// `quiet` leaves out the messages that others should not see.
export function nextNudge(s, { quiet = false } = {}) {
  const wide = !s.log.length || s.now - s.log.at(-1).at >= BETWEEN * MIN;
  for (const rule of RULES) {
    if (s.set.off.includes(rule.group) || (!wide && !rule.now) || (quiet && rule.hush)) continue;
    if (rule.id !== 'own' && ((s.snooze[rule.id] || 0) > s.now || !spoke(s, rule.id, rule))) continue;
    const m = rule.when(s);
    if (m) return asMessage(rule, m);
  }
  return null;
}
// Is a message on the screen still true? The person may have done it on the page.
export const stillTrue = (m, s) => { const rule = RULES.find((r) => r.id === m.id); return !rule || rule.id === 'own' || !!rule.when({ ...s, log: s.log.filter((l) => l.id !== m.id) }); };

// ---------- answers ----------
export function moodReply(id, s) {
  const drink = !s.has('kidney') && !s.has('heart');
  if (id === 'good') return { pose: 'cheer', text: one(s, 'good', ['Yay! Your smile makes my leaf grow.', 'I love that! Let us keep this feeling.', 'So good to hear. Do one thing today that you enjoy.']) };
  if (id === 'tired') return { pose: 'love', text: `Then we go slow today.${drink ? ' Have a glass of water now, and' : ' Rest a little, and'} go to bed 30 minutes earlier tonight.`, do: drink ? [['I drank 1 glass', 'water'], ['Rain sound', 'calm', 'rain']] : [['Rain sound', 'calm', 'rain']] };
  if (id === 'stressed') return { pose: 'love', text: 'Come here. One minute only for you, everything else can wait.', do: [['Breathe with me', 'calm', 'breathe'], ['Rain sound', 'calm', 'rain']] };
  if (id === 'low' && s.lows >= 5) return { pose: 'love', text: 'You felt low on many days now. You do not have to carry it alone. Tele-MANAS listens, free, day and night: 14416.', do: [['Call 14416', 'call', '14416'], ['Breathe with me', 'calm', 'breathe']] };
  if (id === 'low') return { pose: 'love', text: 'I am here with you. A slow walk, or a call to someone you like, can help.', do: [['Breathe with me', 'calm', 'breathe'], ['Rain sound', 'calm', 'rain']] };
  return { pose: 'love', text: `Oh no. Please rest today${drink ? ', with small sips of water' : ''}${s.has('eating') ? '' : ' and something light, like khichdi'}. If it gets worse, see a doctor.`, do: [['Okay', 'bye']] };
}
// After a mood that is not good he offers his ear, once and softly.
export function moodOffer(id, s) {
  const { pose, text, do: list = [] } = moodReply(id, s);
  if (id === 'good') return { pose, text };
  const ask = one(s, 'offer', ['Want to tell me about it?', 'I have big ears, if you feel like talking.', 'Shall we talk a little? Only if you like.', 'My leaf listens, if you want to talk.']);
  return { pose, text: `${text} ${ask}`, do: [['Talk to me', 'talk', id], ...list.filter(([, what]) => !['bye', 'water'].includes(what)).slice(0, 1), ['Not now', 'bye']] };
}
// His first words when the person wants to talk
export const talkStart = (id, s) => one(s, `talk ${id}`, {
  tired: ['You look like my leaf on a hot day. What made you so tired today?', 'Come, sit with me. What took all your energy?', 'Shoes off, feet up. Was it a long day, or a short night?'],
  stressed: ['Okay, put the heavy bag down for a minute. What is on your mind?', 'I am all ears. What is stressing you the most right now?', 'Let us look at it together, you and me. What happened?'],
  low: ['I am right here next to you. What happened?', 'You do not have to smile for me. Tell me, what makes your heart heavy?', 'I saved you the softest seat. Do you want to tell me what happened?'],
  unwell: ['Oh no, my poor friend. What does not feel good?', 'Come under my blanket. Where does it feel bad, and since when?', 'I stay with you. Tell me, how do you feel right now?'],
}[id] || ['I am here with you. What happened?', 'Tell me everything, I have time. How was it?', 'Hard days are easier with two. What happened?']);
export const SLEEPS = [[5, '5 or less'], [6, '6'], [7, '7'], [8, '8 or more']];
export const sleepReply = (n) => (n < 6 ? { pose: 'love', text: 'That was short. I go easy on you today. No chai after 4, and early to bed tonight.' } : n < 7 ? { pose: 'hi', text: 'Not bad! 30 minutes more tonight, and you will feel it.' } : { pose: 'cheer', text: 'Lovely! You slept enough. Now the day can come.' });

// ---------- words of the person ----------
const FEELINGS = [
  ['unwell', /\b(sick|unwell|fever|bukhar|headache|sir ?dard|sar ?dard|pet ?dard|stomach ?ache|bimar|bimaar|nausea|cold and cough|upset (stomach|tummy)|stomach (upset|pain)|tabiyat (kharab|theek nahi|thik nahi)|not (feeling )?(so |too |very )?well)\b/],
  ['stressed', /\b(stress(ed)?|tension|tensed|anxious|worried|overwhelmed|pareshan|ghabrah?at|irritated|angry|gussa)\b/],
  ['low', /\b(sad|lonely|depressed|udaas|udas|dukhi|upset|akela|akeli|heartbroken|hopeless|(feel(ing)?|am|i'?m|mood is) (so |very |a bit |a little )?low(?! ?(on|in|cal|carb|fat|sugar|salt|bp))|mood (is |bahut |so |very )*(kharab|off|bad|low|down)|not (feeling )?(so |very )?(good|happy|great)|accha nahi)\b/],
  ['tired', /\b(tired(?! of)|exhausted|sleepy|drained|no energy|thak(a|i|e|aan|an)?|thak ga(yi|ya|i|ye)|neend aa)\b/],
  ['good', /\b((feel(ing)?|am|i'?m) (so |very |really )?(good|great|happy|amazing|awesome|fantastic)|khush|mast hoon|mast hu|badhiya)\b/],
];
// "I am tired", "aaj mood kharab hai". A question about food or the plan is not a feeling.
export function readMood(text) {
  const low = text.toLowerCase();
  if (!/\b(i|i'?m|im|me|my|main|mai|mein|mujhe|mera|meri|aaj|today|feel(ing)?|mood|bahut|bohot|so|very)\b/.test(low) || /^(what|which|how|why|when|can|should|is|are|does|do|kya|kaise|kitn)/.test(low) || /\?\s*$/.test(low) || /\bnot (tired|sad|stressed|sick)\b/.test(low)) return null;
  return FEELINGS.find(([, words]) => words.test(low))?.[0] || null;
}

const WORD_HOURS = { half: 0.5, a: 1, an: 1, one: 1, ek: 1, two: 2, do: 2, three: 3, teen: 3 };
const two = (n) => String(n).padStart(2, '0');
export const isReminder = (text) => /\bremind(er)?\b|\byaad (dila|kara|karwa)/i.test(text);
// "Remind me to pay the bill at 6 pm", "raat 9 baje dawai yaad dilana". Gives { text, time, day, every }, or null when it is no reminder. What was not said is missing.
export function readReminder(said, now = new Date()) {
  let rest = ` ${said.replace(/[.!?]+$/, '').replace(/\s+/g, ' ')} `;
  if (!isReminder(rest)) return null;
  const take = (pattern) => { const any = new RegExp(pattern, 'i'); const hit = rest.match(any); if (hit) rest = rest.replace(any, ' '); return hit?.map((x) => x?.toLowerCase()); };
  const every = !!take(/\b(every ?day|daily|roz+ana|roz|har din|har roz)\b/) || !!(/\bevery (morning|night|evening|afternoon)\b/i.test(rest) && (rest = rest.replace(/\bevery /i, '')));
  const next = !!take(/\b(tomorrow|kal)\b/);
  take(/\b(today|aaj|tonight(?= at))\b/);
  let at = null;
  const wait = take(/\b(?:in|after) (\d+|half|an?|one|two|three) ?(?:an )?(minutes?|mins?|hours?|hrs?)\b/) || take(/\b(\d+|ek|do|teen) (ghante|ghanta|minute) (?:baad|mein|me)\b/);
  if (wait) at = new Date(now.getTime() + (Number(wait[1]) || WORD_HOURS[wait[1]] || 1) * (/^m/.test(wait[2]) ? 1 : 60) * MIN);
  else {
    const part = take(/\b(?:in the |at |ko )?(morning|subah|savere|afternoon|dopahar|noon|evening|shaam|sham|night|tonight|raat)\b(?: ko| mein| me)?/)?.[1];
    const hit = take(/\b(?:at |by |around )?(\d{1,2})(?:[:.](\d{2}))? ?(am|pm|a\.m\.?|p\.m\.?)(?: baje)?(?= )/) || take(/\b(?:at |by |around )?(\d{1,2})(?:[:.](\d{2}))? ?(baje|o'?clock)\b/) || take(/\b(?:at |by |around )?(\d{1,2})[:.](\d{2})\b/) || take(/\b(?:at|by) (\d{1,2})\b/);
    let [hour, min] = [hit ? Number(hit[1]) : null, Number(hit?.[2]) || 0];
    if (hit) {
      if (hour > 23 || min > 59) return { text: '' };
      const half = /^[ap]/.test(hit[3] || '') ? hit[3][0] : /morning|subah|savere/.test(part || '') ? 'a' : /afternoon|dopahar|noon|evening|shaam|sham/.test(part || '') ? 'p' : /night|raat/.test(part || '') ? (hour === 12 || hour < 5 ? 'a' : 'p') : '';
      if (half && hour <= 12) hour = (hour % 12) + (half === 'p' ? 12 : 0);
      else if (!half && hour >= 1 && hour < 12 && !next && !every && hour * 60 + min <= now.getHours() * 60 + now.getMinutes()) hour += 12; // the next time the clock shows it
    } else if (part) hour = /morning|subah|savere/.test(part) ? 8 : /afternoon|dopahar/.test(part) ? 14 : part === 'noon' ? 12 : /evening|shaam|sham/.test(part) ? 18 : 21;
    if (hour !== null) { at = new Date(now); at.setHours(hour, min, 0, 0); if (next || at <= now) at.setDate(at.getDate() + 1); }
  }
  const text = rest.replace(/\b(please|pls|plz|hey|hi|chintu|can you|could you|will you|mujhe|zara)\b/gi, ' ').replace(/\b(set|add|make|create)? ?(a|an|my|the)? ?reminders? ?(for|to|that|about)?\b/i, ' ').replace(/\bremind me\b ?(to|that|about|of|for)?/i, ' ').replace(/\b(set|laga|lagana|lagao|add|bana) ?(kar ?do|karo|kar|do|dena)?\s*$/i, ' ').replace(/\b(ka |ki |ke liye |ko |karna |karne ka )?yaad (dila|kara|karwa)\w*( do| dena| dijiye| dijiyega)?\b/i, ' ')
    .replace(/[,;]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(to|that|about|ki|for) /i, '').replace(/ (at|ko|by)$/i, '');
  return { text: text && big(text).slice(0, 80), every, ...(at && { time: `${two(at.getHours())}:${two(at.getMinutes())}`, day: careDay(at.getTime()) }) };
}

export const CARING_SOURCES = [
  ['Brush twice a day for 2 minutes, last thing at night. Spit, do not rinse', 'NHS', 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/'],
  ['A short walk after food and blood sugar', 'Buffey et al., Sports Medicine, 2022', 'https://doi.org/10.1007/s40279-022-01649-4'],
  ['About 7,000 steps a day', 'The Lancet Public Health, 2025 (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/40713949/'],
  ['Caffeine 6 hours before bed still disturbs sleep', 'Drake et al., J Clin Sleep Med, 2013', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807'],
  ['Rest your eyes from the screen: 20 seconds, far away', 'American Academy of Ophthalmology', 'https://aao.org/newsroom/news-releases/detail/protect-your-eyes-from-too-much-screen-time'],
  ['Omega 3 in foods and how much you need', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/'],
  ['Tele-MANAS, free help for the mind, 14416', 'Government of India', 'https://pib.gov.in/PressReleasePage.aspx?PRID=1866498'],
];
