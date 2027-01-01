// The plan of someone who picked Fast: what to eat, how much to move today, and the walk that is still missing.
import * as S from './store.js';
import * as T from './state.js';
import { h, button, nice, pic, bar } from './ui.js';
import { fastDay } from './dayparts.js';
import { openSteps } from './steps.js';

const line = (art, big, small) => h('div', { class: 'row' }, pic(art), h('div', { class: 'grow' }, h('b', {}, big), h('small', {}, small)));

// After the questions: the two things to do every day
export const fastSteps = (plan) => plan.fast && h('section', { class: 'card fast-plan' }, h('h2', {}, 'Your fast plan, every day'),
  line('🍽️', `Eat ${nice(plan.target)} calories`, 'Not less. You need it to stay strong.'),
  plan.move > 0 && line('🚶‍♀️', `Walk fast for ${plan.moveMins} minutes`, `Or any exercise that burns ${nice(plan.move)} calories`));

// A brisk walk for what is missing. One that is in the plan already and is not done gets longer.
function addWalk(day, mins) {
  const list = T.planOn(day).list || [];
  const at = list.findIndex((i) => i.id === 'brisk');
  if (at >= 0 && !T.workouts(day).some((r) => r.data.plan)) { T.saveOn(day, list.map((i, n) => (n === at ? { ...i, mins: i.mins + mins } : i))); return; }
  const end = list.filter((i) => i.part === 'cooldown');
  const before = list.filter((i) => i.part !== 'cooldown');
  T.saveOn(day, [...before, { id: 'brisk', mins, pace: 'mid', part: 'cardio', block: Math.max(-1, ...before.map((i) => i.block ?? -1)) + 1 }, ...end]);
}

// On the Exercise page: how much of today is burned, and the easiest way to the rest
export function fastCard(day = S.today()) {
  const now = fastDay(day);
  if (!now) return null;
  return h('section', { class: 'card fast-plan' }, h('div', { class: 'row' }, pic(now.left ? '🔥' : '🎉', 'l'), h('div', { class: 'grow' }, h('h2', {}, 'Your fast plan'), h('small', {}, `${nice(now.burn)} of ${nice(now.need)} calories burned today`))),
    bar('fast-day', Math.min(1, now.burn / now.need), 'big'),
    !now.left ? h('b', { role: 'status' }, 'Done for today. Well done!')
      : !now.miss ? h('p', {}, 'Your workout of today is enough. Do it, and press Done.')
        : [h('p', {}, `${now.mins} minutes of fast walking and you are there. You can also do it in two parts.`),
          h('div', { class: 'row pair' }, button(`Add ${now.mins} min walk`, () => addWalk(day, now.mins), { icon: 'plus', kind: 'primary' }), button('I walked', openSteps, { icon: 'check' }))]);
}
