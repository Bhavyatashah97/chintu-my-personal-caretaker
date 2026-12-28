// The three doors to the outside: Google (database), the browser companies (messages) and the AI.
import { createCipheriv, createECDH, createHmac, createPrivateKey, createPublicKey, createSign, randomBytes, sign as signature, timingSafeEqual, verify } from 'node:crypto';

const b64 = (data) => Buffer.from(data).toString('base64url');
const bytes = (text) => Buffer.from(text, 'base64url');
const hmac = (key, ...data) => { const h = createHmac('sha256', key); data.forEach((d) => h.update(d)); return h.digest(); };

// ---------- Web Push (RFC 8291 and RFC 8292) ----------
export function seal(text, { p256dh, auth }) {
  const salt = randomBytes(16);
  const pair = createECDH('prime256v1');
  const mine = pair.generateKeys();
  const theirs = bytes(p256dh);
  const secret = hmac(hmac(bytes(auth), pair.computeSecret(theirs)), 'WebPush: info\0', theirs, mine, Buffer.from([1]));
  const prk = hmac(salt, secret);
  const key = hmac(prk, 'Content-Encoding: aes128gcm\0', Buffer.from([1])).subarray(0, 16);
  const nonce = hmac(prk, 'Content-Encoding: nonce\0', Buffer.from([1])).subarray(0, 12);
  const cipher = createCipheriv('aes-128-gcm', key, nonce);
  const body = Buffer.concat([cipher.update(text), cipher.update(Buffer.from([2])), cipher.final(), cipher.getAuthTag()]);
  return Buffer.concat([salt, Buffer.from([0, 0, 16, 0, mine.length]), mine, body]);
}
export function pass(endpoint, publicKey, privateKey, site, now = Date.now()) {
  const point = bytes(publicKey);
  const key = createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: privateKey, x: b64(point.subarray(1, 33)), y: b64(point.subarray(33)) } });
  const head = `${b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: site }))}`;
  return `vapid t=${head}.${b64(signature('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }))}, k=${publicKey}`;
}
// Only the servers of the browsers. An address is written by a device, so it is not trusted.
const HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|(.+\.)?push\.services\.mozilla\.com|(.+\.)?push\.apple\.com|(.+\.)?notify\.windows\.com)$/;
export const goodDoor = (endpoint) => { try { const url = new URL(endpoint); return url.protocol === 'https:' && !url.port && HOSTS.test(url.hostname); } catch { return false; } };
// Gives 'sent', 'gone' (this device does not want messages any more) or 'failed' with the reason
export async function send(device, message, env, get = fetch) {
  if (!goodDoor(device.endpoint)) return `failed address ${String(device.endpoint).split('/')[2]}`;
  try {
    const reply = await get(device.endpoint, { method: 'POST', signal: AbortSignal.timeout(8000), headers: { TTL: '2400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: pass(device.endpoint, env.PUSH_PUBLIC, env.PUSH_KEY, env.SITE) }, body: seal(JSON.stringify(message), device) });
    return reply.ok ? 'sent' : [404, 410].includes(reply.status) ? 'gone' : `failed ${reply.status}`;
  } catch (e) { return `failed ${e.name}`; }
}

// ---------- the pass for an answer ----------
// It travels inside the locked message to the phone and comes back with the answer. It is good for one question and 12 hours.
const stamp = (text, env) => hmac(Buffer.from(env.TIMER_KEY), 'answer\0', text);
export function sign(spot, env, now = Date.now()) {
  const text = b64(JSON.stringify({ ...spot, until: now + 12 * 36e5 }));
  return `${text}.${b64(stamp(text, env))}`;
}
export function open(pass, env, now = Date.now()) {
  const [text = '', mark = ''] = String(pass).split('.');
  const [mine, theirs] = [stamp(text, env), bytes(mark)];
  if (mine.length !== theirs.length || !timingSafeEqual(mine, theirs)) return null;
  const { until, ...spot } = JSON.parse(bytes(text).toString());
  return until > now ? spot : null;
}

// ---------- who is asking ----------
// The login of the person, signed by Google. Gives the id of the person, or null.
export async function whose(token, env, get = fetch, now = Date.now()) {
  try {
    const [head, body, mark] = String(token).split('.');
    const { alg, kid } = JSON.parse(bytes(head));
    const said = JSON.parse(bytes(body));
    const project = env.PROJECT || JSON.parse(Buffer.from(env.GOOGLE_KEY, 'base64').toString()).project_id;
    if (alg !== 'RS256' || said.aud !== project || said.iss !== `https://securetoken.google.com/${project}` || !(said.exp * 1000 > now) || !said.sub) return null;
    const keys = await (await get('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com')).json();
    return Object.hasOwn(keys, kid) && verify('sha256', Buffer.from(`${head}.${body}`), createPublicKey(keys[kid]), bytes(mark)) ? said.sub : null;
  } catch { return null; }
}

// ---------- the database ----------
let ticket = null;
async function google(env, get) {
  if (env.STORE_TOKEN) return env.STORE_TOKEN; // the local test database
  if (ticket?.until > Date.now()) return ticket.token;
  const key = JSON.parse(Buffer.from(env.GOOGLE_KEY, 'base64').toString());
  const now = Math.floor(Date.now() / 1000);
  const head = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))}`;
  const assertion = `${head}.${createSign('RSA-SHA256').update(head).sign(key.private_key, 'base64url')}`;
  const reply = await get('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
  if (!reply.ok) throw new Error('Google did not accept the key');
  ticket = { token: (await reply.json()).access_token, until: Date.now() + 50 * 60000 };
  return ticket.token;
}
const plain = (v) => ('mapValue' in v ? record(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : 'integerValue' in v ? Number(v.integerValue) : 'nullValue' in v ? null : Object.values(v)[0]);
const record = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, plain(v)]));
const value = (v) => (v === null || v === undefined ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(value) } } : typeof v === 'object' ? { mapValue: { fields: fields(v) } } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) });
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, value(v)]));
export function shelf(env, get = fetch) {
  const base = env.STORE || 'https://firestore.googleapis.com';
  const project = env.PROJECT || JSON.parse(Buffer.from(env.GOOGLE_KEY, 'base64').toString()).project_id;
  const root = `projects/${project}/databases/(default)/documents`;
  const call = async (method, path, data) => get(`${base}/v1/${path}`, { method, signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${await google(env, get)}`, 'Content-Type': 'application/json' }, ...(data && { body: JSON.stringify(data) }) });
  return {
    async due(now, most) {
      const reply = await call('POST', `${root}:runQuery`, { structuredQuery: { from: [{ collectionId: 'bells' }], where: { fieldFilter: { field: { fieldPath: 'next' }, op: 'LESS_THAN_OR_EQUAL', value: { integerValue: String(now) } } }, orderBy: [{ field: { fieldPath: 'next' } }], limit: most } });
      if (!reply.ok) throw new Error(`The database answered ${reply.status}`);
      return (await reply.json()).filter((r) => r.document).map(({ document: d }) => ({ path: d.name, at: d.updateTime, bell: record(d.fields) }));
    },
    async one(who) {
      const reply = await call('GET', `${root}/bells/${encodeURIComponent(who)}`);
      if (reply.status === 404) return null;
      if (!reply.ok) throw new Error(`The database answered ${reply.status}`);
      const d = await reply.json();
      return { path: d.name, at: d.updateTime, bell: record(d.fields) };
    },
    // Only when nobody changed it meanwhile. So two timers at once never send a message twice.
    async change(row, data) {
      const reply = await call('POST', `${root}:commit`, { writes: [{ update: { name: row.path, fields: fields(data) }, updateMask: { fieldPaths: Object.keys(data) }, currentDocument: { updateTime: row.at } }] });
      return reply.ok;
    },
    async dropDevices(path, ids) {
      const names = ids.map((id) => `devices.\`${id.replace(/[^\w-]/g, '')}\``);
      await call('POST', `${root}:commit`, { writes: [{ update: { name: path, fields: {} }, updateMask: { fieldPaths: names }, currentDocument: { exists: true } }] });
    },
  };
}

