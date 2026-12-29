// The daily habits that are followed: what counts, how much is right, and how a day went.
import * as S from './store.js';
import * as T from './state.js';
import { stepGoal } from './caring.js';
import { dayDone, moveState } from './dayparts.js';

const NEAR = 0.1; // a tenth more or less calories is still right
const mins = (day) => T.workouts(day).reduce((n, r) => n + r.data.mins, 0);
// A day without a workout, in a week that has some
const rests = (day) => !T.planOn(day).list?.length && T.weekDays(day).some((d) => T.planOn(d).list?.length > 0);
// A number of a day, or null when nothing was written down
export const HABITS = {
  food: { name: 'Food', art: '🍽️', unit: 'cal', color: 'c-yel', of: (day) => T.eatenTotal(day).kcal || null, goal: () => T.plan().target, ok: (v, goal) => v >= goal * (1 - NEAR) && (!T.limited() || v <= goal * (1 + NEAR)), tip: 'Tick each meal after you eat it, and do not skip one.' },
  protein: { name: 'Protein', art: '🥜', unit: 'g', color: 'c-lav', of: (day) => T.eatenTotal(day).protein || null, goal: () => T.plan().macros.protein, tip: 'Add dal, paneer, curd or sprouts to one more meal.' },
  water: { name: 'Water', art: 'water', unit: 'glasses', color: 'c-sky', of: (day) => Math.floor(T.water(day) / 250) || null, goal: () => Math.ceil(T.goalWater() / 250), tip: 'Drink one glass with each of your meals.' },
  move: { name: 'Exercise', art: '🏃', unit: 'min', color: 'c-pnk', of: (day) => mins(day) || null, goal: (day) => moveState(day).mins || 30, ok: (v, goal, day) => dayDone(day) || v >= Math.min(goal, 30), free: rests, tip: 'Even 15 minutes of walking count. Start with that.' },
  steps: { name: 'Steps', art: '👟', unit: 'steps', color: 'c-mint', of: (day) => S.get(`steps:${day}`)?.n || null, goal: () => stepGoal(), tip: 'Walk for 10 minutes after lunch and dinner.' },
  sleep: { name: 'Sleep', art: '😴', unit: 'hours', color: 'c-lav', of: (day) => S.get(`sleep:${day}`)?.n || null, goal: () => 7, tip: 'Go to bed half an hour earlier tonight.' },
};
export const GOALS = ['food', 'move', 'water', 'steps', 'sleep'];

export function onDay(id, day = S.today()) {
  const habit = HABITS[id];
  const [n, goal] = [habit.of(day), habit.goal(day)];
  const free = n === null && !!habit.free?.(day);
  return { n, goal, free, ok: free || (n !== null && (habit.ok ? habit.ok(n, goal, day) : n >= goal)), part: goal ? Math.min(1, (n || 0) / goal) : 0 };
}
export const goalsOn = (day = S.today()) => GOALS.map((id) => ({ id, ...onDay(id, day) }));

// Some days together: the average of the days with a number, and how many days reached the goal
export function over(id, days) {
  const all = days.map((day) => ({ day, ...onDay(id, day) }));
  const known = all.filter((d) => d.n !== null);
  return { all, known: known.length, average: known.length ? known.reduce((n, d) => n + d.n, 0) / known.length : null, sum: known.reduce((n, d) => n + d.n, 0), ok: all.filter((d) => d.ok).length, best: known.length ? Math.max(...known.map((d) => d.n)) : null };
}
// The habit that needs help first, from the last 7 full days. Only habits the person writes down, and only when enough days are there.
export function weakest() {
  const days = T.lastDays(8).slice(0, 7);
  const water = !T.profile().conditions.some((c) => ['kidney', 'heart'].includes(c)); // there the doctor says how much
  return Object.keys(HABITS).filter((id) => id !== 'water' || water).map((id) => ({ id, ...over(id, days) })).filter((h) => h.known >= 3 && h.ok < 5).sort((a, b) => a.ok - b.ok)[0] || null;
}
