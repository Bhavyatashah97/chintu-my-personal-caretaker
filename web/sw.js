// Keeps a copy of the app so it opens without internet. Data is kept by the app itself, not here.
// Everything comes from the copy first, so the app opens at once and icons and pictures are loaded only one time.
// A new version of the app has a new number here. The browser finds it by itself, loads all of it, and the app shows it.
const CACHE = 'inshapedaily-2.1.0';
const PICTURES = 'inshapedaily-pictures-1'; // a new number when a picture itself changes
const FILES = ['./',
  'css/adventure.css', 'css/commando.css',
  'css/compact.css', 'css/cloudgame.css', 'css/appsetup.css',
  'css/helper.css', 'css/two.css',
  'css/style.css',
  'fonts/poppins-400.woff2',
  'fonts/poppins-500.woff2',
  'fonts/poppins-600.woff2',
  'fonts/poppins-700.woff2',
  'icons/chintu.png',
  'icons/badge.png',
  'icons/app-192.png',
  'icons/app-512.png',
  'icons/app-full-512.png',
  'icons/app-apple.png',
  'img/helper/face.webp',
  'img/helper/hi.webp',
  'img/chintu/baby.webp',
  'img/chintu/bell.webp',
  'img/chintu/body.webp',
  'img/chintu/bowl.webp',
  'img/chintu/brush.webp',
  'img/chintu/bulb.webp',
  'img/chintu/fist.webp',
  'img/chintu/glass.webp',
  'img/chintu/heart.webp',
  'img/chintu/leaf.webp',
  'img/chintu/mitt.webp',
  'img/chintu/palm.webp',
  'img/chintu/pillow.webp',
  'img/chintu/shoe.webp',
  'img/chintu/shoe45.webp',
  'img/chintu/sole.webp',
  'img/chintu/umbrella.webp',
  'img/things/water.webp',
  'img/things/scale.webp',
  'js/alive.js',
  'js/answers.js',
  'js/app.js',
  'js/askworkout.js',
  'js/avoid.js',
  'js/bells.js',
  'js/body3d.js',
  'js/breaks.js',
  'js/build.js',
  'js/play.js',
  'js/adventure.js',
  'js/advpaint.js',
  'js/advworld.js',
  'js/doings.js',
  'js/timepick.js',
  'js/study.js',
  'js/gamestage.js',
  'js/jump.js',
  'js/calm.js',
  'js/care.js',
  'js/careacts.js',
  'js/caring.js',
  'js/charts.js',
  'js/dayparts.js',
  'js/didit.js',
  'js/chat.js',
  'js/talks.js',
  'js/recall.js', 'js/listen.js', 'js/shoplist.js', 'js/shopping.js', 'js/report.js', 'js/strength.js',
  'js/cheat.js',
  'js/chintu.js',
  'js/cloud.js',
  'js/cloudkeys.js',
  'js/coach.js',
  'js/cycle.js',
  'js/cyclecare.js',
  'js/dishes.js',
  'js/dock.js',
  'js/exercises.js',
  'js/fastplan.js',
  'js/figure.js',
  'js/food.js',
  'js/foods.js',
  'js/homerecipes.js',
  'js/appsetup.js',
  'js/advplaces.js', 'js/advsound.js',
  'js/commando.js', 'js/cmdrules.js', 'js/cmdpaint.js', 'js/cmdplaces.js', 'js/cmdsound.js',
  'js/crate.js', 'js/crateworld.js', 'js/cratepaint.js', 'js/cratesound.js', 'css/crate.css',
  'js/cloudgame.js', 'js/skyworld.js', 'js/gamesound.js',
  'js/goal.js','js/jobs.js',
  'js/goals.js',
  'js/health.js',
  'js/healthpage.js',
  'js/helper.js',
  'js/icons.js',
  'js/insight.js',
  'js/limit.js',
  'js/juices.js',
  'js/login.js',
  'js/making.js',
  'js/mealplan.js',
  'js/moments.mjs',
  'js/morefoods.js',
  'js/newfoods.js',
  'js/herperiod.js',
  'js/move.js',
  'js/moves.js',
  'js/period.js',
  'js/pics.js',
  'js/moveplan.js',
  'js/outlook.js',
  'js/planner.js',
  'js/poses.js',
  'js/rig.js',
  'js/progress.js',
  'js/replies.mjs',
  'js/settings.js',
  'js/setup.js',
  'js/state.js',
  'js/steps.js',
  'js/store.js',
  'js/swap.js',
  'js/theme.js',
  'js/tips.js',
  'js/today.js',
  'js/ui.js',
  'js/voice.js',
  'js/workplan.js',
  'js/habits.js',
  'js/skipmeal.js',
  'js/leftover.js',
  'js/tracker.js',
  'manifest.webmanifest',
  'sounds/chintu.mp3',
];

