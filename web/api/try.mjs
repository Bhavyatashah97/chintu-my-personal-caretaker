// "Send a test message" in the app: a message goes to the devices of the person at once, and the answer says what happened.
import { send, shelf, whose } from './_push.mjs';

const SLOW = 11 * 60000; // the timer comes every minute, or every 5 on an old setting

export async function run(env, token, { now = Date.now(), get = fetch } = {}) {
  const who = await whose(token, env, get, now);
  if (!who) return null;
  const bell = (await shelf(env, get).one(who))?.bell;
  const devices = Object.values(bell?.devices || {});
  const results = await Promise.all(devices.map((device) => send(device, { text: 'Hello, hello! This is your test message.', topic: 'try' }, env, get)));
  return { results, timer: !(bell?.next && now - bell.next > SLOW) };
}

export default async function handler(request, response) {
  const env = { ...process.env, SITE: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'in-shape-daily-webapp.vercel.app'}` };
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') { response.status(405).json({ error: 'only POST' }); return; }
  try {
    const done = await run(env, request.body?.token);
    if (done) response.status(200).json(done); else response.status(403).json({ error: 'not known' });
  } catch (e) { console.error(e.message); response.status(500).json({ error: 'not done' }); }
}
