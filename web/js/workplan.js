// Makes workouts for the days a person picked. Every 30 minutes have one aim: a body part, cardio, HIIT, yoga or Pilates.
// It also says when a workout was done often enough to offer a little more.
import { PART_MINUTES, KINDS, CALM, EXERCISE, choicesFor, suggestFor, fillPart, cardioList, paceOf, canDo, calmChoices, suggestCalm, restFor, mainOf, isAround } from './exercises.js';

// Big muscles first, and parts that work together are not next to each other.
const ORDER = ['legs', 'chest', 'back', 'abs', 'shoulders', 'glutes', 'triceps', 'biceps', 'lowback'];

// What the 30 minute parts of a day are for, for every goal and 1 to 4 parts. The days take one line after the other.
// w: the next body part, core: belly or Pilates, c: cardio, h: HIIT, y: yoga or stretching.
const AIMS = {
  // Cardio burns the most, strength keeps the muscles
  lose: [['c', 'w', 'c', 'w', 'c', 'w', 'y'], ['w c', 'w c', 'w c', 'c y'], ['w w c', 'w c y'], ['w c w c', 'w w c y']],
  // More strength than cardio, and the core
  tone: [['w', 'core', 'w', 'c', 'w', 'core', 'y'], ['w core', 'w c', 'w w'], ['w core c', 'w w c'], ['w w core c', 'w w c y']],
  // A bit of everything
  maintain: [['w', 'c', 'y', 'c'], ['w c', 'c y', 'w y'], ['w c y'], ['w c w y']],
  // Strength, one body part after the other. Only a little cardio for the heart
  muscle: [['w', 'w', 'w', 'w', 'w', 'c'], ['w w', 'w w', 'w c'], ['w w w', 'w w c'], ['w w w c', 'w w w y']],
  // Cardio and stamina
  fit: [['c', 'h', 'c', 'w', 'c', 'y'], ['c h', 'w c', 'c y'], ['c w h', 'c w c', 'c w y'], ['c w h y', 'c w c y']],
};
AIMS.healthy = AIMS.maintain;
AIMS.gain = AIMS.muscle;

// `days` is how many workouts, `last` the parts that were trained just before, so they get a rest.
export function makeWorkouts({ days, minutes, goal, move, gear, conditions = [], last = [], random = Math.random }) {
  const skip = move.skip || [];
  const blocks = minutes / PART_MINUTES;
  const plan = (AIMS[goal] || AIMS.maintain)[blocks - 1];
  const strong = ORDER.filter((part) => choicesFor(part, gear, conditions).filter((e) => !skip.includes(e.id)).length >= 3);
  const core = strong.includes('abs');
  const can = strong.filter((p) => !(core && plan.some((x) => x.includes('core')) && p === 'abs')); // the belly has its own turn then
  const line = [...can.filter((p) => !last.includes(p)), ...can.filter((p) => last.includes(p))];
  let turn = 0;
  const cardio = cardioList('cardio', move, conditions);
  const liked = cardio.filter((c) => move.cardio.includes(c.id));
  const sports = [...(liked.length ? liked : cardio.filter((c) => c.place === 'home')), ...cardio].filter((c, i, all) => all.indexOf(c) === i);
  const calm = Object.keys(CALM).filter((g) => calmChoices(g, conditions).filter((e) => !skip.includes(e.id)).length >= 4);
  const careful = move.level === 1 || conditions.some((c) => ['heart', 'pregnant'].includes(c));
  const fast = !careful && canDo(KINDS.hiit, conditions) && choicesFor('hiit', gear, conditions).length >= 4;
  const [nth, first] = [{ core: 0, y: 0 }, liked.length || Math.min(3, sports.length)];

  return Array.from({ length: days }, (_, n) => {
    const used = [];
    const taken = new Set(); // no part twice on one day
    const quiet = (of) => { const free = of.filter((g) => !taken.has(g)); return free.length ? free[nth.y++ % free.length] : null; };
    const aimFor = (what) => {
      if (what === 'h' && fast) return 'hiit';
      if (what === 'core') { const pilates = nth.core++ % 2 === 1 && calm.includes('pilates'); if (pilates || core) return pilates ? 'pilates' : 'abs'; }
      if (['w', 'core'].includes(what) && line.length) { for (let i = 0; i < line.length; i++) { const p = line[turn++ % line.length]; if (!taken.has(p)) return p; } }
      if (what === 'y') return quiet(calm.filter((g) => ['poses', 'stretches'].includes(g))) || quiet(calm) || 'cardio';
      return sports.length ? 'cardio' : quiet(calm);
    };
    return plan[n % plan.length].split(' ').flatMap((what, block) => {
      const aim = aimFor(what);
      if (!aim) return [];
      taken.add(aim);
      if (aim === 'cardio') {
        const free = sports.filter((c) => !used.includes(c.id));
        const id = (free.find((c, i) => i === (n + block) % first) || free[0] || sports[0])?.id;
        used.push(id);
        return [{ id, mins: PART_MINUTES, pace: paceOf(id, careful ? 'easy' : 'mid'), part: aim, block }];
      }
      const quietPart = !!CALM[aim];
      const ids = quietPart ? suggestCalm(aim, PART_MINUTES, move, conditions, used, random) : suggestFor(aim, gear, PART_MINUTES, { ...move, rests: restFor(goal) }, conditions, used, random);
      used.push(...ids);
      return fillPart(ids, PART_MINUTES, quietPart ? 'calm' : aim === 'hiit' ? 'hiit' : restFor(goal), move.level).map((i) => ({ ...i, part: aim, block, ...(!quietPart && { gear }) }));
    });
  });
}

