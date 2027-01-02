// Chintu's messages when the app is closed. This device says yes or no, and the app keeps one small note online (a "bell")
// with the times, the goal and what is done today. web/api/ping.mjs reads it and sends the messages.
import * as S from './store.js';
import * as T from './state.js';
import * as C from './caring.js';
import * as Cloud from './cloud.js';
import { PARTS } from './exercises.js';
import { minutesOf } from './swap.js';
import { openAsk, saidOn, takeAnswers } from './answers.js';
import { NAME } from './helper.js';
import { timeButton } from './timepick.js';
import { STUDY, classes, isStudent, isTime, saveStudy, study, studyDay } from './study.js';
import { h, button, sheet, toast, pic, stepper, tile } from './ui.js';
import { living } from './alive.js';
import { answerRing } from './voice.js';
import { MAIN, place } from './moments.mjs';

const PUBLIC = 'BJM40QrMHBm44klfccq_Nj5iuHe_wWKdVboVNtmJ0NRO9pzjoy36W21YfAcLgmjZQdVJMhCv4hdPq9qh8jPPyCU';
const KEY = 'inshapedaily-bells';
const mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keep = (more) => { try { localStorage.setItem(KEY, JSON.stringify({ ...mine(), ...more })); } catch { /* private window */ } };

const iPhone = () => /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
const able = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// Messages need the account, because the note is kept online.
export const canBells = () => !!Cloud.person() && (able() || iPhone());
export const bellsOn = () => !!Cloud.person() && able() && Notification.permission === 'granted' && mine().on === Cloud.person().uid;

// What he may do: "important" reminders, and "care", where he asks about the whole day. Care needs a clear yes of the person.
// Can a reminder reach this device while the app is closed?
export const ringing = () => { try { return bellsOn(); } catch { return false; } };
export const allow = () => ({ important: true, care: false, ...C.settings().allow });
export const isMain = (thing) => (C.settings().main || MAIN).includes(thing);
export const setMain = (thing, main) => C.saveSettings({ main: [...(C.settings().main || MAIN).filter((x) => x !== thing), ...(main ? [thing] : [])] });
export async function setAllow(which, on, done = () => {}) {
  C.saveSettings({ allow: { ...allow(), ...(bellsOn() ? {} : { important: false, care: false }), [which]: on } });
  if (on && !bellsOn()) { await turnOn(done); return; }
  later(0); // a no counts at once
  if (!on && !Object.values(allow()).some(Boolean)) await stopBells();
  done();
}

