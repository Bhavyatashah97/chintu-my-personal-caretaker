// When Chintu writes to a person, and about what. The app shows the next messages with it, and web/api/_bells.mjs sends them with it.
// A "bell" is the small note the app keeps for this: times, topics, goal, and what is done today. See bells.js.
import { PLANNED } from './replies.mjs';

const MIN = 60000;
const DAY = 864e5;
export const LATE = 40; // minutes. What comes later than this is left out.
export const DEFAULTS = { wake: '07:00', workout: '', breakfast: '09:00', lunch: '13:30', dinner: '20:30', from: '10:00', to: '18:00', bed: '22:30' };
const minutes = (time) => { const [hour, min] = String(time).split(':').map(Number); return hour * 60 + min; };

// ---------- the clock of the person ----------
const formats = new Map();
function parts(zone, ms) {
  if (!formats.has(zone)) {
    let format;
    try { format = new Intl.DateTimeFormat('en-CA', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch { format = null; }
    if (!format) return parts('Asia/Kolkata', ms);
    formats.set(zone, format);
  }
  return Object.fromEntries(formats.get(zone).formatToParts(ms).map((p) => [p.type, p.value]));
}
const offset = (zone, ms) => { const p = parts(zone, ms); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
// The moment when this day has this many minutes, on the clock of the person
function moment(zone, day, mins) {
  const plain = Date.parse(`${day}T00:00:00Z`) + mins * MIN;
  const first = plain - offset(zone, plain);
  return plain - offset(zone, first);
}
export const dayOf = (zone, ms) => { const p = parts(zone, ms); return `${p.year}-${p.month}-${p.day}`; };
const shift = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const number = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY);
const weekday = (day) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

// ---------- the moments of a day ----------
// Each message belongs to a thing the person can switch off, and each thing is "important" or "care".
const THING = { workout: 'move', exercise: 'move', breakfast: 'food', lunch: 'food', dinner: 'food', craving: 'food', goal: 'tips', water: 'water', medicine: 'medicine', own: 'own', before: 'mood', after: 'mood', morning: 'mood', work: 'work', walk: 'walk', night: 'sleep' };
export const MAIN = ['own', 'move', 'medicine']; // important, until the person chooses
const EVERY = 90; // until the person picks a time between the breaks (`bell.every`, in minutes): the shortest time between two water and washroom breaks, in minutes
// So that nobody gets tired of him: how many messages a day. Own reminders and medicine always come.
export const MOST = { few: 5, normal: 9, often: 15 };
// What comes first when there is no room for all
const FIRST = ['workout', 'exercise', 'lunch', 'dinner', 'after', 'before', 'water', 'breakfast', 'water', 'night', 'water', 'morning', 'water', 'craving', 'goal', 'walk', 'work'];
const POOL = ['work', 'craving', 'goal', 'walk'];
// Two of them each day, so the small extra messages stay few
const PAIRS = [['work', 'goal'], ['craving', 'walk'], ['work', 'craving'], ['goal', 'walk'], ['work', 'walk'], ['craving', 'goal']];
const order = (a, b) => a.ms - b.ms || (a.id < b.id ? -1 : 1);
const pair = (day) => PAIRS[number(day) % PAIRS.length];
const kind = (id) => id.split(':')[0];
const isMain = (bell, id) => (bell.main || MAIN).includes(THING[kind(id)] || id);
// Did the person allow messages of this kind?
export function allowed(bell, id) {
  const thing = THING[kind(id)] || id;
  if ((bell.off || []).includes(thing)) return false;
  return !!{ important: true, care: false, ...bell.allow }[isMain(bell, id) ? 'important' : 'care'];
}
export function moments(bell, day) {
  const t = { ...DEFAULTS, ...bell.times };
  const wake = minutes(t.wake);
  const after = (time) => { const m = minutes(time); return m < wake ? m + 1440 : m; }; // a bedtime after midnight belongs to this day
  const [lunch, dinner, bed, from] = [t.lunch, t.dinner, t.bed, t.from].map(after);
  let to = after(t.to);
  if (to <= from) to += 1440;
  const list = [];
  const add = (id, at) => list.push({ id, at });
  const plan = bell.plan || {};
  const trains = t.workout && (plan[day] || !Object.keys(plan).length);
  const start = trains ? minutes(t.workout) : null;
  if (trains) { add('workout', start - 15); add('exercise', start + (bell.mins?.[day] || 60) + 10); } else if (plan[day] || !Object.keys(plan).length) add('exercise', bell.study ? Math.max(to + 30, Math.min(to + 100, bed - 60)) : to + 100); // evening classes can end late
  if (!trains || start - 15 - wake > 90) add('morning', wake + 10);
  const early = Math.min(Math.max(after(t.breakfast), wake + 45) + 30, lunch - 60);
  add('breakfast', Math.abs(early - (from - 25)) < 30 ? from - 55 : early); // not right next to the question before work
  add('lunch', lunch + 45);
  add('dinner', dinner + 45);
  if (weekday(day) < 6 && bell.office !== false) { add('before', from - 25); add('after', to + 15); }
  const [sits, ends] = bell.desk ? bell.desk.map(after) : [from, to]; // a student studies at home then
  add('work', sits + (ends - sits) * 0.65);
  add('craving', Math.max(to - 60, lunch + 150));
  add('goal', dinner - 60);
  add('walk', dinner + 75);
  add('night', bed - 30);
  const own = (bell.own || []).filter((o) => comesOn(o, day));
  for (const o of own) if (!o.med) add(`own:${o.id}`, ringAt(o));
  for (const time of new Set(own.filter((o) => o.med).map((o) => o.time))) add(`medicine:${time.replace(':', '')}`, minutes(time)); // the onesof the same time come together
  const kept = list.filter((m) => allowed(bell, m.id) && (['own', 'medicine'].includes(kind(m.id)) || (m.at < bed && (m.at >= wake - 5 || m.id === 'workout'))));
  const sure = kept.filter((m) => ['own', 'medicine'].includes(kind(m.id)));
  const rest = kept.filter((m) => !sure.includes(m) && !(POOL.includes(m.id) && !pair(day).includes(m.id)));
  // First the important ones, then his care, until the day is full. Water gets the places in between.
  const most = MOST[bell.often] || MOST.normal;
  const breaks = Math.floor((bed - 60 - wake) / EVERY);
  const mainFirst = [...FIRST.filter((id) => isMain(bell, id)), ...FIRST.filter((id) => !isMain(bell, id)), ...Array(bell.often === 'often' ? breaks : 0).fill('water')];
  const picked = [];
  let water = 0;
  for (const id of mainFirst) {
    if (picked.length + water >= most) break;
    if (id === 'water') { if (allowed(bell, 'water') && water < breaks) water += 1; } else picked.push(...rest.filter((m) => m.id === id));
  }
  kept.splice(0, kept.length, ...sure, ...picked);
  // The person picked how often: the breaks come exactly in that rhythm, from waking up until an hour before sleep.
  if (bell.every >= 30 && allowed(bell, 'water')) {
    water = 0;
    for (let n = 1, at = wake + bell.every; at <= bed - 60; n += 1, at += bell.every) kept.push({ id: `water:${n}`, at: kept.some((m) => Math.abs(m.at - at) < 5) ? at + 7 : at });
  }
  // Water breaks are spread over the day. One moves a little when something else comes at the same time.
  for (let n = 1; n <= water; n += 1) { let at = wake + EVERY * Math.round((breaks + 1) * n / (water + 1)); for (let i = 0; i < 6 && kept.some((m) => Math.abs(m.at - at) < 25); i += 1) at += 10; kept.push({ id: `water:${n}`, at }); }
  const asked = (bell.again || []).filter((a) => a.day === day && allowed(bell, a.id)).map(({ id, ms, tries }) => ({ id, day, ms, again: true, tries }));
  return [...kept.map((m) => ({ id: m.id, day, ms: moment(bell.zone, day, Math.round(m.at)) })), ...asked].sort(order);
}
// The first moment after `ms`, or after the moment `id` when some come at the same time
export function following(bell, ms, id = '~') {
  const today = dayOf(bell.zone, ms);
  return [-1, 0, 1, 2].flatMap((n) => moments(bell, shift(today, n))).filter((m) => m.ms > ms || (m.ms === ms && m.id > id)).sort(order)[0] || null;
}

// The place in the day after a change in the app. A message that is due and not sent yet stays, the timer takes it in a moment.
export function place(bell, now) {
  if (bell.next && bell.next <= now && now - bell.next <= LATE * MIN) return {};
  const next = following(bell, now);
  return { next: next ? next.ms : null, spot: next ? { id: next.id, day: next.day, ...(next.again && { again: true, tries: next.tries }) } : null };
}

// ---------- what is said ----------
// An own reminder comes every day, only on `day`, or every `each` days from the day `from`. `ahead` is how many minutes before its time it rings.
export const comesOn = (o, day) => (o.each ? day >= o.from && (number(day) - number(o.from)) % o.each === 0 : !o.day || o.day === day);
export const ringAt = (o) => Math.max(0, minutes(o.time) - (o.ahead || 0));
const spoken = (time) => { const [hour, min] = time.split(':').map(Number); return `${hour % 12 || 12}:${String(min).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`; };
export function ownWords(o) {
  if (o.about === 'plan') return `choose your meals for the next ${o.each === 7 ? '7' : '3'} days and buy the things in advance, so you stay on track.`;
  if (o.about === 'shop') return `shopping at ${spoken(o.time)}. Take your list with you.`;
  return o.text;
}
// An own reminder, in other words every day. The app uses the same ones.
export const REMIND = ['{name}, it is time: {what}', 'Time for this now: {what}', 'Do not forget, {name}: {what}', 'I remembered it for you: {what}', 'Ready, {name}? {what}', 'Ding ding, {name}! {what}', 'This one is important to you, {name}: {what}', 'Your little garlic remembers: {what}', 'Now is a good moment, {name}: {what}', 'Quick, before you forget: {what}', 'Look at the time, {name}! {what}', 'I kept this safe for you: {what}', 'Small job, big smile: {what}', 'Next on your list, {name}: {what}', 'Hello {name}, here is your reminder: {what}'];
export function remindText(what, name, n = 0) {
  const line = REMIND[n % REMIND.length];
  const first = String(name || '').trim().split(/\s+/)[0];
  return (first ? line.replace('{name}', () => first) : line.replace(/^\{name\}, |,? \{name\}/, '')).replace(/^./, (c) => c.toUpperCase()).replace('{what}', () => what);
}
const AWAY = [2, 4, 7, 14, 21, 28];
const CLASS = { before: 'classbefore', after: 'classafter' };
const later = (a, b) => (!b || (a && a > b) ? a : b);
// Gives { topic, text? } for a moment, or null when nothing is needed. `heard` is what was answered already.
export function decide(bell, spot, now) {
  if (now - spot.ms > LATE * MIN || !allowed(bell, spot.id)) return null;
  const { day } = spot;
  const did = bell.today?.day === day ? bell.today : {};
  const said = { ...(bell.heard?.day === day && bell.heard.said), ...did.said };
  const id = kind(spot.id);
  if (id === 'own') {
    const own = (bell.own || []).find((o) => `own:${o.id}` === spot.id);
    return own && said[spot.id] !== 'yes' && !(did.own || []).includes(own.id) ? { topic: 'own', text: remindText(ownWords(own), bell.name, number(spot.day) + (spot.tries || 0) + bell.own.indexOf(own)) } : null;
  }
  if (id === 'medicine') {
    const mine = (bell.own || []).filter((o) => o.med && `medicine:${o.time.replace(':', '')}` === spot.id);
    return mine.length && said[spot.id] !== 'yes' && !mine.every((o) => (did.own || []).includes(o.id)) ? { topic: id } : null;
  }
  const seen = later(bell.today?.day, bell.heard?.day);
  const idle = seen ? number(day) - number(seen) : 0;
  if (idle >= 2) return id === 'goal' && AWAY.includes(idle) ? { topic: 'missed' } : null;
  if (!spot.again && said[spot.id]) return null;
  if (spot.again && ['yes', 'good'].includes(said[spot.id])) return null;
  if (['breakfast', 'lunch', 'dinner'].includes(id)) return bell.soft || did[id] ? null : { topic: id, ...(bell.meals?.[day]?.includes(id) && { words: 'planned', ask: PLANNED }), ...(bell.study && id === 'lunch' && !bell.meals?.[day]?.includes(id) && { words: 'classlunch' }) };
  // After "Not today" before the workout he does not ask about it again, only when they agreed on 10 minutes.
  if (id === 'exercise' && (said.workout === 'no' || (said.workout === 'yes' && said.push === 'yes'))) return null;
  if (id === 'exercise' || (id === 'workout' && spot.again)) return did.moved ? null : { topic: 'exercise', words: bell.plan?.[day] ? 'trained' : bell.times?.workout ? 'exercise' : 'moved' };
  if (id === 'workout') return did.moved ? null : { topic: id };
  if (id === 'water') return { topic: !bell.drink || (bell.goalMl && (did.ml || 0) >= bell.goalMl) ? 'washroom' : 'water' };
  if (id === 'night') return did.teeth ? null : { topic: id };
  if (POOL.includes(id)) {
    if (id === 'craving' && bell.soft) return null;
    if (id === 'walk' && (did.moved || (did.steps || 0) >= (bell.stepGoal || 7000))) return null;
    return { topic: id === 'goal' && bell.soft ? 'love' : id, ...(bell.study && id === 'work' && { words: 'books' }) };
  }
  // A student hears about classes, not about work.
  return { topic: id, ...(bell.study && CLASS[id] && { words: CLASS[id] }) };
}
