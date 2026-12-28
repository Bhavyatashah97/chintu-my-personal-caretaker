import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../web/js/store.js';
import * as T from '../web/js/state.js';
import * as C from '../web/js/caring.js';
import { TIPS, TIP_SOURCES, tipAsked } from '../web/js/tips.js';
import { answer } from '../web/js/coach.js';
import { ACTS } from '../web/js/careacts.js';
import { LIKES, FOOD } from '../web/js/foods.js';

const at = (time, day = '2031-12-23') => new Date(`${day}T${time}:00`).getTime(); // a Tuesday
const DAY = '2031-12-23';
function begin(extra = {}) {
  S.removeAll();
  S.put('profile', { name: 'Asha', sex: 'f', age: 30, height: 160, startWeight: 65, goalWeight: 58, activity: 'light', goal: 'lose', pace: 0.5, job: 'office', conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), move: { styles: ['none'], level: 1, minutes: 30, days: [], cardio: ['walk'], skip: [] }, ...extra }, { id: 'profile' });
}
const all = (time, memory = {}, options) => { const s = C.dayNow(memory, at(time)); return C.nextNudge(s, options); };
// Goes through a day in steps of 5 minutes. Nobody answers. Gives back every message with its time.
function wholeDay({ off = [], quiet = false, every = 5 } = {}) {
  const log = [];
  const said = [];
  C.saveSettings({ off });
  for (let t = at('05:00'); t < at('23:59'); t += every * 60000) {
    const m = C.nextNudge(C.dayNow({ log, snooze: {}, since: at('05:00', '2031-12-01') }, t), { quiet });
    if (m) { log.push({ id: m.id, at: t }); said.push({ ...m, at: t }); }
  }
  return said;
}

test('two messages have at least 20 minutes between them, only the teeth and own reminders may come closer', () => {
  begin();
  const said = wholeDay();
  assert.ok(said.length > 5 && said.length < 32, `${said.length} messages`);
  for (let i = 1; i < said.length; i += 1) if (!['own', 'teeth'].includes(said[i].group)) assert.ok(said[i].at - said[i - 1].at >= C.BETWEEN * 60000, said[i].id);
});

test('teeth are asked for in the evening until they are clean', () => {
  begin();
  C.saveSettings({ off: C.GROUPS.filter((g) => g !== 'teeth') });
  assert.equal(all('15:00'), null);
  assert.equal(all('21:45').group, 'teeth');
  assert.equal(all('22:00', { log: [{ id: 'teeth', at: at('21:45') }] }), null);
  assert.equal(all('22:31', { log: [{ id: 'teeth', at: at('21:45') }] }).id, 'teeth');
  C.saveDone({ teeth: 1 }, DAY);
  assert.equal(all('22:31'), null);
});

test('later keeps a message away for the hour, a group that is off never speaks', () => {
  begin();
  C.saveSettings({ off: C.GROUPS.filter((g) => g !== 'water') });
  assert.equal(all('15:00').id, 'water');
  assert.equal(all('15:00', { snooze: { water: at('16:00') } }), null);
  assert.equal(all('16:01', { snooze: { water: at('16:00') } }).id, 'water');
  C.saveSettings({ off: [...C.GROUPS] });
  assert.equal(all('15:00'), null);
});

test('no push for water with a kidney or heart problem, and no water tip', () => {
  for (const condition of ['kidney', 'heart']) {
    begin({ conditions: [condition] });
    const said = wholeDay();
    assert.ok(!said.some((m) => m.id === 'water' || m.id === 'tip-waterfirst'));
    assert.ok(!C.tipsNow().includes('gurhal'));
  }
});

test('with an eating disorder nobody talks about eating less, missed food or weight', () => {
  begin({ conditions: ['eating'] });
  T.saveRows('lunch', DAY, [{ id: 'dalmakhani', qty: 1 }]);
  const said = wholeDay();
  assert.ok(!said.some((m) => ['salad', 'missed', 'omega', 'protein', 'weight'].includes(m.id)));
  assert.deepEqual(C.tipsNow(), ['chamomile']);
  assert.ok(!said.some((m) => /calorie|weight|eat less/i.test(m.text)));
});