// ---------- the AI ----------
const BRAINS = {
  groq: ['https://api.groq.com/openai/v1/chat/completions', 'openai/gpt-oss-20b', { reasoning_effort: 'low' }],
  gemini: ['https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', 'gemini-flash-latest', { reasoning_effort: 'low' }],
};
// Chintu's chat asks the clever model first. Every model has its own free limit, so when one is used up the next one answers.
const CLEVER = { groq: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'] };
// Groq (AI_KEY) is the main service. Gemini (GEMINI_KEY) answers when Groq cannot.
const waysOf = (env) => [[env.AI_PROVIDER, env.AI_KEY], ['gemini', env.GEMINI_KEY]].filter(([by, key], i, all) => BRAINS[by] && key && all.findIndex(([, k]) => k === key) === i);
// One answer for the chat. The first service that answers is taken.
export async function think(messages, env, get = fetch) {
  const until = Date.now() + 22000; // the page waits 40 seconds
  let cut = null;
  for (const [by, key] of waysOf(env)) {
    const [url, model, extra] = BRAINS[by];
    const models = [...new Set([by === env.AI_PROVIDER && env.AI_MODEL, ...(CLEVER[by] || [model])].filter(Boolean))];
    for (const name of models) {
      if (Date.now() > until) return cut || {};
      try {
        const reply = await get(url, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'inshapedaily' }, body: JSON.stringify({ model: name, messages, temperature: 0.7, max_tokens: 1500, ...extra }) });
        if (!reply.ok) { console.error(`${name} answered ${reply.status}`); continue; }
        const first = (await reply.json()).choices?.[0];
        const text = first?.message?.content;
        if (text && first.finish_reason !== 'length') return { text, by };
        cut ||= text && { text, by }; // too long and cut off: the next one may finish it
      } catch (e) { console.error(`${name}: ${e.name}`); }
    }
  }
  return cut || {};
}
// One helper for one run. When the free limit is reached or a service is slow, the next one goes on. After the last one it stays quiet for the rest of the run.
export function brain(env, get = fetch) {
  const ways = waysOf(env);
  return async (messages) => {
    while (ways.length) {
      const [by, key] = ways[0];
      const [url, model, extra] = BRAINS[by];
      try {
        const reply = await get(url, { method: 'POST', signal: AbortSignal.timeout(6000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'inshapedaily' }, body: JSON.stringify({ model: (by === env.AI_PROVIDER && env.AI_MODEL) || model, messages, temperature: 1, max_tokens: 400, ...extra }) });
        if (reply.ok) return (await reply.json()).choices?.[0]?.message?.content || null;
      } catch { /* the next one */ }
      if (ways[0]?.[0] === by) ways.shift();
    }
    return null;
  };
}
