import test from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv, createECDH, createHmac, createPublicKey, generateKeyPairSync, randomBytes, sign as signature, verify } from 'node:crypto';
import * as B from '../web/api/_bells.mjs';
import { WORDS, GOALS } from '../web/api/_words.mjs';
import { ASK, QUESTIONS, REASONS, isAnswer, replyTo } from '../web/js/replies.mjs';
import { run as tryRun } from '../web/api/try.mjs';
import { goodDoor, open as openPass, pass, seal, sign, whose, brain } from '../web/api/_push.mjs';

const ist = (text) => Date.parse(`${text}:00+05:30`);
const bell = (more = {}) => ({ name: 'Asha Rao', zone: 'Asia/Kolkata', goal: 'lose', drink: true, goalMl: 2500, stepGoal: 7000, times: { wake: '05:45', workout: '06:15', lunch: '13:30', dinner: '20:30', from: '10:00', to: '18:00', bed: '22:30' }, plan: { '2026-12-28': 'leg day' }, today: { day: '2026-12-28' }, allow: { important: true, care: true }, ...more });
// A whole day: every moment comes 3 minutes late. Gives back what is said and when.
function live(b, day, did = {}) {
  const said = [];
  let next = B.following(b, ist(`${day}T03:00`));
  while (next && next.day === day) {
    const now = next.ms + 3 * 60000;
    b.today = { day, ...did };
    const what = B.decide(b, next, now);
    if (what) { said.push({ id: next.id, topic: what.topic, words: what.words, at: new Date(next.ms + 330 * 60000).toISOString().slice(11, 16) }); }
    next = B.following(b, next.ms, next.id);
  }
  return said;
}

test('the workout call comes 15 minutes before the time of the person', () => {
  const said = live(bell(), '2026-12-28');
  assert.deepEqual(said[0], { id: 'workout', topic: 'workout', words: undefined, at: '06:00' });
  assert.ok(!live(bell(), '2026-12-29').some((s) => ['workout', 'exercise'].includes(s.id))); // a rest day
});
test('few, normal or often: never more than that a day, and none in the night', () => {
  for (const [often, most] of Object.entries(B.MOST)) for (let i = 0; i < 28; i += 1) {
    const day = new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10);
    const said = live(bell({ plan: {}, often }), day);
    assert.ok(said.length >= most - 3 && said.length <= most, `${often} ${day}: ${said.length}`);
    assert.ok(said.every((s) => s.at >= '05:40' && s.at <= '22:30'), JSON.stringify(said));
    for (const id of ['exercise', 'lunch', 'dinner']) assert.ok(said.some((s) => s.id === id), id);
    said.forEach((s, n) => n && assert.notEqual(s.at, said[n - 1].at));
  }
});
test('care comes only after a clear yes, and the person chooses what is important', () => {
  const ids = (more) => live(bell({ own: [{ id: 'a', text: 'x', time: '18:30' }, { id: 'm', text: '', time: '09:00', med: true }], ...more }), '2026-12-28').map((s) => s.id);
  assert.deepEqual(ids({ allow: undefined }).sort(), ['exercise', 'medicine:0900', 'own:a', 'workout']);
  assert.deepEqual(ids({ allow: { important: true, care: false }, main: ['own', 'medicine'] }), ['medicine:0900', 'own:a']);
  assert.ok(!ids({ allow: { important: false, care: true } }).some((id) => ['workout', 'exercise', 'own:a'].includes(id)));
  assert.deepEqual(ids({ allow: { important: false, care: false } }), []);
});
test('with a plan he asks about the plan, without one he asks if the meal was good', () => {
  const said = live(bell({ meals: { '2026-12-28': ['lunch'] } }), '2026-12-28');
  assert.equal(said.find((s) => s.id === 'lunch').words, 'planned'); assert.equal(said.find((s) => s.id === 'dinner').words, undefined);
  assert.equal(said.find((s) => s.id === 'exercise').words, 'trained');
  assert.equal(live(bell({ plan: {}, times: {} }), '2026-12-28').find((s) => s.id === 'exercise').words, 'moved');
  assert.match(B.written('lunch', bell(), '2026-12-28', () => 0, 'planned').text, /lunch.*plan/);
});
test('what is done is not asked again', () => {
  for (let i = 0; i < 12; i += 1) {
    const day = `2027-01-${String(i + 1).padStart(2, '0')}`;
    const topics = live(bell({ plan: { [day]: 'yoga' } }), day, { moved: true, lunch: true, ml: 2500, steps: 9000, teeth: true }).map((s) => s.topic);
    for (const id of ['workout', 'exercise', 'walk', 'lunch', 'water', 'night']) assert.ok(!topics.includes(id), id);
  }
});
test('no food talk for a person who should not get it, and no water with a kidney problem', () => {
  for (let i = 1; i < 15; i += 1) { const topics = live(bell({ soft: true, drink: false }), `2027-01-${String(i).padStart(2, '0')}`).map((s) => s.topic); for (const id of ['lunch', 'craving', 'goal', 'water']) assert.ok(!topics.includes(id)); }
});
test('a topic that is switched off never comes', () => {
  const said = live(bell({ off: ['move', 'water', 'food', 'sleep', 'walk'] }), '2026-12-28').map((s) => s.topic);
  assert.ok(said.length && said.every((t) => ['morning', 'before', 'after', 'work', 'goal'].includes(t)), said.join());
});
test('a person who was away gets at most one kind message, but medicine always comes', () => {
  const b = bell({ often: 'often', today: { day: '2026-12-20' }, own: [{ id: 'm', text: '', time: '09:00', med: true }] });
  const on = (day) => B.moments(b, day).map((m) => B.decide(b, m, m.ms)).filter(Boolean).map((x) => x.topic);
  const all = ['22', '23', '24', '25', '26', '27'].map((d) => on(`2026-12-${d}`));
  for (const list of all) { assert.ok(list.includes('medicine')); assert.ok(list.every((x) => ['medicine', 'missed'].includes(x)) && list.length <= 2, list.join()); }
  assert.deepEqual(on('2027-02-20'), ['medicine']);
});
test('late nights, other countries and the change of the clock', () => {
  const late = B.moments(bell({ often: 'often', times: { ...bell().times, wake: '10:00', workout: '', bed: '01:30' } }), '2026-12-28').at(-1);
  assert.equal(late.ms, ist('2026-12-29T01:00'));
  const york = B.moments(bell({ often: 'often', zone: 'America/New_York' }), '2027-03-14').find((m) => m.id === 'night');
  assert.equal(new Date(york.ms).toISOString(), '2027-03-15T02:00:00.000Z');
  assert.ok(B.following(bell({ zone: 'nonsense' }), Date.now()));
});
test('own reminders come at their time', () => {
  const b = bell({ own: [{ id: 'a', text: 'take my vitamin', time: '21:15' }] });
  const spot = B.moments(b, '2026-12-28').find((m) => m.id === 'own:a');
  assert.match(B.decide(b, spot, spot.ms).text, /take my vitamin/);
  assert.equal(B.decide({ ...b, today: { day: '2026-12-28', own: ['a'] } }, spot, spot.ms), null);
});
test('a message that is much too late is left out', () => { const spot = B.moments(bell(), '2026-12-28')[0]; assert.equal(B.decide(bell(), spot, spot.ms + 50 * 60000), null); });

