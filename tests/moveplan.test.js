import test from 'node:test';
import assert from 'node:assert/strict';
import { monthDates, weeksAway, minutesOf, partsOf } from '../web/js/moveplan.js';

test('a month shows all its days, also over the new year and in a leap year', () => {
  const dec = monthDates('2026-12-25');
  assert.deepEqual([dec[0], dec.at(-1), dec.length], ['2026-12-01', '2026-12-31', 31]);
  const feb = monthDates('2026-12-31', 2);
  assert.deepEqual([feb[0], feb.at(-1)], ['2027-02-01', '2027-02-28']);
  assert.equal(monthDates('2028-01-31', 1).length, 29);
  assert.equal(monthDates('2027-01-05', -1)[0], '2026-12-01');
});

test('a pressed day opens the right week', () => {
  assert.equal(weeksAway('2026-12-21', '2026-12-25'), 0);
  assert.equal(weeksAway('2026-12-28', '2026-12-25'), 1);
  assert.equal(weeksAway('2026-12-20', '2026-12-25'), -1);
  assert.equal(weeksAway('2027-02-28', '2026-12-25'), 9);
});

test('the minutes of a workout are the sum of its parts', () => {
  const list = [{ id: 'walk', mins: 30, part: 'cardio', block: 0 }, { id: 'brisk', mins: 15, part: 'cardio', block: 1 }];
  assert.equal(partsOf(list).length, 2);
  assert.equal(minutesOf(list), 45);
  assert.equal(minutesOf([]), 0);
});
