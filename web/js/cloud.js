// The account: login with Google, and saving online for each person.
// Only `shelf` talks to the database. For another one, like MongoDB, `shelf` is what changes.
import * as S from './store.js';
import { KEYS } from './cloudkeys.js';

const WHO = 'inshapedaily-person';
const PLACE = 'inshapedaily-online'; // how far this device has read
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* private window */ } };

// Google login works on https and on this laptop. A phone on the home Wi-Fi is already connected to the laptop.
export const needed = () => !!KEYS && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname));
export const person = () => (needed() ? read(WHO) : null);
// Where the entries are, in words that are true with and without a login
export const whereKept = () => (person() ? 'Saved in your account. Other users cannot see it.' : 'This stays on your own devices.');
export const state = { busy: false, ok: true };

let kit = null;
export function prepare() {
  kit ||= Promise.all([import('../vendor/firebase-app.js'), import('../vendor/firebase-auth.js'), import('../vendor/firebase-store.js')]).then(async ([A, L, D]) => {
    const app = A.initializeApp(KEYS);
    const auth = L.getAuth(app);
    const db = D.getFirestore(app);
    if (KEYS.test) { L.connectAuthEmulator(auth, `http://127.0.0.1:${KEYS.test.auth}`, { disableWarnings: true }); D.connectFirestoreEmulator(db, '127.0.0.1', KEYS.test.store); }
    await auth.authStateReady();
    return { L, D, auth, db };
  }).catch((error) => { kit = null; throw error; });
  return kit;
}

// ---------- the database ----------
const shelf = {
  place: ({ D, db, auth }) => D.collection(db, 'people', auth.currentUser.uid, 'records'),
  // Everything that changed since `from`, a page at a time
  async *changes(k, from) {
    const { D } = k;
    let after = null;
    for (;;) {
      const page = await D.getDocs(D.query(shelf.place(k), D.where('at', '>', new D.Timestamp(...from)), D.orderBy('at'), ...(after ? [D.startAfter(after)] : []), D.limit(300)));
      if (page.empty) return;
      after = page.docs.at(-1);
      const { seconds, nanoseconds } = after.get('at');
      yield { records: page.docs.map((doc) => { const { kind, day, data, updated, deleted } = doc.data(); return { id: decodeURIComponent(doc.id), kind, day, data: JSON.parse(data), updated, ...(deleted && { deleted }) }; }), at: [seconds, nanoseconds] };
      if (page.size < 300) return;
    }
  },
  async save(k, records) {
    const { D, db } = k;
    const all = D.writeBatch(db);
    for (const r of records) all.set(D.doc(shelf.place(k), encodeURIComponent(r.id)), { kind: r.kind, day: r.day, data: JSON.stringify(r.data), updated: r.updated, deleted: !!r.deleted, at: D.serverTimestamp() });
    await all.commit();
  },
  async empty(k) {
    const { D, db } = k;
    for (;;) {
      const page = await D.getDocs(D.query(shelf.place(k), D.limit(300)));
      if (page.empty) return;
      const all = D.writeBatch(db);
      page.docs.forEach((doc) => all.delete(doc.ref));
      await all.commit();
    }
  },
};

// ---------- Chintu's messages (bells.js) ----------
const bellOf = ({ D, db, auth }) => D.doc(db, 'bells', auth.currentUser.uid);
// `plan` gets the note as it is online and gives what else changes, in one step, so the timer cannot come in between.
export async function saveBell(note, { id, device, plan = () => ({}) } = {}) {
  const k = await prepare();
  await k.D.runTransaction(k.db, async (step) => {
    const all = { ...note, ...plan((await step.get(bellOf(k))).data() || {}) };
    step.set(bellOf(k), { ...all, ...(id && { devices: { [id]: device } }) }, { mergeFields: [...Object.keys(all), ...(id ? [new k.D.FieldPath('devices', id)] : [])] });
  });
}
export const ticket = async () => (await prepare()).auth.currentUser.getIdToken();
export async function dropBell(id) {
  const k = await prepare();
  await k.D.updateDoc(bellOf(k), new k.D.FieldPath('devices', id), k.D.deleteField());
}

// Nothing old may ring any more, on no device. The addresses of the devices stay, for a new start.
export async function emptyBell() {
  const k = await prepare();
  if (!(await k.D.getDoc(bellOf(k))).exists()) return;
  await k.D.updateDoc(bellOf(k), { name: '', goal: '', own: [], plan: {}, meals: {}, mins: {}, today: {}, answers: {}, next: null, spot: null, again: [] });
}