test('no herbal tea in pregnancy and while breastfeeding, also when asked', () => {
  for (const condition of ['pregnant', 'breastfeeding']) {
    begin({ conditions: [condition] });
    assert.deepEqual(C.tipsNow(), []);
    for (const q of ['is chamomile tea good for me', 'can I drink blue pea tea?', 'which tea is good for weight loss']) assert.match(answer(q).reply, /doctor/);
  }
});

test('tips fit the goal, and each has a benefit, a way and a source', () => {
  begin();
  assert.deepEqual(C.tipsNow().slice(0, 4), ['greentea', 'waterfirst', 'bluepea', 'saladfirst']);
  begin({ goal: 'gain' });
  assert.deepEqual(C.tipsNow().sort(), ['chamomile', 'shake', 'strength']);
  begin({ goal: 'gain', diet: 'vegan' });
  assert.ok(!C.tipsNow().includes('shake'));
  begin({ goal: 'maintain' });
  for (const id of C.tipsNow()) assert.ok(!/lost? (more|weight)|eat less/.test(TIPS[id].say), id);
  for (const [id, tip] of Object.entries(TIPS)) {
    assert.ok(tip.say.length <= 125, `${id} is ${tip.say.length} long`);
    assert.ok(tip.good && tip.how && tip.from.length, id);
    for (const key of tip.from) assert.ok(TIP_SOURCES[key]?.[2].startsWith('https://'), key);
    for (const food of [tip.needs, tip.also].filter(Boolean)) assert.ok(FOOD[food], food);
  }
  for (const key of Object.keys(TIP_SOURCES)) assert.ok(Object.values(TIPS).some((t) => t.from.includes(key)), `${key} is used`);
});

test('at most two tips a day, 4 hours apart, and not the same one the next day', () => {
  begin();
  const tips = wholeDay({ off: C.GROUPS.filter((g) => g !== 'tips') });
  assert.equal(tips.length, 2);
  assert.ok(tips[1].at - tips[0].at >= 4 * 3600000);
  const log = tips.map((m) => ({ id: m.id, at: m.at }));
  const next = C.nextNudge(C.dayNow({ log }, at('12:00', '2031-12-24')));
  assert.ok(next.id.startsWith('tip-') && !log.some((l) => l.id === next.id));
});

test('questions about tea and tips get an honest answer, food that was drunk is still food', () => {
  begin();
  assert.equal(tipAsked('Is green tea good for weight loss?'), 'greentea');
  assert.match(answer('is blue pea tea good for weight loss').reply, /Nobody has shown/);
  for (const q of ['which tea is good for weight loss', 'best tea to lose weight', 'wazan kam karne ke liye kaun si chai']) assert.match(answer(q).reply, /No tea burns fat/, q);
  for (const q of ['give me a tip', 'how can I lose weight', 'how to lose weight fast', 'wazan kaise kam kare']) assert.ok(answer(q).does.length > 1, q);
  assert.equal(answer('tips for better sleep').does[0][2], 'chamomile');
  for (const q of ['I had green tea', 'add green tea', 'how many calories in green tea']) assert.ok(!answer(q)?.does?.some(([, act]) => act === 'tip'), q);
  assert.match(answer('is there a fat burner tea').reply, /doctor/);
});

test('salad comes only for a meal without one, and only when the person may eat it', () => {
  begin();
  const only = { off: C.GROUPS.filter((g) => g !== 'food') };
  C.saveSettings(only);
  T.saveRows('lunch', DAY, [{ id: 'dalmakhani', qty: 1 }]);
  assert.equal(all('12:30').id, 'salad');
  T.saveRows('lunch', DAY, [{ id: 'dalmakhani', qty: 1 }, { id: 'salad', qty: 1 }]);
  assert.notEqual(all('12:30')?.id, 'salad');
  begin({ dislikes: ['salad'] });
  C.saveSettings(only);
  T.saveRows('lunch', DAY, [{ id: 'dalmakhani', qty: 1 }]);
  assert.notEqual(all('12:30')?.id, 'salad');
  assert.ok(!C.tipsNow().includes('saladfirst'));
});

test('moods and the period never go into a system message', () => {
  begin({ cycle: { last: DAY, length: 28, days: 5 } });
  assert.ok(wholeDay().some((m) => m.group === 'mood'));
  assert.ok(!wholeDay({ quiet: true }).some((m) => m.hush || /period|mood/i.test(m.text)));
});

