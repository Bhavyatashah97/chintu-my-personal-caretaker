// What was done of the workout of a day, part by part: warm-up, cardio, abs and so on. Each part is done, skipped or still open.
import * as S from './store.js';
import * as T from './state.js';
import { walkMins } from './health.js';
import { blockName } from './build.js';
import { kcalAll, minsAll, partsOf } from './swap.js';

const AROUND = { warmup: 'Warm-up', cooldown: 'Cool-down' };
const wasDone = (day) => T.workouts(day).find((r) => r.data.plan);
const sum = (list, key) => list.reduce((n, p) => n + p[key], 0);

// What was really done of a part, when it was not as planned: { items, mins }. `mins` is only there when the person typed the time.
// The calories come from the exercises and sets, the time is what the person needed. The same sets in less time burn about the same.
export const isLeft = (item) => !(item.mins > 0 || item.sets > 0); // nothing of it was done
export function realOf({ items, mins }) {
  const list = items.filter((i) => !isLeft(i));
  const cardio = list.reduce((n, i) => n + (i.mins || 0), 0); // walking 20 minutes takes 20 minutes
  return { items: list, mins: list.length ? Math.max(cardio, mins || minsAll(list)) : 0, kcal: kcalAll(list) };
}
// `parts` in the entry of a workout are the parts that were done. An entry without it is a whole workout. `real` holds the parts that were done in another way.
export function dayParts(day = S.today()) {
  const [rec, skips] = [wasDone(day)?.data, T.skipsOn(day)];
  return partsOf(T.planOn(day).list || []).map((p) => {
    const key = p.key || 'all';
    const state = rec && (!rec.parts || rec.parts.includes(key)) ? 'done' : (skips.workout && !rec) || skips[`part:${key}`] ? 'skipped' : 'open';
    const real = state === 'done' && rec.real?.[key];
    const did = real ? realOf(real) : { items: p.items, mins: minsAll(p.items), kcal: kcalAll(p.items) };
    return { key, kind: p.part, items: p.items, real: real || null, did, state, name: AROUND[p.part] || (p.part && blockName(p.part)) || 'Exercises', mins: minsAll(p.items), kcal: kcalAll(p.items) };
  });
}
export function moveState(day = S.today()) {
  const parts = dayParts(day);
  const of = (state) => parts.filter((p) => p.state === state);
  return { parts, open: of('open'), done: of('done'), mins: sum(parts, 'mins'), kcal: sum(parts, 'kcal'), didMins: sum(of('done').map((p) => p.did), 'mins'), didKcal: sum(of('done').map((p) => p.did), 'kcal') };
}
// The fast plan asks to burn something every day: what is done, what the open workout will give, and what is still missing.
export function fastDay(day = S.today()) {
  const { move: need } = T.plan();
  if (!need) return null;
  const burn = T.exerciseBurn(day);
  const open = T.isSkipped('workout', day) ? 0 : sum(moveState(day).open, 'kcal');
  const miss = Math.max(0, need - burn - open);
  return { need, burn, left: Math.max(0, need - burn), miss, mins: miss ? walkMins(miss, T.weightNow()) : 0 };
}
// Nothing of the planned workout is open any more, and something of it was done.
export function dayDone(day) { const rec = wasDone(day); return !!rec && (!rec.data.parts || dayParts(day).every((p) => p.state !== 'open')); }

const slim = ({ id, sets, amount, mins, pace, part }) => ({ id, sets, amount, mins, pace, part });
function write(day, parts) {
  const rec = wasDone(day);
  const done = parts.filter((p) => p.state === 'done');
  const did = done.map((p) => (p.real ? realOf(p.real) : { items: p.items, mins: minsAll(p.items), kcal: kcalAll(p.items) }));
  const items = did.flatMap((d) => d.items);
  const real = Object.fromEntries(done.filter((p) => p.real).map((p) => [p.key, p.real]));
  const rest = Object.fromEntries(Object.entries(T.skipsOn(day)).filter(([key]) => key !== 'workout' && !key.startsWith('part:')));
  const off = parts.filter((p) => p.state === 'skipped');
  const skips = off.length === parts.length ? { workout: Date.now() } : Object.fromEntries(off.map((p) => [`part:${p.key}`, Date.now()]));
  S.together(() => {
    if (done.length) S.put('workout', { name: 'Workout', icon: '💪', mins: sum(did, 'mins'), kcal: sum(did, 'kcal'), plan: true, ...(Object.keys(real).length && { real }), ...(done.length < parts.length && { parts: done.map((p) => p.key) }), items: items.map(slim) }, { ...(rec && { id: rec.id }), day });
    else if (rec) S.remove(rec.id);
    S.put('skip', { ...rest, ...skips }, { id: `skip:${day}`, day });
  });
}
export const setPart = (day, key, state) => write(day, dayParts(day).map((p) => (p.key === key ? { ...p, state, real: null } : p)));
// A part was done, but not as planned. With nothing done at all it is skipped.
export const setReal = (day, key, { items, mins }, same = false) => write(day, dayParts(day).map((p) => {
  if (p.key !== key) return p;
  const list = items.filter((i) => !isLeft(i)).map(({ id, sets, amount, mins: m, pace, rest, part, block, gear }) => JSON.parse(JSON.stringify({ id, sets, amount, mins: m, pace, rest, part, block, gear })));
  return same ? { ...p, state: 'done', real: null } : list.length ? { ...p, state: 'done', real: { items: list, ...(mins && { mins }) } } : { ...p, state: 'skipped', real: null };
}));
// All parts that are still open are done, or skipped.
export const setRest = (day, state) => write(day, dayParts(day).map((p) => (p.state === 'open' ? { ...p, state } : p)));
export const openAll = (day) => write(day, dayParts(day).map((p) => ({ ...p, state: 'open', real: null })));
