import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../web/js/store.js';
import * as C from '../web/js/caring.js';
import * as M from '../web/js/moments.mjs';
import { STUDY, atBooks, classes, saveStudy, study, studyDay } from '../web/js/study.js';
import { bell } from '../web/js/bells.js';
import { checked, doAll, lineOf } from '../web/js/doings.js';
import { facts } from '../web/js/coach.js';
import { QUESTIONS, replyTo } from '../web/js/replies.mjs';
import { WORDS } from '../web/api/_words.mjs';
import { LIKES } from '../web/js/foods.js';

const begin = (job = 'student') => {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', cycle: false, age: 20, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, job, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: [], cardio: ['walk'], skip: [] } }, { id: 'profile' });
};
const MONDAY = '2026-12-28';
const at = (list, id) => { const m = list.find((x) => x.id === id); return m && new Date(m.ms + 330 * 60000).toISOString().slice(11, 16); };
const note = () => ({ ...bell(MONDAY), zone: 'Asia/Kolkata', allow: { important: true, care: true }, often: 'often' });

test('a student has study times, several at once, in the order of the day', () => {
  begin();
  assert.deepEqual(study().on, []);
  saveStudy({ on: ['coaching', 'college'], hours: { ...study().hours, coaching: ['17:00', '19:00'] } });
  assert.deepEqual(studyDay(), [['college', '09:00', '15:00'], ['coaching', '17:00', '19:00']]);
  assert.deepEqual(classes(), { from: '09:00', to: '19:00' });
  assert.ok(atBooks(18 * 60) && !atBooks(16 * 60));
});
test('the messages follow the classes and never speak of work', () => {
  begin();
  saveStudy({ on: ['college', 'coaching'], hours: study().hours });
  const list = M.moments(note(), MONDAY);
  assert.equal(at(list, 'before'), '08:35');
  assert.equal(at(list, 'after'), '18:45');
  const say = (id) => { const spot = list.find((m) => m.id === id); return M.decide(note(), spot, spot.ms)?.words; };
  assert.deepEqual([say('before'), say('after'), say('lunch')], ['classbefore', 'classafter', 'classlunch']);
  for (const line of [...QUESTIONS.classbefore, ...QUESTIONS.classafter, ...QUESTIONS.classlunch, ...WORDS.books]) assert.doesNotMatch(line, /\b(work|office|meetings?|laptop)\b/i);
  for (const [what, answer] of [['before', 'good'], ['after', 'bad']]) for (const random of [() => 0, () => 0.99]) assert.doesNotMatch(replyTo(what, answer, { study: true, random }).text, /\bwork\b/i);
});
test('only study at home, or nothing: no question before and after class', () => {
  begin();
  for (const on of [[], ['self']]) {
    saveStudy({ on, hours: study().hours });
    const list = M.moments(note(), MONDAY);
    assert.ok(!list.some((m) => ['before', 'after'].includes(m.id)));
  }
  assert.deepEqual(note().desk, ['19:00', '20:30']);
});
test('late coaching still leaves room for the exercise question before sleep', () => {
  begin();
  saveStudy({ on: ['coaching'], hours: { ...study().hours, coaching: ['18:00', '20:30'] } });
  assert.equal(at(M.moments(note(), MONDAY), 'exercise'), '21:30');
});
test('every other profession keeps its work times', () => {
  begin('software');
  C.saveSettings({ study: { on: ['college'], hours: {} } });
  const b = note();
  assert.deepEqual([b.study, b.office, b.desk, b.times.from, b.times.to], [false, true, null, '10:00', '18:00']);
  assert.equal(at(M.moments(b, MONDAY), 'before'), '09:35');
  assert.equal(checked([{ type: 'times', college: '09:00-14:00' }]).list.length, 0);
});
test('Chintu knows the study times and can set them', () => {
  begin();
  const { list } = checked([{ type: 'times', coaching: '17:00 to 19:00', from: '10:00', dinner: '21:00' }]);
  assert.deepEqual(list, [{ type: 'times', dinner: '21:00', coaching: '17:00-19:00' }]);
  assert.match(lineOf(list[0]).join(' '), /Coaching or tuition 5:00 pm to 7:00 pm/);
  doAll(list);
  assert.deepEqual(studyDay(), [['coaching', '17:00', '19:00']]);
  assert.equal(C.settings().times.dinner, '21:00');
  assert.match(facts(true), /Coaching or tuition 17:00 to 19:00/);
  doAll(checked([{ type: 'times', coaching: 'off' }]).list);
  assert.deepEqual(studyDay(), []);
  assert.equal(checked([{ type: 'times', college: '15:00-09:00' }]).list.length, 0);
  assert.equal(Object.keys(STUDY).length, 4);
});
