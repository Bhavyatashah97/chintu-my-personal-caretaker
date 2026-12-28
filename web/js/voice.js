// Chintu's own sound: "Hello, hello! It's Chintu!" It belongs to his notifications only, so the person knows who writes.
// When the app is closed only the phone can play a sound, so the person downloads it once and picks it in the phone.
import { h, button, sheet, icon, pic } from './ui.js';

const FILE = 'sounds/chintu.mp3';
const KEY = 'inshapedaily-voice';
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
const setVoice = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private window */ } };

let sound;
// Gives back if it could be heard. A browser refuses it until the person has pressed something in the app.
export async function speak() {
  sound ||= new Audio(FILE);
  if (!sound.paused) return true;
  try { sound.currentTime = 0; await sound.play(); return true; } catch { return false; }
}
export const greet = () => (voiceOn() ? speak() : Promise.resolve(false));
export const android = () => /Android/.test(navigator.userAgent);
// A message arrives while the app is open: sw.js asks if the app says it itself. A phone always uses the sound picked there.
export async function answerRing(event) {
  if (event.data?.ring) event.ports[0]?.postMessage(!android() && await greet());
}

// Sends one message to this phone at once and says under the button what happened.
function testButton(test) {
  const said = h('p', { class: 'try-said', role: 'status' });
  return h('div', { class: 'try' }, button('Send a test message', async (e) => {
    const press = e.currentTarget;
    press.disabled = true;
    said.textContent = '';
    said.textContent = await test() || 'Sent! Look at your notifications.';
    press.disabled = false;
  }, { kind: 'primary wide tall', icon: 'send' }), said);
}

export function openVoice(test) {
  sheet('Sound', ({ redraw }) => [
    h('div', { class: 'card voice' }, h('button', { type: 'button', class: 'round', 'aria-label': 'Hear it', title: 'Hear it', onclick: speak }, icon('play', 'fill')),
      h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: voiceOn(), onchange: (e) => { setVoice(e.target.checked); redraw(); } }), h('span', {}, 'Hello, hello!'))),
    android() && [
      h('ol', { class: 'how' },
        h('li', {}, pic('📱'), h('a', { class: 'btn primary', href: FILE, download: 'Chintu.mp3' }, icon('download'), h('span', {}, 'Get it on my phone'))),
        h('li', {}, pic('🧺'), h('span', {}, 'In My Files, move ', h('b', {}, 'Chintu'), ' to the folder ', h('b', {}, 'Notifications'))),
        h('li', {}, pic('🔊'), h('span', {}, 'Hold the app icon, press ', h('b', {}, 'i'), ', Notifications, Notification categories, General, Sound, ', h('b', {}, 'Chintu')))),
    ],
    test && testButton(test),
  ]);
}
