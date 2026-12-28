import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { answerOf, medicineIn, rules } from '../web/api/_chat.mjs';
import { run, tooMany } from '../web/api/ask.mjs';
import { think } from '../web/api/_push.mjs';

test('an answer keeps only entries that make sense', () => {
  assert.deepEqual(answerOf('{"reply":"Yum!","actions":[{"type":"water","ml":250},{"type":"water","ml":99999},{"type":"food","name":"Poha","kcal":250},{"type":"delete"}]}').actions, [{ type: 'water', ml: 250 }, { type: 'food', name: 'Poha', kcal: 250, protein: 0, meal: 'snack' }]);
  assert.equal(answerOf('Just words').reply, 'Just words');
  assert.equal(answerOf('```json\n{"reply":"Hi\\nyou","actions":[]}\n```').reply, 'Hi\nyou');
  assert.equal(answerOf('{"reply":"It was cut').reply, 'It was cut');
});
test('two answers in one become one', () => {
  assert.equal(answerOf('Which juice would you like?Got it! Tell me the type.').reply, 'Got it! Tell me the type.');
  assert.deepEqual(answerOf('{"reply":"a","actions":[]}\n{"reply":"Okay.","actions":[{"type":"skip","what":"lunch"}]}'), { reply: 'Okay.', actions: [{ type: 'skip', what: 'lunch' }] });
});
test('an answer is never shown half', async () => {
  assert.equal(answerOf('{"reply":"Eat dal and curd. Then take a wal').reply, 'Eat dal and curd.');
  assert.equal(answerOf('{"reply":"Thoda paani piyo। Phir so ja').reply, 'Thoda paani piyo।');
  const env = { AI_PROVIDER: 'groq', AI_KEY: 'b' };
  const get = (why) => async (url, { body }) => ({ ok: true, json: async () => ({ choices: [{ finish_reason: JSON.parse(body).model.includes('120b') ? 'length' : why, message: { content: JSON.parse(body).model } }] }) });
  assert.match((await think([], env, get('stop'))).text, /20b/); // the next one finishes it
  assert.match((await think([], env, get('length'))).text, /120b/);
});
test('he never brings up a medicine', () => {
  assert.match(rules, /NEVER name, suggest/);
  assert.ok(medicineIn('Take a paracetamol and rest.', 'I have a headache'));
  assert.ok(!medicineIn('With metformin, eat on time.', 'my doctor gave me metformin, what should I eat'));
  assert.ok(!medicineIn('Drink water and rest a little.', 'headache'));
});
test('the first key that answers is taken, Groq first and Gemini when it cannot', async () => {
  const seen = [];
  const get = (bad) => async (url) => { seen.push(url); return url.includes(bad) ? { ok: false, status: 429 } : { ok: true, json: async () => ({ choices: [{ message: { content: 'hello' } }] }) }; };
  const env = { GEMINI_KEY: 'a', AI_PROVIDER: 'groq', AI_KEY: 'b' };
  assert.equal((await think([], env, get('nothing'))).by, 'groq');
  assert.equal((await think([], env, get('groq.com'))).by, 'gemini');
  assert.deepEqual(await think([], {}, get('nothing')), {});
});
test('only a person who is logged in gets an answer, and not without end', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const now = Date.now();
  const part = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
  const text = `${part({ alg: 'RS256', kid: 'k' })}.${part({ aud: 'demo', iss: 'https://securetoken.google.com/demo', exp: now / 1000 + 600, sub: 'me' })}`;
  const token = `${text}.${sign('sha256', Buffer.from(text), privateKey).toString('base64url')}`;
  let sent;
  const get = async (url, options) => { if (url.includes('x509')) return { json: async () => ({ k: publicKey.export({ type: 'spki', format: 'pem' }) }) }; sent = JSON.parse(options.body); return { ok: true, json: async () => ({ choices: [{ message: { content: '{"reply":"Take aspirin","actions":[]}' } }] }) }; };
  const env = { PROJECT: 'demo', AI_PROVIDER: 'groq', AI_KEY: 'b' };
  assert.equal((await run(env, { token: 'wrong', question: 'hi' }, { now, get })).status, 403);
  const out = await run(env, { token, question: 'my head hurts', facts: 'Diet: veg', history: [{ role: 'system', text: 'x' }, { role: 'user', text: 'hello' }] }, { now, get });
  assert.equal(out.status, 200);
  assert.match(out.body.reply, /doctor/);
  assert.equal(sent.messages.length, 3);
  assert.match(sent.messages[0].content, /Diet: veg/);
  for (let i = 0; i < 12; i += 1) tooMany('other', now);
  assert.ok(tooMany('other', now) && !tooMany('other', now + 61000));
});
