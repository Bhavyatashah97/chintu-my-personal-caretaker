// The timer opens this address every minute. It sends the messages that are due now, and nothing else.
import { timingSafeEqual } from 'node:crypto';
import { LATE, checked, decide, following, question, written } from './_bells.mjs';
import { brain, send, shelf, sign } from './_push.mjs';
import { ASK, QUESTIONS } from '../js/replies.mjs';

const NEEDED = ['GOOGLE_KEY', 'PUSH_PUBLIC', 'PUSH_KEY', 'TIMER_KEY'];
const MOST = 60; // people in one run
const same = (a, b) => { const [x, y] = [Buffer.from(String(a)), Buffer.from(String(b))]; return x.length === y.length && timingSafeEqual(x, y); };

export async function run(env, { now = Date.now(), get = fetch, random = Math.random } = {}) {
  const db = shelf(env, get);
  const think = brain(env, get);
  const count = { people: 0, sent: 0, ai: 0, waiting: 0 };
  const one = async (row, turn = 0) => {
    const { bell } = row;
    const devices = Object.entries(bell.devices || {});
    const spot = bell.spot && { ...bell.spot, ms: bell.next };
    const next = devices.length ? following(bell, ...(spot && now - spot.ms < LATE * 60000 ? [spot.ms, spot.id] : [now])) : null; // one at a time, so that nothing between two runs is lost
    const change = { next: next ? next.ms : null, spot: next ? { id: next.id, day: next.day, ...(next.again && { again: true, tries: next.tries }) } : null, again: (bell.again || []).filter((a) => a.ms > now) };
    const what = spot && devices.length ? decide(bell, spot, now) : null;
    let text = what?.text;
    if (what && !text) {
      // A question needs its exact words, so they are always written ones.
      text = QUESTIONS[what.topic] ? null : checked(await think(question(what.topic, bell, spot.day)), bell, spot.day);
      if (text) count.ai += 1; else { const line = written(what.topic, bell, spot.day, random, what.words); text = line.text; change.said = line.said; }
      change.recent = [...(bell.recent || []), text].slice(-6);
    }
    // The place in the day is written first, then the message goes. When the app changed the note at the same moment, the newest one is read again.
    if (!await db.change(row, change)) { count.waiting += 1; if (turn < 2) { const fresh = await db.one(row.path.split('/').at(-1)); if (fresh?.bell.next && fresh.bell.next <= now) await one(fresh, turn + 1); } return; }
    if (!what) return;
    count.people += 1;
    const message = { text, topic: what.topic, ...(ASK[what.topic] && { ask: what.ask || ASK[what.topic], pass: sign({ who: row.path.split('/').at(-1), id: spot.id, day: spot.day, topic: what.topic, tries: spot.tries || 0 }, env, now) }) };
    const out = await Promise.all(devices.map(async ([id, device]) => [id, await send(device, message, env, get)]));
    count.sent += out.filter(([, r]) => r === 'sent').length;
    const gone = out.filter(([, r]) => r === 'gone').map(([id]) => id);
    const failed = out.filter(([, r]) => r.startsWith('failed')).map(([, r]) => r);
    if (failed.length) console.error('A message did not go out:', failed.join(', '));
    if (gone.length) await db.dropDevices(row.path, gone);
  };
  const rows = await db.due(now, MOST);
  const work = rows.values();
  const results = [];
  await Promise.all(Array.from({ length: 10 }, async () => { for (const row of work) results.push(await one(row).then(() => null, (e) => e)); }));
  const broken = results.filter(Boolean);
  if (broken.length) console.error(`${broken.length} not done:`, broken[0].message);
  return count;
}

export default async function handler(request, response) {
  const env = { ...process.env, SITE: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'in-shape-daily-webapp.vercel.app'}` };
  response.setHeader('Cache-Control', 'no-store');
  const missing = NEEDED.filter((name) => !env[name]);
  if (missing.length) { response.status(503).json({ ready: false, missing }); return; }
  const key = new URL(request.url, env.SITE).searchParams.get('key');
  if (!key) { response.status(200).json({ ready: true }); return; }
  if (!same(key, env.TIMER_KEY)) { response.status(403).json({ error: 'wrong key' }); return; }
  try { response.status(200).json({ ok: true, ...await run(env) }); } catch (e) { console.error(e.message); response.status(500).json({ error: 'not done' }); }
}