// ---------- the note ----------
const SLOTS = ['breakfast', 'lunch', 'dinner'];
const TIMES = { wake: '07:00', workout: '', breakfast: '09:00', lunch: '13:30', dinner: '20:30', from: '10:00', to: '18:00' };
export const times = () => ({ ...TIMES, ...C.settings().times });
const NAMES = { cardio: 'cardio', hiit: 'HIIT', yoga: 'yoga' };
export function workoutName(list) {
  const names = [...new Set(list.map((i) => i.part).filter((p) => p && !['warmup', 'cooldown'].includes(p)).map((p) => NAMES[p] || PARTS[p]?.name.toLowerCase()).filter(Boolean))];
  return names.length > 2 ? 'a full body workout' : names.join(' and ') || 'a little workout';
}
const dayAfter = (day, n) => { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() + n); return S.dayOf(d); };
export function bell(day = S.today()) {
  const p = T.profile();
  const set = C.settings();
  const has = (id) => p.conditions.includes(id);
  const done = C.doneOn(day);
  const days = Array.from({ length: 7 }, (_, i) => dayAfter(day, i)).map((d) => [d, T.planOn(d).list]).filter(([, list]) => list.length);
  const plan = Object.fromEntries(days.map(([d, list]) => [d, workoutName(list)]));
  const learns = isStudent(p);
  const lessons = learns && classes();
  const eaten = (slot) => T.isSkipped(slot, day) || T.mealOn(slot, day).rows.some((r) => r.rec); // nothing more to ask
  return {
    name: (p.name || '').trim().split(/\s+/)[0]?.slice(0, 20) || '', goal: p.goal, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
    times: { ...times(), ...lessons, bed: set.bed }, off: set.off, allow: allow(), main: set.main || MAIN, office: learns ? !!lessons : p.job !== 'home', study: learns, desk: (learns && studyDay().find(([id]) => id === 'self')?.slice(1)) || null, often: set.often || 'normal', every: C.breakEvery(), meals: Object.fromEntries(Array.from({ length: 7 }, (_, i) => dayAfter(day, i)).map((d) => [d, SLOTS.filter((slot) => T.mealOn(slot, d).rows.length)]).filter(([, slots]) => slots.length)), mins: Object.fromEntries(days.map(([d, list]) => [d, Math.round(minutesOf(list))])), own: set.own.filter((r) => !r.day || r.day >= day).slice(0, 30).map(({ id, text, time, day: on, med, about, each, from, ahead }) => ({ id, text: med ? '' : text, time, ...(on && { day: on }), ...(med && { med }), ...(about && { about }), ...(each && { each, from }), ...(ahead && { ahead }) })),
    soft: ['eating', 'pregnant', 'breastfeeding'].some(has), drink: !has('kidney') && !has('heart'), goalMl: Math.round(T.goalWater()), stepGoal: C.stepGoal(), plan,
    today: { day, ml: Math.round(T.water(day)), ...Object.fromEntries(SLOTS.map((slot) => [slot, eaten(slot)])), moved: S.list('workout', day).length > 0 || T.isSkipped('workout', day), steps: S.get(`steps:${day}`)?.n || 0, teeth: !!done.teeth, own: done.own || [], said: saidOn(day) },
  };
}
// The parts that decide when a message comes. When they change, the next moment is looked for again.
const clockPart = ({ times: t, off, own, zone, plan, allow: a, main, office, desk, mins, often, every }) => JSON.stringify([t, off, own, zone, plan, a, main, office, desk, mins, often, every]);
let sent = '';
let clock = '';
let soon = 0;
const placed = (note) => (old) => place({ ...old, ...note }, Date.now());
async function write(all) {
  clearTimeout(soon);
  soon = 0;
  if (!bellsOn()) return;
  // Everything was deleted: nothing old may ring any more.
  if (!T.profile()) { if (sent !== 'empty') try { await Cloud.emptyBell(); sent = 'empty'; clock = ''; } catch { /* the next change tries again */ } return; }
  const note = bell();
  const text = JSON.stringify(note);
  if (!all && text === sent) return;
  const again = all || clockPart(note) !== clock;
  try { await Cloud.saveBell(note, again ? { plan: placed(note) } : {}); sent = text; clock = clockPart(note); } catch { /* the next change tries again */ }
}
const later = (ms = 2000) => { clearTimeout(soon); soon = setTimeout(write, ms); };

// ---------- this device ----------
const bytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const plain = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function address() {
  const worker = await navigator.serviceWorker.ready;
  let sub = await worker.pushManager.getSubscription();
  if (sub && plain(sub.options.applicationServerKey) !== PUBLIC) { await sub.unsubscribe(); sub = null; }
  sub ||= await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(PUBLIC) });
  return { endpoint: sub.endpoint, p256dh: plain(sub.getKey('p256dh')), auth: plain(sub.getKey('auth')) };
}
async function connect() {
  const id = mine().id || S.newId().replace(/-/g, '').slice(0, 16);
  const note = bell();
  await Cloud.saveBell(note, { id, device: await address(), plan: placed(note) });
  keep({ id, on: Cloud.person().uid });
  sent = JSON.stringify(bell());
  clock = clockPart(bell());
}
export async function stopBells() {
  const { id } = mine();
  keep({ on: '' });
  try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); } catch { /* it ends on its own */ }
  // Without internet the answer never comes, so it waits only a moment.
  if (id) await Promise.race([Cloud.dropBell(id).catch(() => {}), new Promise((done) => setTimeout(done, 3000))]);
}
async function hello() {
  const worker = await navigator.serviceWorker.ready;
  const name = T.profile().name.trim().split(/\s+/)[0];
  worker.showNotification(NAME, { body: `Yay${name ? ` ${name}` : ''}! From now on I write to you here.`, icon: 'icons/chintu.png', badge: 'icons/badge.png', tag: 'hello' });
}