test('no message comes twice before all the others were used', () => {
  for (const topic of [...Object.keys(WORDS), ...Object.keys(QUESTIONS), 'goal']) {
    let b = bell({ today: { day: '2026-12-28', ml: 750 } });
    const seen = [];
    const size = topic === 'goal' ? GOALS.all.length + GOALS.lose.length : (WORDS[topic] || QUESTIONS[topic]).length;
    for (let i = 0; i < size + 1; i += 1) { const line = B.written(topic, b, '2026-12-28'); seen.push(line.text); b = { ...b, said: line.said }; }
    assert.equal(new Set(seen.slice(0, size)).size, size, topic);
    assert.notEqual(seen.at(-1), seen.at(-2));
  }
});
test('every line reads well, with and without a name', () => {
  for (const list of [...Object.values(WORDS), ...Object.values(GOALS), ...Object.values(QUESTIONS)]) for (const line of list) for (const name of ['Asha', '']) {
    const text = B.fill(line, { name, workout: 'leg day', meal: 'lunch', left: '3', glasses: '4' });
    assert.ok(text && text.length <= 100 && !/[{}]|undefined|\s[,.!?]|,[.!?]|^[,.]|\s\s/.test(text), text);
    assert.doesNotMatch(text, /\b(weight|kg|period|calorie)/i);
  }
});
test('the words of the AI are checked', () => {
  const ok = (t, b = bell()) => B.checked(t, b, '2026-12-28');
  assert.equal(ok('"Hey {name}, one glass of water for you and me?"'), 'Hey Asha, one glass of water for you and me?');
  for (const bad of ['', 'Drink!', 'You will lose weight today {name}!', 'Only 1200 calories left for you today', 'Eat 3 eggs for dinner tonight, friend', 'Do not cheat today, my friend!', 'See https://x.y for more water today', 'a'.repeat(140), 'Hello {person}, drink some water']) assert.equal(ok(bad), null, bad);
  assert.equal(ok('Hey {name}, one glass of water for you and me?', bell({ recent: ['Hey Asha, one glass of water for you and me?'] })), null);
  const asked = JSON.stringify(B.question('goal', bell({ soft: true }), '2026-12-28'));
  assert.doesNotMatch(asked, /Asha|lighter/);
});
test('when the free limit of the AI is reached, it is not asked again in this run', async () => {
  let n = 0;
  const think = brain({ AI_PROVIDER: 'groq', AI_KEY: 'x' }, async () => { n += 1; return new Response('', { status: 429 }); });
  assert.equal(await think([]), null); assert.equal(await think([]), null); assert.equal(n, 1);
});

