import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS, WORK, WHY, JOB_SOURCES, kindOf, jobName, goodFor, breakName, jobFoods, allJobFoods, breakMoves, breakMinutes } from '../web/js/jobs.js';
import { FOOD, LIKES, DIETS, allowed, isNonVeg, likesFor } from '../web/js/foods.js';
import { SLOTS, MENU } from '../web/js/mealplan.js';
import { BREAKS } from '../web/js/breaks.js';
import { MOVES } from '../web/js/poses.js';
import { CONDITIONS } from '../web/js/health.js';

const person = (extra = {}) => ({ sex: 'f', activity: 'light', diet: 'veg', conditions: [], allergies: [], dislikes: [], likes: LIKES.map((l) => l.id), move: { styles: ['none'], skip: [] }, job: 'office', ...extra });
const jobs = Object.keys(JOBS).filter((id) => JOBS[id].kind);

test('every food, exercise, meal and source in the lists is one the app has', () => {
  for (const [kind, work] of Object.entries(WORK)) {
    assert.ok(work.good.startsWith('Good for '), kind);
    for (const [slot, ids] of Object.entries(work.foods)) {
      assert.ok(SLOTS[slot], slot);
      for (const id of ids) {
        assert.ok(FOOD[id], `${kind}: ${id}`);
        assert.ok(MENU[slot].includes(id), `${kind}: ${id} is not on the menu of ${slot}`);
        assert.ok(WHY[id], `no reason for ${id}`);
      }
    }
    for (const id of work.moves) assert.ok(BREAKS[id], id);
    for (const id of work.from) assert.match(JOB_SOURCES[id][2], /^https:/);
  }
  for (const id of jobs) assert.ok(WORK[JOBS[id].kind], id);
});

test('every profession has food for each meal in every diet', () => {
  for (const job of jobs) for (const diet of Object.keys(DIETS)) {
    const p = person({ job, diet });
    p.likes = likesFor(p).map((l) => l.id);
    assert.ok(allJobFoods(p).length >= 4, `${job} ${diet}: ${allJobFoods(p).length}`);
  }
});

test('nobody sees food they do not eat, do not want or should not have', () => {
  for (const job of jobs) {
    assert.ok(allJobFoods(person({ job })).every((f) => !isNonVeg(f)));
    for (const slot of Object.keys(SLOTS)) for (const allergy of ['milk', 'gluten', 'nuts', 'soy']) {
      const p = person({ job, allergies: [allergy] });
      assert.ok(jobFoods(p, slot).every((f) => allowed(f, p)));
    }
  }
  const first = jobFoods(person(), 'snack')[0].id;
  assert.ok(!jobFoods(person({ dislikes: [first] }), 'snack').some((f) => f.id === first));
});

test('detox water and the meal before bed have no work food, and no profession gives nothing', () => {
  assert.deepEqual(jobFoods(person(), 'morning'), []);
  assert.deepEqual(jobFoods(person(), 'bed'), []);
  const none = person({ job: undefined });
  assert.equal(kindOf(none), null);
  assert.deepEqual([jobFoods(none, 'snack'), allJobFoods(none), breakMoves(none), jobName(none)], [[], [], [], '']);
});

test('a profession that was typed finds the work it is most like', () => {
  const kind = (jobName, activity = 'light') => kindOf(person({ job: 'other', jobName, activity }));
  assert.equal(kind('AI engineer'), 'desk');
  assert.equal(kind('Chef'), 'stand');
  assert.equal(kind('Farmer'), 'labour');
  assert.equal(kind('Truck driver'), 'drive');
  assert.equal(kind('Police'), 'care');
  assert.equal(kind('Professor'), 'teach');
  assert.equal(kind('Astronaut', 'sitting'), 'desk');
  assert.equal(kind('', 'very'), 'labour');
  assert.equal(jobName(person({ job: 'other', jobName: 'Chef' })), 'Chef');
});

test('a break has only small quiet moves, never squats, and leaves out what the body should not do', () => {
  for (const job of jobs) {
    const moves = breakMoves(person({ job }));
    assert.ok(moves.length >= 5, job);
    assert.ok(moves.every((m) => m && MOVES[m.anim] && m.many && m.how), job);
    assert.ok(!moves.some((m) => /squat|jump|knees|push|plank|bridge|circle/i.test(m.name + m.anim)), job);
    assert.ok(breakMinutes(moves) >= 3 && breakMinutes(moves) <= 7, `${job}: ${breakMinutes(moves)} minutes`);
    for (const id of Object.keys(CONDITIONS)) { const safe = breakMoves(person({ job, conditions: [id] })); assert.ok(safe.length >= 4 && safe.every((m) => !m.not.includes(id)), `${job} ${id}`); }
  }
  // At a desk everything works on the chair, or is a walk for water.
  assert.ok(breakMoves(person()).every((m) => m.anim.startsWith('seat') || m.id === 'walk'));
  assert.equal(breakName(person()), 'minutes for desk work');
  assert.equal(goodFor('teach'), 'Good for teachers');
});