// Sends one message right now, the same way as the timer does. Gives what is wrong in plain words, or '' when it went out.
export async function tryNow() {
  if (!able()) return 'This browser cannot get messages. Please use Chrome.';
  if (Notification.permission !== 'granted') return 'Notifications are not allowed for this app. Allow them in the settings of your phone.';
  if (!bellsOn()) return 'Messages are off on this device. Switch on Important reminders first.';
  try { await connect(); } catch (e) { return `This device could not sign up for messages (${e.name}).`; }
  try {
    const reply = await fetch('/api/try', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: await Cloud.ticket() }) });
    if (!reply.ok) return `The website did not send it (${reply.status}).`;
    const { results, timer } = await reply.json();
    if (!results.includes('sent')) return `The message did not go out (${results.join(', ') || 'no device'}).`;
    return timer ? '' : 'It is sent, but the timer is not running.';
  } catch { return 'No internet. Please try again.'; }
}

// ---------- the pages ----------
const DAY = [['wake', '🌅', 'Wake up'], ['workout', '💪', 'Workout'], ['breakfast', '🍳', 'Breakfast'], ['from', '💼', 'Work starts'], ['lunch', '🍛', 'Lunch'], ['to', '🏠', 'Work ends'], ['dinner', '🍽️', 'Dinner'], ['bed', '🌙', 'Sleep']];
const hours = (mins) => (mins < 60 ? `${mins} min` : `${mins % 60 ? `${Math.floor(mins / 60)}½` : mins / 60} ${mins === 60 ? 'hour' : 'hours'}`);
export function openTimes(done = () => {}) {
  const set = { ...times(), bed: C.settings().bed };
  let steps = C.stepGoal();
  let every = C.breakEvery();
  const learns = isStudent();
  const places = study();
  const line = (art, name, ...right) => h('div', {}, pic(art), h('b', {}, name), right);
  const usual = ([key, art, name]) => [set[key], line(art, name, timeButton(set[key], (v) => { set[key] = v; if (learns) draw(); }, { label: name }))];
  const lesson = ([id]) => {
    const [art, name] = STUDY[id];
    const time = (n, label) => timeButton(places.hours[id][n], (v) => { places.hours[id] = places.hours[id].map((old, i) => (i === n ? v : old)); draw(); }, { label: `${name} ${label}` });
    return [places.hours[id][0], line(art, name, h('span', { class: 'study-span' }, time(0, 'starts'), 'to', time(1, 'ends')))];
  };
  const day = h('div', { class: 'day-rows' });
  // A student has the places of study instead of work, and every line stands where its time is.
  const draw = () => {
    if (!learns) { day.replaceChildren(...DAY.map((row) => usual(row)[1])); return; }
    const rows = [...DAY.filter(([key]) => !['from', 'to', 'bed'].includes(key)).map(usual), ...studyDay(places).map(lesson)];
    // A workout without a time stands right after waking up.
    day.replaceChildren(...rows.sort(([a], [b]) => (a || set.wake).localeCompare(b || set.wake)).map(([, row]) => row), usual(DAY.at(-1))[1]);
  };
  const where = h('div', { class: 'tiles study' }, Object.entries(STUDY).map(([id, [art, name]]) => {
    const node = tile(places.on.includes(id), () => { const on = !places.on.includes(id); places.on = on ? [...places.on, id] : places.on.filter((x) => x !== id); node.classList.toggle('on', on); node.setAttribute('aria-pressed', String(on)); draw(); }, pic(art), name);
    return node;
  }));
  draw();
  sheet('My day', ({ close }) => [
    learns && h('div', { class: 'stack study-part' }, h('h2', { class: 'title' }, 'Where do you study?'), where),
    h('div', { class: 'card day-times' }, day,
      h('div', {}, pic('water'), h('b', {}, 'Water and washroom break every'), stepper(every, (v) => { every = v; }, { min: 30, max: 240, step: 30, label: 'Time between breaks', text: hours })),
      h('div', {}, pic('👟'), h('b', {}, 'Steps'), stepper(steps, (v) => { steps = v; }, { min: 2000, max: 20000, step: 500, label: 'Steps a day', text: (v) => v.toLocaleString('en-IN') }))),
    button('Save', () => {
      const { bed, ...rest } = set;
      // Only the workout may stay open, not everyone has a fixed time.
      if ([bed, rest.wake, rest.breakfast, rest.lunch, rest.dinner, rest.from, rest.to].some((x) => !/^\d\d:\d\d$/.test(x))) { toast('Please fill in the times'); return; }
      const wrong = learns && studyDay(places).find(([, from, to]) => !isTime(from) || !isTime(to) || from >= to);
      if (wrong) { toast(`${STUDY[wrong[0]][1]}: the end must come after the start`); return; }
      if (learns) saveStudy(places);
      C.saveSettings({ bed, times: rest, every });
      if (steps !== C.stepGoal()) T.saveProfile({ stepGoal: steps });
      close();
      done();
    }, { kind: 'primary wide tall', icon: 'check' })], { full: true, color: 'slim' });
}
const onHome = () => sheet(`Messages from ${NAME}`, ({ close }) => [
  h('ol', { class: 'how' }, h('li', {}, pic('📤'), 'Press Share in Safari'), h('li', {}, pic('📱'), 'Choose "Add to Home Screen"'), h('li', {}, pic('💚'), 'Open the app from there')),
  button('Okay', close, { kind: 'primary wide tall' })]);