test('a sealed message can be opened only by the device', () => {
  const device = createECDH('prime256v1'); device.generateKeys();
  const auth = randomBytes(16);
  const sealed = seal('Namaste 🧄', { p256dh: device.getPublicKey('base64url'), auth: auth.toString('base64url') });
  const mac = (key, ...d) => { const h = createHmac('sha256', key); d.forEach((x) => h.update(x)); return h.digest(); };
  const [salt, theirs, body] = [sealed.subarray(0, 16), sealed.subarray(21, 86), sealed.subarray(86)];
  const prk = mac(salt, mac(mac(auth, device.computeSecret(theirs)), 'WebPush: info\0', device.getPublicKey(), theirs, Buffer.from([1])));
  const open = createDecipheriv('aes-128-gcm', mac(prk, 'Content-Encoding: aes128gcm\0', Buffer.from([1])).subarray(0, 16), mac(prk, 'Content-Encoding: nonce\0', Buffer.from([1])).subarray(0, 12));
  open.setAuthTag(body.subarray(-16));
  assert.equal(Buffer.concat([open.update(body.subarray(0, -16)), open.final()]).toString(), 'Namaste 🧄\x02');
});
test('the pass is signed with our key, and only browser companies get messages', () => {
  const k = createECDH('prime256v1'); k.generateKeys();
  const pub = k.getPublicKey();
  const [, token] = pass('https://fcm.googleapis.com/fcm/send/x', pub.toString('base64url'), k.getPrivateKey('base64url').padStart(43, 'A'), 'https://a.b').match(/t=(\S+), k=/);
  const [h, p, s] = token.split('.');
  assert.equal(JSON.parse(Buffer.from(p, 'base64url')).aud, 'https://fcm.googleapis.com');
  assert.ok(verify('sha256', Buffer.from(`${h}.${p}`), { key: createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') } }), dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')));
  for (const good of ['https://fcm.googleapis.com/a', 'https://web.push.apple.com/a', 'https://updates.push.services.mozilla.com/a', 'https://wns2-pn1p.notify.windows.com/a']) assert.ok(goodDoor(good));
  for (const bad of ['http://fcm.googleapis.com/a', 'https://evil.com/fcm.googleapis.com', 'https://xfcm.googleapis.com/', 'https://169.254.169.254/', 'https://evilpush.apple.com/', 'x']) assert.ok(!goodDoor(bad), bad);
});

test('he answers every answer, is strict only without a good reason, and never with a person who needs care', () => {
  for (const [topic, answers] of Object.entries(ASK)) for (const answer of Object.keys(answers)) for (const name of ['Asha', '']) for (const tries of [0, 1]) {
    const reply = replyTo(topic, answer, { name, tries, random: () => 0.99 });
    assert.ok(reply.text && !/[{}]|undefined|\s[,.!?]|\s\s/.test(reply.text), reply.text);
    assert.ok(!reply.next || ASK[reply.next]);
  }
  for (const [key, [, , good]] of Object.entries(REASONS)) { assert.equal(replyTo('why', key).next, good ? '' : 'push'); assert.equal(replyTo('why', key, { soft: true }).next, ''); }
  assert.equal(replyTo('medicine', 'no').again, 15); assert.equal(replyTo('medicine', 'no', { tries: 1 }).again, 0);
  for (const bad of [['constructor', 'yes'], ['lunch', 'toString'], ['water', 'other'], ['lunch', 5]]) assert.ok(!isAnswer(...bad));
});
test('only the pass from the message lets an answer in, for 12 hours', () => {
  const env = { TIMER_KEY: 'k' };
  const mine = sign({ who: 'a', id: 'lunch' }, env, 1000);
  assert.deepEqual(openPass(mine, env, 2000), { who: 'a', id: 'lunch' });
  assert.equal(openPass(mine, { TIMER_KEY: 'other' }, 2000), null); assert.equal(openPass(mine, env, 13 * 36e5), null);
  const [, mark] = mine.split('.');
  for (const bad of ['', 'x', `${Buffer.from('{"who":"b","until":9e15}').toString('base64url')}.${mark}`]) assert.equal(openPass(bad, env, 2000), null);
});
test('a reminder set two minutes ahead comes, and opening the app does not lose or repeat a message', () => {
  const at = Date.parse('2026-12-28T20:33:10+05:30');
  const old = { next: Date.parse('2026-12-28T21:15:00+05:30'), spot: { id: 'dinner', day: '2026-12-28' } };
  const b = bell({ own: [{ id: 't', text: 'Test', time: '20:35' }] });
  const spot = B.place({ ...old, ...b }, at);
  assert.deepEqual([spot.next, spot.spot.id], [at + 110000, 'own:t']);
  assert.deepEqual(B.place({ ...b, ...spot }, at + 180000), {}); // due, the timer was not here yet
  assert.ok(B.place({ ...b, next: old.next }, at + 180000).next > at + 180000); // sent already
});