test('an own reminder comes at its time until it is done, also when everything else is off', () => {
  begin();
  C.saveSettings({ off: C.GROUPS.filter((g) => g !== 'own'), own: [{ id: 'a', text: 'Call Maa', time: '18:00' }, { id: 'b', text: 'Bank', time: '18:00', day: '2031-12-21' }] });
  assert.equal(all('17:55'), null);
  const m = all('18:00');
  assert.equal(m.id, 'own-a');
  assert.match(m.text, /Call Maa/);
  assert.equal(all('18:20', { log: [{ id: 'own-a', at: at('18:00') }] }), null);
  assert.equal(all('18:31', { log: [{ id: 'own-a', at: at('18:00') }] }).id, 'own-a');
  C.saveDone({ own: ['a'] }, DAY);
  assert.equal(all('18:31'), null);
});

test('reminders are read from English and Hinglish', () => {
  const now = new Date('2026-12-22T14:20:00');
  const read = (q) => C.readReminder(q, now);
  assert.deepEqual([read('Remind me to call Maa at 6 pm').text, read('Remind me to call Maa at 6 pm').time], ['Call Maa', '18:00']);
  assert.equal(read('raat 9 baje dawai yaad dilana').time, '21:00');
  assert.ok(read('remind me to take my vitamin D every day at 9 pm').every);
  assert.equal(read('remind me to drink water in 30 minutes').time, '14:50');
  assert.equal(read('I ate 2 roti'), null);
  begin();
  assert.equal(answer('remind me to take my vitamin tablet at 9 pm').does[0][1], 'remind');
});

test('feelings are heard, questions about food are not feelings, and an emergency always comes first', () => {
  assert.equal(C.readMood('aaj bahut thak gayi'), 'tired');
  assert.equal(C.readMood('mood kharab hai'), 'low');
  assert.equal(C.readMood('I want low fat food'), null);
  assert.equal(C.readMood('what to eat when I am tired'), null);
  begin();
  assert.equal(answer('I feel sad today').own, true);
  const help = answer('I am sad and I want to die');
  assert.match(help.reply, /14416/);
  assert.equal(help.own, true);
  assert.match(answer('remind me to kill myself').reply, /14416/);
});

test('every button in a message has something to do, and no text says a word it should not', () => {
  begin({ cycle: { last: DAY, length: 28, days: 5 } });
  const used = new Set(wholeDay().flatMap((m) => (m.do || []).map(([, act]) => act)));
  for (const file of ['caring', 'coach']) for (const [, act] of readFileSync(new URL(`../web/js/${file}.js`, import.meta.url), 'utf8').matchAll(/\['[A-Z][^']{2,}', '([a-z]+)'[,\]]/g)) used.add(act);
  for (const no of ['later', 'salad', 'brush', 'think', 'strong', 'love', 'plan']) used.delete(no);
  assert.ok(used.size > 12);
  for (const act of used) assert.equal(typeof ACTS[act], 'function', act);
  for (const m of wholeDay()) assert.ok(!/\bAI\b/.test(m.text) && m.text.length <= 130, `${m.text.length}: ${m.text}`);
  for (const tip of Object.values(TIPS)) assert.ok(!/\bAI\b|fridge|chia\b/.test(Object.values(tip).filter((x) => typeof x === 'string').join(' ')));
});

test('"What should I eat now?" goes on to the next meal once this one is eaten', () => {
  begin();
  const day = S.today();
  const order = ['breakfast', 'lunch', 'snack', 'dinner'];
  const now = T.mealNow();
  T.saveRows(now, day, [{ id: 'apple', qty: 1 }]);
  T.saveRows('bed', day, [{ id: 'almonds', qty: 1 }]);
  assert.match(answer('What should I eat now?').reply, /apple/i);
  T.tickAll(now, day);
  assert.match(answer('What should I eat now?').reply, /almonds/i);
  assert.match(answer(`what should I eat for ${now}`).reply, /eaten everything/);
  T.tickAll('bed', day);
  assert.match(answer('What should I eat now?').reply, /eaten everything/);
  assert.ok(order.includes(now));
});
