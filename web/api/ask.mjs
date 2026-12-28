// A question to Chintu from the chat. Only people who are logged in can ask. Google Gemini answers first, when its key is there,
// otherwise the service of the messages. Nothing is kept here.
import { answerOf, medicineIn, rules } from './_chat.mjs';
import { think, whose } from './_push.mjs';

const WINDOW = 60000;
const MOST = 12; // questions of one person in a minute
const asked = new Map();
export function tooMany(who, now = Date.now()) {
  const mine = (asked.get(who) || []).filter((at) => now - at < WINDOW);
  if (mine.length >= MOST) return true;
  if (asked.size > 2000) asked.clear();
  asked.set(who, [...mine, now]);
  return false;
}

const clean = (text, most) => String(text ?? '').slice(0, most);
export async function run(env, { token, question, facts, history }, { now = Date.now(), get = fetch } = {}) {
  const who = await whose(token, env, get, now);
  if (!who) return { status: 403 };
  if (tooMany(who, now)) return { status: 429 };
  const said = clean(question, 1500).trim();
  if (!said) return { status: 400 };
  const before = (Array.isArray(history) ? history : []).filter((m) => ['user', 'assistant'].includes(m?.role) && m.text).slice(-12).map((m, i, all) => ({ role: m.role, content: clean(m.text, i < all.length - 4 ? 300 : 1400) })); // the talk so far, the newest part in full
  const messages = [{ role: 'system', content: `${rules}\n\nAPP FACTS\n${clean(facts, 7000)}` }, ...before, { role: 'user', content: said }];
  const { text, by } = await think(messages, env, get);
  if (!text) return { status: 502 };
  const out = answerOf(text);
  // He never names a medicine the person did not bring up.
  if (medicineIn(out.reply, [said, ...before.map((m) => m.content)].join(' '))) return { status: 200, body: { reply: 'For medicines please ask your doctor or pharmacist. I can help with food, water, rest and sleep. What do you feel right now?', actions: [], by } };
  return { status: 200, body: { ...out, by } };
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') { response.status(405).json({ error: 'only POST' }); return; }
  try {
    const { status, body } = await run(process.env, request.body || {});
    response.status(status).json(body || { error: 'no answer' });
  } catch (e) { console.error(e.message); response.status(500).json({ error: 'not done' }); }
}