export async function readAnswers() {
  const k = await prepare();
  return (await k.D.getDoc(bellOf(k))).data()?.answers || {};
}
export async function dropAnswers(keys) {
  const k = await prepare();
  await k.D.updateDoc(bellOf(k), ...keys.flatMap((key) => [new k.D.FieldPath('answers', key), k.D.deleteField()]));
}

// ---------- saving ----------
let again = false;
let soon = 0;
let ended = () => {};
export async function sync() {
  if (!person()) return;
  if (state.busy) { again = true; return; }
  state.busy = true;
  again = false;
  try {
    const k = await prepare();
    // The login ended, for example because the account was deleted on another device
    if (k.auth.currentUser?.uid !== person()?.uid) { write(WHO, null); ended(); throw new Error('not logged in'); }
    const place = read(PLACE) || [0, 0];
    // A few seconds are read twice, because two devices can save at the same moment.
    for await (const page of shelf.changes(k, [Math.max(0, place[0] - 5), 0])) { S.take(page.records); write(PLACE, page.at); }
    for (let list = S.toSend(); list.length; list = S.toSend()) { await shelf.save(k, list); S.wasSent(list); }
    state.ok = true;
  } catch { state.ok = false; }
  state.busy = false;
  if (again) later();
}
const later = (ms = 1500) => { clearTimeout(soon); soon = setTimeout(sync, ms); };

// `redraw` shows the login page again when the login ended
export function start(redraw) {
  if (!needed()) return;
  ended = redraw;
  S.onChange(() => { if (S.unsent()) later(); });
  setInterval(() => document.visibilityState === 'visible' && sync(), 60000);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  addEventListener('online', () => sync());
  setTimeout(sync, 1200); // the page and its pictures come first, the login code is big
}

// ---------- the account ----------
const google = ({ L }) => { const g = new L.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return g; };
const WORDS = {
  'auth/popup-blocked': 'Your browser stopped the Google window. Allow pop-ups for this page and try again.',
  'auth/network-request-failed': 'No internet. Please check it and try again.',
  'auth/unauthorized-domain': 'This web address is not allowed for the login yet.',
};
const closed = (e) => ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code);
export const problem = (e) => (closed(e) ? '' : WORDS[e.code] || e.say || 'This did not work. Please try again.');
const stop = (say) => Object.assign(new Error(say), { say });

export async function login() {
  const k = await prepare();
  const { user } = await k.L.signInWithPopup(k.auth, google(k));
  const before = S.ownerNow();
  if (before && before !== user.uid) {
    // The laptop keeps the entries of one person.
    if (S.link.server) { await k.L.signOut(k.auth); throw stop('The entries on this laptop belong to another Google account. Please use that one.'); }
    await S.clearDevice();
  }
  write(PLACE, null);
  S.setOwner(user.uid);
  write(WHO, { uid: user.uid, name: user.displayName || '', email: user.email || '' });
  await sync();
  if (!state.ok) { write(WHO, null); throw stop('I could not open your entries. Please try again.'); }
}
async function leave() {
  write(WHO, null);
  write(PLACE, null);
  if (!S.link.server) await S.clearDevice();
}
// `sure` is needed when something is not saved online yet
export async function logout(sure = false) {
  while (state.busy) await new Promise((done) => setTimeout(done, 100));
  await sync();
  if (!sure && (S.unsent() || !state.ok)) return false;
  const k = await prepare();
  await k.L.signOut(k.auth);
  await leave();
  return true;
}
// Deletes all entries of this person, and only of this person. Every device with the same login empties itself when it is open.
export async function removeEverything() {
  if (!person()) { S.together(S.removeAll); return; }
  while (state.busy) await new Promise((done) => setTimeout(done, 100));
  await sync(); // what another device saved comes first, so it goes too
  if (!state.ok) throw stop('No internet. Please check it and try again.');
  await emptyBell();
  S.together(S.removeAll);
  while (state.busy) await new Promise((done) => setTimeout(done, 100));
  await sync(); // when this one does not arrive, the entries wait here and go with the next one
}
// Deletes everything that is saved online, and the login itself. Google asks once more who it is.
export async function removeAccount() {
  const k = await prepare();
  const { currentUser } = k.auth;
  await k.L.reauthenticateWithPopup(currentUser, google(k));
  while (state.busy) await new Promise((done) => setTimeout(done, 100));
  write(WHO, null); // nothing is sent any more
  await shelf.empty(k);
  await k.D.deleteDoc(bellOf(k));
  await k.L.deleteUser(currentUser);
  await leave();
  if (S.link.server) S.setOwner('');
}
