// Keeps every entry on this device first, then shares it with the laptop when it can be reached.
// So the app keeps working when the Wi-Fi or the laptop is off.

const APP = 'inshapedaily';
const OLD_APP = 'sehatstack'; // the app's first name, still in older saved copies
const HEADERS = { 'Content-Type': 'application/json', 'X-App': APP };
const records = new Map();
const waiting = new Set();
const online = new Set(); // changed here and not yet saved online (cloud.js)
const listeners = new Set();
let owner = ''; // the account these entries belong to
let db = null;
let cursor = 0;
let timer = 0;
let busy = false;

export const link = { server: false, trusted: false, laptop: false, ai: '', ok: false };

const pad = (n) => String(n).padStart(2, '0');
export const dayOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => dayOf(new Date());
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''));

const wrap = (request) => new Promise((done, fail) => { request.onsuccess = () => done(request.result); request.onerror = () => fail(request.error); });
const box = (name, mode = 'readwrite') => db.transaction(name, mode).objectStore(name);

async function openDb() {
  const request = indexedDB.open(APP, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('records', { keyPath: 'id' });
    request.result.createObjectStore('meta');
  };
  const opened = await wrap(request);
  await moveOld(opened);
  db = opened;
}

// Brings over everything this browser saved under the app's first name, once.
async function moveOld(target) {
  if (await wrap(target.transaction('meta').objectStore('meta').get('moved'))) return;
  let isNew = false;
  const request = indexedDB.open(OLD_APP, 1);
  request.onupgradeneeded = () => { isNew = true; request.transaction.abort(); }; // nothing was saved, so do not create it
  const old = await wrap(request).catch((error) => { if (isNew) return null; throw error; });
  const from = old?.transaction(['records', 'meta']);
  const [entries, cursorThen, waitingThen] = old ? await Promise.all([
    wrap(from.objectStore('records').getAll()), wrap(from.objectStore('meta').get('cursor')), wrap(from.objectStore('meta').get('waiting')),
  ]) : [[], 0, []];
  old?.close();
  const write = target.transaction(['records', 'meta'], 'readwrite');
  entries.forEach((entry) => write.objectStore('records').put(entry));
  const meta = write.objectStore('meta');
  if (old) { meta.put(cursorThen || 0, 'cursor'); meta.put(waitingThen || [], 'waiting'); }
  meta.put(true, 'moved');
  await new Promise((done, fail) => { write.oncomplete = done; write.onabort = () => fail(write.error); });
  if (old) indexedDB.deleteDatabase(OLD_APP);
}

export async function start() {
  try {
    await openDb();
    for (const record of await wrap(box('records', 'readonly').getAll())) records.set(record.id, record);
    cursor = (await wrap(box('meta', 'readonly').get('cursor'))) || 0;
    for (const id of (await wrap(box('meta', 'readonly').get('waiting'))) || []) waiting.add(id);
    for (const id of (await wrap(box('meta', 'readonly').get('online'))) || []) online.add(id);
    owner = (await wrap(box('meta', 'readonly').get('owner'))) || '';
    navigator.storage?.persist?.();
  } catch { db = null; }
  // The laptop never uses https. On the website there is nobody to ask, so the app opens without waiting for the internet.
  if (location.protocol !== 'https:') await hello();
  if (link.trusted) await sync();
  setInterval(() => document.visibilityState === 'visible' && refresh(), 12000);
  addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refresh());
}

async function refresh() {
  // Opened from a website, there is no laptop to look for.
  if (!link.server && location.protocol === 'https:') return;
  if (!link.server || !link.trusted) await hello();
  if (link.trusted) sync();
}

export async function hello() {
  const before = JSON.stringify(link);
  try {
    const reply = await fetch('/api/hello', { cache: 'no-store' });
    const data = reply.ok && (reply.headers.get('content-type') || '').includes('json') ? await reply.json() : null;
    Object.assign(link, { server: !!data, trusted: !!data?.trusted, laptop: !!data?.laptop, ai: data?.ai || '' });
  } catch { Object.assign(link, { server: false, ok: false }); }
  if (JSON.stringify(link) !== before) tell();
}