// ---------- slowly harder ----------
export const OFTEN = 3; // so many times the same workout, then a little more is offered
const MOST = { reps: 20, time: 60, sets: 6, mins: 60 };

// Two workouts are the same when they have the same exercises with the same sets and repeats
export const workoutKey = (list) => mainOf(list).map((i) => (i.mins ? `${i.id} ${i.mins} ${i.pace || ''}` : `${i.id} ${i.sets} ${i.amount}`)).join('|');
// On how many days this workout was done. `logs` are the records of "I did it".
export function timesDone(list, logs) {
  const key = workoutKey(list);
  return !key ? 0 : new Set(logs.filter((r) => r.data.plan && workoutKey(r.data.items || []) === key).map((r) => r.day)).size;
}

// The ways to make a workout a little harder. Each one gives the new list, nothing is changed here.
export function waysHarder(list, conditions = []) {
  if (conditions.some((c) => ['heart', 'pregnant'].includes(c))) return [];
  const change = (can, make) => { const next = list.map((i) => (!isAround(i) && can(i) ? make(i) : i)); return next.some((x, n) => x !== list[n]) ? next : null; };
  const isTime = (i) => EXERCISE[i.id]?.mode === 'time';
  const main = mainOf(list);
  const strong = (i) => !i.mins && !EXERCISE[i.id].group;
  const sets = main.filter(main.some(strong) ? strong : (i) => !i.mins); // yoga stays as it is when there is strength training
  const more = change((i) => sets.includes(i) && i.amount < (isTime(i) ? MOST.time : MOST.reps), (i) => ({ ...i, amount: i.amount + (isTime(i) ? 5 : 2) }));
  const set = change((i) => sets.includes(i) && strong(i) && i.sets < MOST.sets, (i) => ({ ...i, sets: i.sets + 1 }));
  const longer = !sets.length && change((i) => i.mins < MOST.mins, (i) => ({ ...i, mins: i.mins + 5 }));
  return [
    more && { id: 'more', text: sets.every(isTime) ? '5 more seconds' : '2 more repeats', icon: 'plus', list: more },
    set && { id: 'set', text: '1 more set', icon: 'plus', list: set },
    longer && { id: 'longer', text: '5 more minutes', icon: 'plus', list: longer },
  ].filter(Boolean);
}
