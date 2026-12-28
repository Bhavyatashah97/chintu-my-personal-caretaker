// Steps: counted by the phone while this page is open, worked out from the distance and time of a walk, or written down.
import * as S from './store.js';
import * as T from './state.js';
import { stepGoal } from './caring.js';
import { strideKm, walkOf } from './health.js';
import { CARDIO_BY_ID } from './exercises.js';
import { h, button, sheet, numberInput, nice, count, ring, party, pop, showBad, toast } from './ui.js';

const MOST = 100000;
export const stepsOn = (day = S.today()) => S.get(`steps:${day}`)?.n || 0;
const write = (n, day = S.today()) => S.put('steps', { n: Math.min(MOST, Math.max(0, Math.round(n))) }, { id: `steps:${day}`, day });
export const addSteps = (n) => write(stepsOn() + n);
const kmOf = (n) => n * strideKm(T.profile().height);
const km = (n) => kmOf(n).toFixed(1);
export const walkNow = (way) => walkOf(way, T.profile().height, T.weightNow());
// A walk goes into the steps and into the exercise of the day, so its calories count.
const keepWalk = (w, steps, day = S.today()) => S.put('workout', { name: w.run ? 'Running' : 'Walking', icon: CARDIO_BY_ID[w.run ? 'run' : 'walk'].icon, mins: w.mins, km: w.km, steps, kcal: w.kcal, plan: false, items: [{ id: w.run ? 'run' : 'walk', mins: w.mins }] }, { day });
export function logWalk(way, day = S.today()) {
  const w = walkNow(way);
  if (!w) return null;
  S.together(() => { write(stepsOn(day) + w.steps, day); keepWalk(w, w.steps, day); });
  return w;
}
// Since when the phone could not count, because its screen went off or another app was in front
const GAP = 'inshapedaily-stepgap';
const gapFrom = () => { try { return Number(localStorage.getItem(GAP)) || 0; } catch { return 0; } };
const setGap = (at) => { try { if (at) localStorage.setItem(GAP, String(at)); else localStorage.removeItem(GAP); } catch { /* private window */ } };
const gapMins = () => { const mins = gapFrom() ? Math.round((Date.now() - gapFrom()) / 60000) : 0; return mins >= 2 && mins <= 360 ? mins : 0; };

// Finds steps in the movement of the phone. Each step is one small push up, 0.27 to 2 seconds after the one before.
// It starts to count at the sixth step in a row, so lifting or shaking the phone once adds nothing.
export function stepFinder() {
  let slow = null; let fast = 0; let peak = 0; let before = 0; let last = -1e9; let ready = true; let row = 0; let gap = 0;
  return (ms, x, y, z) => {
    const m = Math.hypot(x, y, z);
    if (slow === null || ms - before > 1000) { slow = m; fast = m; before = ms; row = 0; peak = 0; return 0; }
    const dt = Math.max(0, ms - before) / 1000;
    before = ms;
    slow += (m - slow) * Math.min(1, dt / 0.9);
    fast += (m - fast) * Math.min(1, dt / 0.07);
    const push = fast - slow;
    peak = Math.max(push, peak * (1 - Math.min(1, dt / 2.5)));
    if (push < peak * 0.1) ready = true;
    if (!ready || push < Math.max(0.55, peak * 0.45) || ms - last < 270) return 0;
    ready = false;
    const now = ms - last;
    last = ms;
    // A walk is even: a step takes about as long as the one before.
    row = now < 2000 && (!gap || (now < gap * 1.9 && now > gap / 1.9)) ? row + 1 : 1;
    gap = now < 2000 ? now : 0;
    return row === 6 ? 6 : row > 6 ? 1 : 0;
  };
}

