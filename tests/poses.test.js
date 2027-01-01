import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, moment } from '../web/js/poses.js';
import { BONE, skeleton, add, sub, dot, len, mix, unit } from '../web/js/rig.js';

// Every exercise, for the girl and the boy, at many moments
function every(check) {
  for (const [name, move] of Object.entries(MOVES)) for (const sex of ['f', 'm']) {
    const poses = move.flow ? move.flow.length : 1;
    for (let i = 0; i <= poses * 8; i++) check(skeleton(move, move.flow ? (i / 8) % poses : i / 8, sex), `${name} ${sex} at ${i / 8}`, move);
  }
}
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI;
const outside = (q, move) => !move.box || Math.abs(q[0] - move.box.x) > move.box.w / 2; // not over the chair or the step

test('bones keep their length, and knees, elbows and wrists bend only as far as real ones', () => {
  every((p, at) => {
    for (const s of p.sides) {
      for (const [a, b, long] of [[s.hip, s.knee, BONE.thigh], [s.knee, s.ankle, BONE.shin], [s.shoulder, s.elbow, BONE.upper], [s.elbow, s.hand, BONE.lower]]) assert.ok(Math.abs(len(sub(a, b)) - long) < 0.05, `${at} bone`);
      assert.ok(angle(sub(s.knee, s.hip), sub(s.ankle, s.knee)) < 168, `${at} knee`);
      assert.ok(angle(sub(s.elbow, s.shoulder), sub(s.hand, s.elbow)) < 168, `${at} elbow`);
      assert.ok(angle(s.d, sub(s.hand, s.elbow)) < 112, `${at} wrist`);
    }
  });
});

test('nothing goes through the floor', () => {
  every((p, at, move) => {
    for (const s of p.sides) {
      const heel = add(s.ankle, s.top, -BONE.ankle); const ball = add(heel, s.toe, BONE.ball);
      for (const [what, q] of [['heel', heel], ['ball', ball], ['toes', add(ball, s.tip, 2.5)], ['knee', s.knee], ['elbow', s.elbow], ['hand', add(s.hand, s.d, 2)]]) if (outside(q, move)) assert.ok(q[2] > -1.8, `${at} ${what} ${q[2].toFixed(1)}`);
    }
    assert.ok(p.head[2] > 4.4 && p.hip[2] > 3.8, `${at} head or hips`);
  });
});

test('hands and feet reach the place where they stand', () => {
  every((p, at) => {
    for (const s of p.sides) {
      assert.ok(Math.abs(s.legMiss) < 1.6, `${at} foot ${s.legMiss.toFixed(1)}`);
      assert.ok(s.armMiss < 3, `${at} hand ${s.armMiss.toFixed(1)}`);
    }
  });
});

test('no arm goes through the chest or the head', () => {
  every((p, at) => {
    const chest = add(p.neck, p.chest.U, -8.5);
    for (const s of p.sides) for (let i = 0; i <= 8; i++) {
      const q = mix(mix(s.elbow, s.hand, 0.15), add(s.hand, s.d, 3.5), i / 8);
      const v = sub(q, chest);
      assert.ok(Math.hypot(dot(v, p.chest.L) / 6.9, dot(v, p.chest.F) / 4.9, dot(v, p.chest.U) / 7) > 0.8, `${at} chest`);
      assert.ok(len(sub(q, p.head)) > 3.6, `${at} head`);
    }
  });
});

test('a movement has no sudden jumps', () => {
  for (const [name, move] of Object.entries(MOVES)) {
    const round = (move.pace || (move.fast ? 700 : 1450)) * (move.flow?.length || 2);
    let last = null;
    for (let now = 0; now <= round; now += 16) {
      const p = skeleton(move, moment(move, now).t);
      const points = [p.head, p.hip, ...p.sides.flatMap((s) => [s.knee, s.ankle, s.elbow, s.hand])];
      if (last) points.forEach((q, i) => assert.ok(len(sub(q, last[i])) < 6, `${name} at ${now}`));
      last = points;
    }
  }
});