// Asks the browser first, because it only listens right after a press.
export async function turnOn(done = () => {}) {
  if (!able()) { onHome(); return; }
  if (await Notification.requestPermission() !== 'granted') { toast('Your browser does not allow it. You can change that in its settings.'); done(); return; }
  const finish = async () => { try { await connect(); await hello(); } catch { toast('This did not work. Please check the internet and try again.'); } done(); };
  if (C.settings().times) finish(); else { openTimes(finish); }
}
// A reminder was saved. It can only come to a locked phone when messages are on here, so they are switched on with it.
export async function ringHere() {
  if (!canBells() || bellsOn()) return;
  if (!able()) { onHome(); return; }
  if (await Notification.requestPermission() !== 'granted') { toast('Notifications are blocked. Allow them for this app in the settings of your phone.'); return; }
  try { C.saveSettings({ allow: { ...allow(), important: true } }); await connect(); T.ui.draw(); } catch { toast('This did not work. Please check the internet and try again.'); }
}
// Asks for the two things by name. Care only comes with a clear yes.
export const CARDS = { important: ['⭐', 'Important reminders'], care: ['💗', 'Personal care'] };
function invite() {
  keep({ askedCare: (mine().askedCare || 0) + 1, askedAt: Date.now() });
  sheet('Can I be your care taker?', ({ close }) => {
    const yes = (care) => () => { close(); C.saveSettings({ allow: { important: true, care } }); if (bellsOn()) T.ui.draw(); else turnOn(() => T.ui.draw()); };
    const card = (key, ...arts) => h('div', { class: 'card may' }, pic(CARDS[key][0]), h('b', {}, CARDS[key][1]), h('span', { class: 'arts' }, arts.map((a) => pic(a))));
    return [h('div', { class: 'ask-chintu' }, living('love')), card('important', '💪', '💊', '🔔'), card('care', '🥗', 'water', '💼', '🌙'),
      button('Yes, take care of me', yes(true), { kind: 'primary wide tall' }), button('Only important reminders', yes(false), { kind: 'wide tall' }), button('Not now', close, { kind: 'text wide' })];
  });
}
// Asked once, and once more after a week. After that it waits on his page.
export function maybeInvite() {
  const { askedCare = 0, askedAt = 0 } = mine();
  if (!canBells() || (bellsOn() && C.settings().allow) || T.ui.page !== 'today' || askedCare >= 2 || (askedCare && Date.now() - askedAt < 7 * 864e5) || window.Notification?.permission === 'denied') return;
  setTimeout(() => { if (T.ui.page === 'today' && Cloud.person() && T.profile() && !document.querySelector('dialog[open]') && !((mine().askedCare || 0) > askedCare)) invite(); }, 2500);
}
export function startBells() {
  S.onChange(() => later());
  setTimeout(() => { if (bellsOn()) connect().catch(() => {}); }, 6000); // the address of a device can change
  navigator.serviceWorker?.addEventListener('message', (event) => { if (event.data?.go) T.ui.go(event.data.go); else if (event.data?.ask) openAsk(event.data.ask); else if (event.data?.answered) takeAnswers(); else answerRing(event); });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') takeAnswers(); else if (soon) write(); }); // a change is saved before the app closes
  addEventListener('online', () => later(1000));
  setTimeout(takeAnswers, 2500);
}