self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(
  caches.keys().then((names) => Promise.all(names.filter((n) => n !== CACHE && n !== PICTURES).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
));

// Every file has one known place, so it is found at once. (Looking through both boxes with `ignoreSearch` reads all of their names
// for each picture, and that made the icons come late.)
const INSIDE = new Set(FILES.map((f) => new URL(f, registration.scope).href));
const boxes = {};
const box = (name) => (boxes[name] ||= caches.open(name).catch((error) => { delete boxes[name]; throw error; }));
const plain = (url) => url.origin + url.pathname;
async function look(name, key) {
  try { return await (await box(name)).match(key); } catch { delete boxes[name]; return undefined; } // the browser was cleared
}
async function keep(name, key, reply) { try { await (await box(name)).put(key, reply); } catch { delete boxes[name]; /* no room, then without */ } }

async function once(event, key) {
  const name = INSIDE.has(key) ? CACHE : PICTURES;
  const kept = await look(name, key);
  if (kept) return kept;
  const reply = await fetch(event.request);
  if (reply.status === 200) event.waitUntil(keep(name, key, reply.clone()));
  return reply;
}
async function newest(event, key) {
  const start = new URL('./', registration.scope).href;
  const kept = await look(CACHE, event.request.mode === 'navigate' ? start : key);
  if (kept) return kept;
  try {
    const reply = await fetch(event.request);
    if (reply.status === 200) event.waitUntil(keep(CACHE, key, reply.clone()));
    return reply;
  } catch {
    return (await look(CACHE, start)) || Response.error();
  }
}
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || /^\/(api|_vercel)\//.test(url.pathname)) return;
  event.respondWith((/\/(img|fonts|sounds)\//.test(url.pathname) ? once : newest)(event, plain(url)));
});

// Is the app open, and does it say the message with his own voice? Then the system stays silent.
async function spoken() {
  const [page] = await self.clients.matchAll({ type: 'window' });
  if (!page) return false;
  return new Promise((done) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (event) => done(event.data === true);
    setTimeout(done, 1500, false);
    page.postMessage({ ring: true }, [port2]);
  });
}
// A message of Chintu, sent while the app is closed (api/ping.mjs)
self.addEventListener('push', (event) => {
  let note = {};
  try { note = event.data.json(); } catch { /* shown with the usual text */ }
  event.waitUntil(spoken().then((silent) => show(note, silent)));
});
// A question has its answers as buttons under it.
const show = (note, silent) => self.registration.showNotification('Chintu', {
  body: note.text || 'I am thinking of you. Come and say hi!', icon: 'icons/chintu.png', badge: 'icons/badge.png', tag: note.topic === 'own' ? note.text : note.topic || 'hello', renotify: true, silent,
  actions: Object.entries(note.ask || {}).slice(0, 2).map(([action, title]) => ({ action, title })),
  data: { page: { workout: 'move', walk: 'move', craving: 'food' }[note.topic] || 'today', ...(note.ask && { ask: { topic: note.topic, text: note.text, pass: note.pass } }) },
});
// The answer goes to the website and he answers back, all without opening the app.
async function answered({ ask }, answer) {
  const reply = await fetch('/api/answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: ask.pass, answer }) });
  if (!reply.ok) throw new Error('not taken');
  await show(await reply.json(), true);
  for (const page of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) page.postMessage({ answered: true });
}

// A message of the helper was pressed: bring the app to the front.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { page, ask } = event.notification.data || {};
  const open = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((pages) => {
    if (!pages.length) return self.clients.openWindow(ask ? `./#ask=${encodeURIComponent(JSON.stringify(ask))}` : page ? `./#${page}` : './');
    if (ask) pages[0].postMessage({ ask }); else if (page) pages[0].postMessage({ go: page });
    return pages[0].focus();
  });
  event.waitUntil(ask && event.action ? answered({ ask }, event.action).catch(open) : open());
});

// The app sends the list of its pictures when it has nothing else to do. They are kept a few at a time.
self.addEventListener('message', (event) => {
  if (!Array.isArray(event.data?.keep)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(PICTURES);
    const have = new Set((await cache.keys()).map((r) => r.url));
    const todo = event.data.keep.map((path) => new URL(path, registration.scope).href).filter((url) => url.startsWith(registration.scope) && !have.has(url));
    while (todo.length) await Promise.all(todo.splice(0, 6).map((url) => cache.add(url).catch(() => {})));
  })());
});
