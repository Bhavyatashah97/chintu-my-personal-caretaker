// What was done of the workout of a day, part by part: warm-up, cardio, abs and so on. Each part is done, skipped or still open.
import * as S from './store.js';
import * as T from './state.js';
import { blockName } from './build.js';
import { kcalAll, minsAll, minutesOf, partsOf } from './swap.js';

const AROUND = { warmup: 'Warm-up', cooldown: 'Cool-down' };
const wasDone = (day) => T.workouts(day).find((r) => r.data.plan);
const sum = (list, key) => list.reduce((n, p) => n + p[key], 0);

// `parts` in the entry of a workout are the parts that were done. An entry without it is a whole workout.
export function dayParts(day = S.today()) {
  const [rec, skips] = [wasDone(day)?.data, T.skipsOn(day)];
  return partsOf(T.planOn(day).list || []).map((p) => {
    const key = p.key || 'all';
    return { key, kind: p.part, items: p.items, name: AROUND[p.part] || (p.part && blockName(p.part)) || 'Exercises', mins: minsAll(p.items), kcal: kcalAll(p.items),
      state: rec && (!rec.parts || rec.parts.includes(key)) ? 'done' : (skips.workout && !rec) || skips[`part:${key}`] ? 'skipped' : 'open' };
  });
}
export function moveState(day = S.today()) {
  const parts = dayParts(day);
  const of = (state) => parts.filter((p) => p.state === state);
  return { parts, open: of('open'), done: of('done'), mins: sum(parts, 'mins'), kcal: sum(parts, 'kcal'), didMins: sum(of('done'), 'mins'), didKcal: sum(of('done'), 'kcal') };
}
// Nothing of the planned workout is open any more, and something of it was done.
export function dayDone(day) { const rec = wasDone(day); return !!rec && (!rec.data.parts || dayParts(day).every((p) => p.state !== 'open')); }

const slim = ({ id, sets, amount, mins, pace, part }) => ({ id, sets, amount, mins, pace, part });
function write(day, parts) {
  const rec = wasDone(day);
  const done = parts.filter((p) => p.state === 'done');
  const items = done.flatMap((p) => p.items);
  const rest = Object.fromEntries(Object.entries(T.skipsOn(day)).filter(([key]) => key !== 'workout' && !key.startsWith('part:')));
  const off = parts.filter((p) => p.state === 'skipped');
  const skips = off.length === parts.length ? { workout: Date.now() } : Object.fromEntries(off.map((p) => [`part:${p.key}`, Date.now()]));
  S.together(() => {
    if (done.length) S.put('workout', { name: 'Workout', icon: '💪', mins: minutesOf(items), kcal: kcalAll(items), plan: true, ...(done.length < parts.length && { parts: done.map((p) => p.key) }), items: items.map(slim) }, { ...(rec && { id: rec.id }), day });
    else if (rec) S.remove(rec.id);
    S.put('skip', { ...rest, ...skips }, { id: `skip:${day}`, day });
  });
}
export const setPart = (day, key, state) => write(day, dayParts(day).map((p) => (p.key === key ? { ...p, state } : p)));
// All parts that are still open are done, or skipped.
export const setRest = (day, state) => write(day, dayParts(day).map((p) => (p.state === 'open' ? { ...p, state } : p)));
export const openAll = (day) => write(day, dayParts(day).map((p) => ({ ...p, state: 'open' })));