test('a test message goes only to the person who is logged in', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const now = Date.parse('2026-12-28T10:00:00Z');
  const token = (more = {}, key = privateKey, alg = 'RS256') => {
    const text = [{ alg, kid: 'k1' }, { aud: 'p', iss: 'https://securetoken.google.com/p', sub: 'asha', exp: now / 1000 + 60, ...more }].map((x) => Buffer.from(JSON.stringify(x)).toString('base64url')).join('.');
    return `${text}.${signature('sha256', Buffer.from(text), key).toString('base64url')}`;
  };
  const env = { PROJECT: 'p', STORE: 'http://db', STORE_TOKEN: 't' };
  let asked = '';
  const get = async (url) => {
    if (url.includes('securetoken@')) return Response.json({ k1: publicKey.export({ type: 'spki', format: 'pem' }) });
    asked = url;
    return Response.json({ name: 'x', updateTime: '', fields: { next: { integerValue: String(now - 20 * 60000) }, devices: { mapValue: { fields: { d: { mapValue: { fields: { endpoint: { stringValue: 'https://evil.com/x' } } } } } } } } });
  };
  assert.equal(await whose(token(), env, get, now), 'asha');
  assert.deepEqual(await tryRun(env, token(), { now, get }), { results: ['failed address evil.com'], timer: false });
  assert.match(asked, /bells\/asha$/);
  const other = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
  for (const bad of ['', 'a.b.c', token({ aud: 'q' }), token({ exp: now / 1000 - 1 }), token({ iss: 'https://securetoken.google.com/q' }), token({}, other), token({}, privateKey, 'none')]) assert.equal(await tryRun(env, bad, { now, get }), null);
});

test('water and washroom breaks come in the rhythm the person picked', () => {
  const times = { ...bell().times, wake: '07:00', bed: '22:30' };
  for (const every of [60, 90, 120, 180]) for (const often of ['few', 'normal', 'often']) {
    const list = B.moments(bell({ every, often, times }), '2026-12-28').filter((m) => m.id.startsWith('water'));
    assert.equal(list.length, Math.floor(870 / every));
    list.forEach((m, i) => { const late = (m.ms - ist('2026-12-28T07:00')) / 60000 - every * (i + 1); assert.ok([0, 7].includes(late), `${every} ${late}`); });
    assert.ok(B.moments(bell({ every, often, times }), '2026-12-28').length <= B.MOST[often] + list.length);
  }
  assert.ok(!B.moments(bell({ every: 90, off: ['water'] }), '2026-12-28').some((m) => m.id.startsWith('water')));
});
test('an answer under an own reminder or the workout counts', () => {
  const day = '2026-12-28';
  const own = bell({ own: [{ id: 'a', text: 'take my vitamin', time: '21:15' }] });
  const spot = B.moments(own, day).find((m) => m.id === 'own:a');
  assert.equal(B.decide({ ...own, heard: { day, said: { 'own:a': 'yes' } } }, spot, spot.ms), null);
  assert.ok(B.decide({ ...own, heard: { day, said: { 'own:a': 'no' } } }, { ...spot, again: true }, spot.ms));
  const b = bell();
  const [before, after] = ['workout', 'exercise'].map((id) => B.moments(b, day).find((m) => m.id === id));
  assert.equal(B.decide(b, before, before.ms).topic, 'workout');
  assert.equal(B.decide({ ...b, heard: { day, said: { workout: 'no' } } }, after, after.ms), null);
  assert.equal(B.decide({ ...b, heard: { day, said: { workout: 'yes' } } }, after, after.ms).topic, 'exercise');
  assert.equal(replyTo('workout', 'no').next, 'why');
});

test('own reminders read well with and without a name', () => {
  for (let n = 0; n < B.REMIND.length; n += 1) for (const name of ['Asha Rao', '']) {
    const text = B.remindText('call $& the bank', name, n);
    assert.ok(text.endsWith('call $& the bank') && !/[{}]|Rao|^[,\s]|\s,/.test(text) && /^[A-Z]/.test(text), text);
  }
});
