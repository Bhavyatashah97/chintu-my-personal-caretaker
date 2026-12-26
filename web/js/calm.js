// Comfort for hard days: warmth, slow breathing, soft yoga, rain and kind words. The games are in play.js.
import { h, icon, button, sheet, pic, ring, calm, stepBar } from './ui.js';
import { figure } from './figure.js';

// ---------- small hearts ----------
// A few hearts go up from the place that was touched
export function hearts(node, many = 7) {
  if (calm() || !node?.isConnected) return;
  const { left, top, width, height } = node.getBoundingClientRect();
  const layer = h('div', { class: 'party', 'aria-hidden': 'true' });
  for (let i = 0; i < many; i++) {
    const size = 16 + ((i * 7) % 14);
    const side = ((i * 53) % 90) - 45;
    const bit = h('span', { class: 'heart', style: `left:${left + width / 2}px;top:${top + height / 2}px;width:${size}px;height:${size}px` }, pic('💗'));
    layer.append(bit);
    bit.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${side * 0.7}px), -60px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(calc(-50% + ${side}px), -${130 + ((i * 31) % 70)}px) rotate(${side / 2}deg)`, opacity: 0 }], { duration: 1300 + ((i * 97) % 600), delay: i * 60, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
  }
  (node.closest('dialog') || document.body).append(layer);
  setTimeout(() => layer.remove(), 2600);
}

// ---------- rain ----------
// The sound is made here, so there is no sound file to load.
let rain = null;
export const raining = () => !!rain;
export function rainSound(ctx) {
  const { sampleRate: rate } = ctx;
  const sound = ctx.createBuffer(2, rate * 5, rate);
  for (let side = 0; side < 2; side++) {
    const d = sound.getChannelData(side);
    let [a, b, c] = [0, 0, 0];
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = 0.997 * a + 0.03 * w; b = 0.96 * b + 0.09 * w; c = 0.6 * c + 0.2 * w; d[i] = (a + b + c) * 0.5; }
    for (let n = 0; n < 260; n++) { // drops
      const at = Math.floor(Math.random() * (d.length - rate / 10)); const tone = 1100 + Math.random() * 2600; const loud = 0.05 + Math.random() ** 3 * 0.3;
      for (let i = 0; i < rate / 25; i++) d[at + i] += Math.sin((i / rate) * tone * 6.283) * loud * Math.exp(-i / (rate / 160));
    }
  }
  const from = ctx.createBufferSource(); from.buffer = sound; from.loop = true;
  const high = ctx.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 220;
  const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5200;
  const loud = ctx.createGain(); loud.gain.value = 0;
  from.connect(high).connect(low).connect(loud).connect(ctx.destination);
  loud.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.5);
  from.start();
  return loud;
}
export function toggleRain() {
  if (rain) {
    const { ctx, loud } = rain;
    rain = null;
    loud.gain.cancelScheduledValues(ctx.currentTime);
    loud.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    setTimeout(() => ctx.close(), 1300);
  } else {
    const Sound = window.AudioContext || window.webkitAudioContext;
    if (!Sound) return;
    const ctx = new Sound();
    rain = { ctx, loud: rainSound(ctx) };
  }
  document.querySelectorAll('.rain').forEach(showRain);
}
const showRain = (node) => { node.classList.toggle('on', raining()); node.setAttribute('aria-pressed', String(raining())); };
export const rainButton = () => { const b = button('Rain', toggleRain, { kind: 'small rain' }); b.prepend(pic('🌧️', 'xs')); showRain(b); return b; };

// ---------- a soft session ----------
const pose = (id, title, text) => ({ id, title, text, secs: 40 });
const PLAN = {
  warm: [{ title: 'Something warm', text: 'Wrap it in a towel and hold it on your belly.' }],
  breathe: [{ title: 'Breathe with me', text: 'Follow the ball', secs: 60 }],
  yoga: [pose('childpose', 'Child pose', 'Let your belly rest on your legs'), pose('catcow', 'Cat and cow', 'Up and down, with your breath'), pose('kneeschest', 'Knees to chest', 'Hug your legs and rock a little'), pose('seatside', 'Side stretch', 'Slowly to both sides'), pose('legsup', 'Legs on a chair', 'Do nothing. Just rest')],
};
const ball = () => h('div', { class: 'lungs' }, h('i', {}), h('i', {}), h('i', {}), calm() ? h('span', {}, 'In for 4, out for 6') : [h('span', { class: 'in' }, 'Breathe in'), h('span', { class: 'out' }, 'Breathe out')]);
const clockText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function openCalm(kinds) {
  const list = kinds.flatMap((k) => PLAN[k]);
  let at = 0;
  let timer;
  sheet('', ({ redraw, close }) => {
    clearInterval(timer);
    const step = list[at];
    if (!step) {
      const end = h('div', { class: 'well' }, pic('💗', 'xxl'), h('h2', { class: 'title' }, 'You did so well'), h('p', { class: 'muted' }, 'Rest a little now.'));
      setTimeout(() => hearts(end.firstChild, 12), 250);
      return [end, h('div', { class: 'foot' }, button('Done', close, { kind: 'rose wide tall', icon: 'check' }))];
    }
    const next = () => { at++; redraw(); };
    let left = step.secs;
    let clock = null;
    if (step.secs) {
      const text = h('strong', {}, clockText(left));
      clock = ring('calm', 1, { size: 96, wide: 8, class: 'ring dial', label: 'Time left', stops: ['#ff7fa6', '#b57bff'], inside: text });
      const fill = clock.querySelector('.ring-fill');
      const all = Number(fill.getAttribute('r')) * Math.PI * 2;
      const show = () => { text.textContent = clockText(left); fill.style.opacity = 1; fill.setAttribute('stroke-dasharray', `${(left / step.secs) * all} ${all}`); };
      setTimeout(show, 0);
      timer = setInterval(() => { if (!clock.isConnected) { clearInterval(timer); return; } if (document.hidden) return; left--; show(); if (left <= 0) { navigator.vibrate?.(120); next(); } }, 1000);
    }
    const art = step.id ? figure(step.id, { label: step.title }) : step.secs ? ball() : pic('bottle');
    return [list.length > 1 && stepBar(at + 1, list.length), h('div', { class: `soft-stage ${step.id ? '' : 'plain'}` }, art), h('div', { class: 'soft-text', role: 'status' }, h('h2', { class: 'title' }, step.title), h('p', {}, step.text)), clock,
      h('div', { class: 'foot row pair' }, at > 0 && button('Back', () => { at--; redraw(); }), button(at < list.length - 1 ? 'Next' : 'Finish', next, { kind: 'rose tall', after: at < list.length - 1 ? 'next' : '' }))];
  }, { full: true, color: 'slim soft', right: rainButton(), onclose: () => clearInterval(timer) });
}

function openWarm() {
  const line = (art, text) => h('div', { class: 'line' }, pic(art), h('b', { class: 'grow' }, text));
  sheet('Something warm', ({ close }) => [h('div', { class: 'center' }, pic('bottle', 'xxl')),
    h('div', { class: 'lines' }, line('🌡️', 'Warm water, not boiling'), line('🧣', 'Wrap it in a towel'), line('🤲', 'Hold it on your belly or back'), line('🛁', 'No bottle? A warm bath helps too')),
    button('Okay', close, { kind: 'rose wide tall' })], { color: 'soft' });
}

// ---------- the tiles and the small buttons ----------
export const COMFORT = {
  yoga: ['Gentle yoga', () => figure('childpose', { still: true, label: '' }), () => openCalm(['yoga'])],
  breathe: ['Breathe with me', () => h('span', { class: 'rose-ball' }), () => openCalm(['breathe'])],
  warm: ['Something warm', () => pic('bottle'), openWarm],
  rain: ['Rain sound', () => pic('🌧️'), toggleRain],
};
const comfort = (id, kind, art, ...more) => {
  const b = h('button', { type: 'button', class: `${kind} ${id}`, onclick: COMFORT[id][2] }, art, h('b', {}, COMFORT[id][0]), more);
  if (id === 'rain') showRain(b);
  return b;
};
export const comfortTile = (id) => comfort(id, 'tile comfort', COMFORT[id][1](), id === 'rain' && h('span', { class: 'drops', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})));
export const easeButton = (id) => comfort(id, 'ease', id === 'yoga' ? pic('🧘‍♀️') : COMFORT[id][1]());

// ---------- kind words ----------
const HARD = ['Your body is working hard today. Rest is part of the work.', 'You do not have to do everything today.', 'This pain will pass. You came through every one before.', 'It is okay to cancel. It is okay to sleep.', 'Crying is allowed. So is laughing at nothing.', 'You are not too much. Today is just heavy.', 'You are strong, also on the sofa.', 'Be as soft with yourself as you are with others.', 'Your mood is like weather. It will change.', 'Even if nobody sees how hard today is, it counts.', 'Warm drink, soft blanket, slow day. You earned it.', 'Say no today. You can say yes tomorrow.'];
const SOFT = ['Be as soft with yourself as you are with others.', 'Small steps count, on every kind of day.', 'You are doing better than you think.', 'Drink some water, and breathe out slowly.', 'Do one thing today only because you like it.', 'Your body carries you every day. Say thank you to it.', 'You do not need a reason to rest.', 'Good things grow slowly. So do you.'];
let step = 0;
export function kindNote(hard) {
  const list = hard ? HARD : SOFT;
  const text = h('b', {}, '');
  const show = () => { text.textContent = list[(new Date().getDate() + step) % list.length]; };
  show();
  return h('button', { type: 'button', class: 'card kind-note', 'aria-label': `${text.textContent} Tap for another one`, onclick: (e) => { step++; show(); if (!calm()) text.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); hearts(e.currentTarget.querySelector('.pic'), 5); } }, pic('💌'), h('span', { class: 'grow' }, text), h('span', { class: 'go' }, icon('swap')));
}
