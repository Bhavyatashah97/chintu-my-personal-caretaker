// The rules of a workout: warm-up and cool-down, poses one by one, rests, workouts by goal, slowly harder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AROUND, CALM, CALM_MOVES, CARDIO_BY_ID, EXERCISE, EXERCISES, GEAR, KINDS, TIMES, canDo, calmChoices, fillPart, fitItem, isAround, kcalFor, mainOf, minutesFor, restFor, restOf, suggestCalm, wholeMinutes, withAround } from '../web/js/exercises.js';
import { MOVES } from '../web/js/poses.js';
import { minutesOf } from '../web/js/moveplan.js';
import { OFTEN, makeWorkouts, timesDone, waysHarder } from '../web/js/workplan.js';

const GOALS = ['lose', 'tone', 'maintain', 'gain', 'muscle', 'fit', 'healthy'];
const HEALTH = ['joints', 'pregnant', 'heart', 'breastfeeding'];
const move = { level: 2, cardio: ['walk', 'homewalk'], skip: [] };
const make = (more) => makeWorkouts({ days: 6, minutes: 60, goal: 'maintain', move, gear: Object.keys(GEAR), random: () => 0.4, ...more });
const sum = (list) => list.reduce((a, b) => a + b, 0);

test('every new move has its own name, a moving person and three short steps', () => {
  assert.equal(new Set(CALM_MOVES.map((e) => e.id)).size, CALM_MOVES.length);
  assert.equal(new Set(CALM_MOVES.map((e) => e.name)).size, CALM_MOVES.length);
  for (const e of CALM_MOVES) {
    assert.ok(MOVES[e.anim], `${e.id} has no person`);
    assert.equal(e.steps.length, 3, e.id);
    assert.equal(e.equip, 'none', e.id);
    assert.ok(e.met > 1 && e.met < 5, e.id);
    assert.ok(!EXERCISES.some((x) => x.id === e.id) && !CARDIO_BY_ID[e.id], e.id);
  }
  assert.ok(calmChoices('poses').length >= 12);
});

test('there are enough moves for every health answer', () => {
  for (const c of HEALTH) {
    for (const group of Object.keys(CALM)) {
      const ids = suggestCalm(group, 30, move, [c], [], () => 0.4);
      assert.ok(ids.every((id) => canDo(EXERCISE[id], [c])), `${c} ${group}`);
    }
    assert.ok(calmChoices('poses', [c]).length >= 4 && calmChoices('stretches', [c]).length >= 4, c);
  }
});

test('30 minutes of poses, stretches, Pilates or balance are 30 minutes', () => {
  for (const group of Object.keys(CALM)) for (const conditions of [[], ['joints'], ['pregnant']]) {
    if (calmChoices(group, conditions).length < 4) continue;
    const items = fillPart(suggestCalm(group, 30, move, conditions, [], () => 0.4), 30, 'calm');
    assert.ok(Math.abs(sum(items.map(minutesFor)) - 30) <= 1.5, `${group} ${conditions}: ${sum(items.map(minutesFor))}`);
  }
});

test('a warm-up and a cool-down of 5 minutes stand before and after the workout', () => {
  for (const goal of GOALS) for (const conditions of [[], ['joints'], ['pregnant'], ['heart']]) for (const main of make({ goal, conditions })) {
    const list = withAround(main, { conditions, move });
    assert.deepEqual(mainOf(list), main, 'the exercises stay as they are');
    assert.equal(list[0].part, 'warmup');
    assert.equal(list.at(-1).part, 'cooldown');
    for (const kind of Object.keys(AROUND)) {
      const items = list.filter((i) => i.part === kind);
      assert.equal(sum(wholeMinutes(items)), 5, `${goal} ${kind} ${conditions}`);
      assert.ok(items.every((i) => canDo(EXERCISE[i.id], conditions)), `${goal} ${kind} ${conditions}`);
    }
    if (!main.some((i) => i.part === 'stretches')) assert.equal(new Set(list.filter((i) => !i.mins).map((i) => i.id)).size, list.filter((i) => !i.mins).length, 'nothing twice');
    assert.equal(minutesOf(list), minutesOf(main) + 10);
  }
});

test('a warm-up can be taken away and added again, and moves a person never wants stay away', () => {
  const [main] = make();
  const list = withAround(main, { move });
  const without = list.filter((i) => i.part !== 'warmup');
  assert.deepEqual(withAround(without, { move }, ['warmup']), list);
  const skip = [list[0].id];
  assert.ok(!withAround(main, { move: { ...move, skip } }).some((i) => skip.includes(i.id)));
});

test('a saved workout from before has no warm-up and keeps its minutes', () => {
  const old = [{ id: 'walk', mins: 30, part: 'cardio', block: 0 }, { id: 'squat', sets: 3, amount: 12, part: 'legs', block: 1 }];
  assert.ok(!old.some(isAround));
  assert.deepEqual(mainOf(old), old);
  assert.equal(restOf(old[1]), 45);
  assert.equal(Math.round(minutesFor(old[1]) * 60), 3 * (12 * 3.5 + 45));
});

test('the rest is part of the minutes, and fits the goal', () => {
  const ids = ['pushup', 'squat', 'plank', 'chairsquat', 'bridge'].filter((id) => EXERCISE[id]);
  const [grow, slim] = ['muscle', 'lose'].map((goal) => fillPart(ids, 30, restFor(goal)));
  for (const list of [grow, slim]) assert.ok(Math.abs(sum(list.map(minutesFor)) - 30) <= 2);
  assert.ok(grow.every((i) => i.rest >= 60 && i.rest <= 90));
  assert.ok(slim.every((i) => i.rest >= 30 && i.rest <= 60));
  const one = fitItem('squat', 6, 'long');
  assert.ok(one.rest >= 60 && Math.abs(minutesFor(one) - 6) <= 1);
  assert.ok(kcalFor(grow[0], 60) > 0);
});