export async function post(path, data) {
  let reply;
  try { reply = await fetch(path, { method: 'POST', headers: HEADERS, body: JSON.stringify(data) }); } catch { throw new Error('I cannot reach the laptop. Is it on, with the app running?'); }
  const out = await reply.json().catch(() => ({}));
  if (!reply.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
  return out;
}

const saveMeta = () => { if (db) { const meta = box('meta'); meta.put(cursor, 'cursor'); meta.put([...waiting], 'waiting'); meta.put([...online], 'online'); } };

export async function sync() {
  if (busy || !link.trusted) return;
  busy = true;
  const ids = [...waiting].slice(0, 500);
  const sent = ids.map((id) => records.get(id)).filter(Boolean);
  try {
    const out = await post('/api/sync', { cursor, changes: sent });
    link.ok = true;
    if (out.reset) {
      cursor = 0;
      for (const id of records.keys()) waiting.add(id);
    } else {
      for (const record of sent) if (records.get(record.id)?.updated === record.updated) waiting.delete(record.id);
      let changed = false;
      for (const record of out.records) {
        const mine = records.get(record.id);
        if (mine && mine.updated >= record.updated) continue;
        records.set(record.id, record);
        online.add(record.id);
        if (db) box('records').put(record);
        changed = true;
      }
      cursor = out.cursor;
      if (changed) tell();
    }
    saveMeta();
  } catch {
    link.ok = false;
  }
  busy = false;
  if (link.ok && waiting.size) later(50);
}

const later = (ms = 300) => { clearTimeout(timer); timer = setTimeout(sync, ms); };
let quiet = 0;
const tell = () => { if (!quiet) listeners.forEach((fn) => fn()); };
// Many changes at once, with one redraw at the end.
export function together(act) { quiet++; try { return act(); } finally { quiet--; tell(); } }
export const onChange = (fn) => listeners.add(fn);

function keep(record) {
  const old = records.get(record.id);
  record.updated = Math.max(Date.now(), (old?.updated || 0) + 1);
  records.set(record.id, record);
  waiting.add(record.id);
  online.add(record.id);
  if (db) box('records').put(record);
  saveMeta();
  later();
  tell();
  return record;
}

// When it was done. It stays when the entry is changed later.
const TIMED = new Set(['food', 'workout', 'water']);
export const put = (kind, data, { id = newId(), day = today() } = {}) => keep({ id, kind, day, data: TIMED.has(kind) && !data.at ? { ...data, at: Date.now() } : data });
export const get = (id) => { const record = records.get(id); return record && !record.deleted ? record.data : null; };
export const remove = (id) => { const old = records.get(id); if (old) keep({ ...old, data: {}, deleted: true }); };
export const restore = (record) => keep({ ...record, deleted: false });
export const record = (id) => records.get(id);

export function list(kind, day) {
  const out = [];
  for (const r of records.values()) if (r.kind === kind && !r.deleted && (!day || r.day === day)) out.push(r);
  return out.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.updated - b.updated));
}

export const exportAll = () => JSON.stringify({ app: APP, saved: new Date().toISOString(), records: [...records.values()].filter((r) => !r.deleted) }, null, 1);

export function importAll(text) {
  const data = JSON.parse(text);
  if (![APP, OLD_APP].includes(data.app) || !Array.isArray(data.records)) throw new Error('This is not an In Shape Daily file.');
  const good = data.records.filter((r) => typeof r?.id === 'string' && typeof r.kind === 'string' && typeof r.day === 'string' && r.data && typeof r.data === 'object');
  good.forEach((r) => keep({ id: r.id, kind: r.kind, day: r.day, data: r.data }));
  return good.length;
}

// Small things a browser remembers by itself, like a half finished game or that the helper said hello. The chosen look stays.
const BELLS = 'inshapedaily-bells';
export function forget(all = false) {
  // That this phone gets messages stays, otherwise a new reminder would never reach it. Everything else goes.
  let bells = null;
  if (!all) try { const { id, on } = JSON.parse(localStorage.getItem(BELLS)) || {}; if (id && on) bells = { id, on }; } catch { /* none */ }
  for (const name of ['localStorage', 'sessionStorage']) try { const box = globalThis[name]; for (const key of Object.keys(box)) if (key.startsWith('inshapedaily-') && !['inshapedaily-look', 'inshapedaily-person'].includes(key)) box.removeItem(key); if (bells) localStorage.setItem(BELLS, JSON.stringify(bells)); } catch { /* private window */ }
}
export const removeAll = () => { forget(); for (const r of [...records.values()]) if (!r.deleted) keep({ ...r, data: {}, deleted: true }); };

// ---------- what cloud.js needs ----------
export const ownerNow = () => owner;
export function setOwner(id) {
  // A new account gets everything that is on this device.
  if (id !== owner) for (const key of records.keys()) online.add(key);
  owner = id;
  if (db) box('meta').put(owner, 'owner');
  saveMeta();
}
export const toSend = (most = 300) => [...online].slice(0, most).map((id) => records.get(id)).filter(Boolean);
export const unsent = () => online.size;
export function wasSent(list) { for (const r of list) if (records.get(r.id)?.updated === r.updated) online.delete(r.id); saveMeta(); }
// Entries from the account. The newest version of an entry stays.
export function take(list) {
  let changed = false;
  for (const record of list) {
    const mine = records.get(record.id);
    if (mine && mine.updated >= record.updated) continue;
    records.set(record.id, record);
    online.delete(record.id);
    waiting.add(record.id); // the laptop gets it too
    if (db) box('records').put(record);
    changed = true;
  }
  if (!changed) return;
  saveMeta();
  later();
  tell();
}
// Takes all entries off this device. They stay in the account.
export async function clearDevice() {
  records.clear(); waiting.clear(); online.clear(); cursor = 0; owner = '';
  forget(true);
  if (!db) return;
  const act = db.transaction(['records', 'meta'], 'readwrite');
  act.objectStore('records').clear();
  for (const key of ['cursor', 'waiting', 'online', 'owner']) act.objectStore('meta').delete(key);
  await new Promise((done, fail) => { act.oncomplete = done; act.onabort = () => fail(act.error); });
}