export function openSteps() {
  let on = false;
  let fresh = 0; // counted and not saved yet
  let felt = false;
  let find = null;
  let lock = null;
  let typed = null;
  let began = 0; // this round of counting: since when, and its steps
  let round = 0;
  const missed = gapMins(); // the phone was off in the last round
  setGap(0);
  const walk = { km: null, mins: missed || null, missed };
  let box = null;
  const goal = stepGoal();
  const save = () => { if (!fresh) return; const n = fresh; fresh = 0; addSteps(n); };
  const face = h('div', { class: 'steps-ring' });
  const show = () => {
    const n = stepsOn() + fresh;
    face.replaceChildren(ring('steps-ring', n / goal, { size: 200, wide: 18, label: `${nice(n)} of ${nice(goal)} steps`, inside: [count('steps-n', n), h('span', {}, `of ${nice(goal)}`), h('span', {}, `${km(n)} km${n ? `, ${nice(walkNow({ km: kmOf(n) })?.kcal || 0)} cal` : ''}`)] }));
  };
  const move = (event) => {
    const a = event.accelerationIncludingGravity;
    if (!on || !a || a.x === null) return;
    felt = true;
    const n = find(event.timeStamp, a.x, a.y, a.z);
    if (!n) return;
    const was = stepsOn() + fresh;
    fresh += n;
    round += n;
    if (fresh >= 50) save();
    show();
    if (was < goal && was + n >= goal) party(face);
  };
  // The screen must stay on, a phone tells a website nothing when it is off.
  const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); if (!on) lock?.release(); } catch { lock = null; } };
  const seen = () => {
    if (!on) return;
    if (document.visibilityState !== 'visible') { save(); setGap(Date.now()); return; }
    const mins = gapMins();
    if (!mins) { setGap(0); awake(); return; }
    // The phone was off for a while: he asks how far it was.
    const until = gapFrom();
    stop(until);
    Object.assign(walk, { km: null, mins, missed: mins });
    box.redraw();
  };
  const stop = (until = Date.now()) => {
    if (on && round >= 300) { const w = walkNow({ km: kmOf(round), mins: Math.max(1, (until - began) / 60000) }); if (w) keepWalk(w, round); }
    round = 0; setGap(0); on = false; removeEventListener('devicemotion', move); document.removeEventListener('visibilitychange', seen); lock?.release?.(); lock = null; save();
  };
  const cannot = () => { stop(); box?.redraw(); toast('This device cannot count steps. Add them below.'); };
  const start = async () => {
    try { if (!globalThis.DeviceMotionEvent || (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== 'granted')) { cannot(); return; } } catch { cannot(); return; }
    if (!face.isConnected) return;
    on = true; felt = false; round = 0; began = Date.now(); walk.missed = 0; find = stepFinder();
    addEventListener('devicemotion', move);
    document.addEventListener('visibilitychange', seen);
    awake();
    box.redraw();
    setTimeout(() => { if (on && !felt) cannot(); }, 2500);
  };
  box = sheet('My steps', ({ redraw }) => {
    show();
    const sum = h('p', { class: 'center', role: 'status' });
    const work = () => { const w = walkNow(walk); sum.replaceChildren(w ? h('b', {}, `${nice(w.steps)} steps, ${nice(w.kcal)} cal`) : walk.km && walk.mins ? 'Please check the distance and the time.' : 'I count the steps and calories for you.'); };
    work();
    const add = () => {
      const was = stepsOn();
      if (!logWalk(walk)) { showBad(face.closest('dialog')); pop(sum); return; }
      Object.assign(walk, { km: null, mins: null, missed: 0 });
      redraw();
      if (was < goal && stepsOn() >= goal) party(face);
    };
    const box2 = (name, key, unit, limits) => h('label', { class: 'walk-num' }, h('span', {}, name), h('span', { class: 'row' }, numberInput(walk[key], (v) => { walk[key] = v; work(); }, { 'aria-label': name, limits }), h('small', {}, unit)));
    const walked = h('section', { class: `card ${walk.missed ? 'heed' : ''}` }, h('h2', {}, walk.missed ? 'How far did you walk?' : 'I walked'), walk.missed > 0 && h('p', {}, `Your phone was off for ${walk.missed} minutes, so I could not count.`),
      h('div', { class: 'walk-nums' }, box2('Distance', 'km', 'km', [0.1, 100, 2, 'km']), box2('Time', 'mins', 'min', [1, 1200, 0, 'min'])), sum, button('Add my walk', add, { kind: 'wide', icon: 'plus' }));
    return [face,
      on ? [button('Stop', () => { stop(); redraw(); }, { kind: 'wide tall', icon: 'x' }), h('p', { class: 'center' }, 'Walk now, with the screen on. If it goes off, I ask you the distance.')]
        : [walk.missed > 0 && walked, button('Count my steps', start, { kind: 'primary wide tall', icon: 'steps' }),
          !walk.missed && walked,
          h('section', { class: 'card' }, h('h2', {}, 'Number from my phone or watch'), h('div', { class: 'row' }, h('span', { class: 'grow' }, numberInput(typed, (v) => { typed = v; }, { 'aria-label': 'Steps today', placeholder: String(stepsOn() || goal), limits: [0, MOST, 0, 'steps'] })),
            button('Save', () => { if (typed === null) { showBad(face.closest('dialog')); return; } write(typed); typed = null; redraw(); }, { kind: 'primary', icon: 'check' })))]];
  }, { full: true, color: 'slim', onclose: stop });
}