test('workouts by goal take the time that was picked and have no part twice on a day', () => {
  for (const goal of GOALS) for (const minutes of TIMES) for (const conditions of [[], ['joints'], ['pregnant'], ['heart']]) for (const list of make({ goal, minutes, conditions })) {
    const say = `${goal} ${minutes} ${conditions}`;
    assert.ok(Math.abs(minutesOf(list) - minutes) <= minutes / 15, `${say}: ${minutesOf(list)}`);
    const parts = [...new Set(list.map((i) => `${i.block} ${i.part}`))].map((x) => x.split(' ')[1]).filter((p) => p !== 'cardio');
    assert.equal(new Set(parts).size, parts.length, `${say}: ${parts}`);
    assert.ok(list.every((i) => canDo(CARDIO_BY_ID[i.id] || EXERCISE[i.id], conditions)), say);
    if (conditions.length) assert.ok(!parts.includes('hiit'), say);
  }
});

test('every goal gets its own mix', () => {
  const count = (goal, is) => make({ goal }).flatMap((list) => [...new Set(list.map((i) => `${i.block} ${i.part}`))]).filter((x) => is(x.split(' ')[1])).length;
  const cardio = (p) => p === 'cardio';
  const strength = (p) => !cardio(p) && !KINDS[p] && !CALM[p];
  assert.ok(count('muscle', strength) > count('lose', strength));
  assert.ok(count('lose', cardio) > count('muscle', cardio));
  assert.ok(count('tone', strength) > count('tone', cardio));
  assert.ok(count('fit', cardio) > count('fit', strength));
  assert.ok(count('fit', (p) => p === 'hiit') > 0);
  for (const goal of ['lose', 'maintain', 'healthy', 'fit']) assert.ok(count(goal, (p) => CALM[p]) > 0, goal);
  assert.equal(count('gain', strength), count('muscle', strength));
});

test('a little more is offered only after the same workout was done on several days', () => {
  const list = withAround([{ id: 'squat', sets: 3, amount: 12, part: 'legs', block: 0 }], { move });
  const did = (day, items = list) => ({ day, data: { plan: true, items } });
  assert.equal(OFTEN, 3);
  assert.equal(timesDone(list, []), 0);
  assert.equal(timesDone(list, [did('2026-12-21'), did('2026-12-21'), did('2026-12-23')]), 2, 'one day counts once');
  assert.equal(timesDone(list, [did('2026-12-21'), did('2026-12-22', mainOf(list))]), 2, 'also without the warm-up');
  assert.equal(timesDone(list, [did('2026-12-21', [{ ...mainOf(list)[0], amount: 14 }])]), 0, 'a harder one starts at zero');
  assert.equal(timesDone([], [did('2026-12-21', [])]), 0);
});

test('a little more is a small step and never changes the list itself', () => {
  const list = withAround([{ id: 'walk', mins: 30, part: 'cardio', block: 0 }, { id: 'squat', sets: 3, amount: 12, part: 'legs', block: 1 }, { id: 'ytree', sets: 2, amount: 30, part: 'poses', block: 2 }], { move });
  const before = structuredClone(list);
  const ways = Object.fromEntries(waysHarder(list).map((w) => [w.id, w.list]));
  assert.deepEqual(list, before);
  assert.deepEqual(Object.keys(ways), ['more', 'set']);
  const at = (l, id) => l.find((i) => i.id === id);
  assert.equal(at(ways.more, 'squat').amount, 14);
  assert.equal(at(ways.set, 'squat').sets, 4);
  for (const l of Object.values(ways)) {
    assert.deepEqual([at(l, 'walk'), at(l, 'ytree')], [at(list, 'walk'), at(list, 'ytree')]);
    assert.deepEqual(l.filter(isAround), list.filter(isAround));
  }
  assert.deepEqual(waysHarder([{ id: 'walk', mins: 30, part: 'cardio', block: 0 }]).map((w) => w.list[0].mins), [35]);
  assert.deepEqual(waysHarder([{ id: 'squat', sets: 6, amount: 20, part: 'legs', block: 0 }]), [], 'there is an end');
  for (const c of ['heart', 'pregnant']) assert.deepEqual(waysHarder(list, [c]), [], c);
});

test('every part and kind has at least 15 exercises, with every equipment', async () => {
  const { PARTS, GEAR, CARDIO, allFor, aroundChoices, AROUND, EXERCISES } = await import('../web/js/exercises.js');
  const { MOVES } = await import('../web/js/poses.js');
  for (const gear of Object.keys(GEAR)) for (const part of [...Object.keys(PARTS), 'hiit']) {
    const ids = allFor(part, [gear]).map((e) => e.id);
    assert.ok(ids.length >= 15, `${part} ${gear} ${ids.length}`);
    assert.equal(new Set(ids).size, ids.length);
  }
  for (const group of ['poses', 'stretches', 'pilates', 'balance']) assert.ok(calmChoices(group).length >= 15, group);
  for (const kind of Object.keys(AROUND)) assert.ok(aroundChoices(kind).length >= 15, kind);
  assert.ok(CARDIO.filter((c) => !c.calm && c.place !== 'machine').length >= 15);
  for (const e of [...EXERCISES, ...CALM_MOVES]) assert.ok(MOVES[e.anim], e.id);
  // A pose has the same kind of points at both ends, otherwise the person disappears.
  for (const [name, m] of Object.entries(MOVES)) for (const k of ['fa', 'fb', 'ha', 'hb']) assert.equal(m.a[k].length, m.b[k].length, `${name} ${k}`);
});
