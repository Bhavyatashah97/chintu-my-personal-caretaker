// An answer from a button under a message. The phone sends it with the pass that came inside that message, so no login is needed,
// and a stranger without the pass can do nothing.
import { dayOf, following } from './_bells.mjs';
import { open, sign, shelf } from './_push.mjs';
import { ASK, isAnswer, replyTo } from '../js/replies.mjs';

const KEPT = 7 * 864e5;
export const placeOf = (day, id) => `${day}_${id}`.replace(/\W/g, '_');

export async function run(env, { pass, answer }, { now = Date.now(), get = fetch, random = Math.random } = {}) {
  const spot = open(pass, env, now); // { who, id, day, topic, tries }
  if (!spot || !isAnswer(spot.topic, answer)) return null;
  const db = shelf(env, get);
  for (let turn = 0; turn < 3; turn += 1) {
    const row = await db.one(spot.who);
    if (!row) return null;
    const { bell } = row;
    const heard = bell.heard?.day === spot.day ? bell.heard : { day: spot.day, said: {} };
    const reply = replyTo(spot.topic, answer, { name: bell.name, soft: !!bell.soft, study: !!bell.study, tries: spot.tries || 0, random });
    const key = spot.topic === 'why' || spot.topic === 'push' ? spot.topic : spot.id;
    const change = {
      heard: { day: spot.day, said: { ...heard.said, [key]: answer } },
      answers: { ...Object.fromEntries(Object.entries(bell.answers || {}).filter(([, a]) => now - a.at < KEPT).slice(-40)), [placeOf(spot.day, key)]: { id: spot.id, day: spot.day, topic: spot.topic, answer, at: now } },
      again: [...(bell.again || []).filter((a) => a.ms > now && a.id !== spot.id), ...(reply.again ? [{ id: spot.id, day: spot.day, ms: now + reply.again * 60000, tries: (spot.tries || 0) + 1 }] : [])],
    };
    const next = following({ ...bell, ...change }, now);
    // Something that is due right now stays, the timer takes it in a moment.
    if (!(bell.next && bell.next <= now)) Object.assign(change, { next: next ? next.ms : null, spot: next ? { id: next.id, day: next.day, ...(next.again && { again: true, tries: next.tries }) } : null });
    if (!await db.change(row, change)) continue; // somebody else changed the note at the same moment
    return { text: reply.text, topic: reply.next || 'reply', day: dayOf(bell.zone, now), ...(reply.next && { ask: ASK[reply.next], pass: sign({ ...spot, topic: reply.next }, env, now) }) };
  }
  return null;
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') { response.status(405).json({ error: 'only POST' }); return; }
  try {
    const { pass, answer } = request.body || {};
    const reply = typeof pass === 'string' && pass.length < 1200 && typeof answer === 'string' ? await run(process.env, { pass, answer }) : null;
    if (reply) response.status(200).json(reply); else response.status(403).json({ error: 'not known' });
  } catch (e) { console.error(e.message); response.status(500).json({ error: 'not done' }); }
}
