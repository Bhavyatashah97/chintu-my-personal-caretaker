// "Complete app setup" in Settings: pick your phone, then four short steps for exactly that phone.
// "Pixel, Moto, other" is plain Android, so it also fits brands that are not listed.
// The menu names were checked in December 2026. They can differ a little from one model to the next.
import { h, button, sheet, icon, pic } from './ui.js';
import { bellsOn, canBells, tryNow, turnOn } from './bells.js';
import { android, openVoice, speak } from './voice.js';

const APP = 'In Shape Daily';
const SOUND = 'sounds/chintu.mp3';
const KEY = 'inshapedaily-setup';
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keep = (more) => { try { localStorage.setItem(KEY, JSON.stringify({ ...kept(), ...more })); } catch { /* private window */ } };

// The browser offers the real install window once, soon after the start. It is kept for the button here.
let offer = null;
let repaint = () => {};
globalThis.addEventListener?.('beforeinstallprompt', (event) => { event.preventDefault(); offer = event; repaint(); });
globalThis.addEventListener?.('appinstalled', () => { offer = null; repaint(); });
const installed = () => !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;

// ---------- the phones ----------
// A line is [picture, text], and the text can hold a way through the menus: way('Settings', 'Apps').
const way = (...names) => ({ way: names });
const INFO = ['Hold the app icon', 'App info'];
const chrome = ['🔁', 'Do the same for Chrome. It brings the messages.'];
const getSound = { get: true };
const toFolder = (app) => ['🧺', `In ${app}, move "Chintu" from Downloads to this folder`, way('Internal storage', 'Notifications')];
const INSTALL = [['📱', 'Open this app in Chrome, then press ⋮ at the top'], ['📥', 'Choose', way('Add to home screen', 'Install')], ['👍', 'Open it from your home screen']];
const ALLOW = [['🔔', 'Switch it on, and press Allow', way('More', 'Settings', 'Messages', 'Important reminders')], ['💡', 'No question came? Switch it on here', way(...INFO, 'Notifications')]];
const OPPO = {
  voice: [getSound, ['🔊', 'Pick it for this app', way(...INFO, 'Manage notifications', 'General', 'Ringtone', 'Select from files', 'Chintu')]],
  battery: [['⚡', 'Switch on "Allow background activity"', way(...INFO, 'Battery usage')], ['🔔', 'Switch on "Allow auto launch" on the same page'], chrome],
};
const PHONES = {
  samsung: { name: 'Samsung', color: '#3d6bff',
    voice: [getSound, toFolder('My Files'), ['💡', 'Switch on "Manage notification categories for each app"', way('Settings', 'Notifications', 'Advanced settings')], ['🔊', 'Pick it for this app', way(...INFO, 'Notifications', 'Notification categories', 'General', 'Sound', 'Chintu')]],
    battery: [['⚡', 'Choose Unrestricted', way(...INFO, 'Battery', 'Unrestricted')], chrome] },
  xiaomi: { name: 'Xiaomi, Redmi', color: '#ff7a1a',
    voice: [getSound, ['🔊', 'Pick it for this app', way('Settings', 'Notifications & status bar', 'App notifications', APP, 'General', 'Sound')], ['📌', 'Then', way('Choose local ringtone', 'File Manager', 'Chintu')]],
    battery: [['⚡', 'Choose No restrictions', way(...INFO, 'Battery saver', 'No restrictions')], ['🔔', 'Switch on Autostart for this app', way('Settings', 'Apps', 'Permissions', 'Autostart')], chrome] },
  vivo: { name: 'Vivo, iQOO', color: '#5a5cf0',
    voice: [getSound, toFolder('Files'), ['🔊', 'Pick it for this app', way(...INFO, 'Notifications', 'General', 'Sound', 'Chintu')]],
    battery: [['⚡', 'Allow this app', way('Settings', 'Battery', 'Background power consumption management', APP)], ['🔔', 'Search "Autostart" in Settings and switch it on for this app', way('Settings', 'Autostart', APP)], chrome] },
  oppo: { name: 'Oppo, Realme', color: '#12a150', ...OPPO },
  oneplus: { name: 'OnePlus', color: '#e5304b', ...OPPO },
  pixel: { name: 'Pixel, Moto, other', color: '#0f9fb5',
    voice: [getSound, ['🔊', 'Pick it for this app', way(...INFO, 'Notifications', 'General', 'Sound', 'My Sounds', '+', 'Chintu')]],
    battery: [['⚡', 'Press the words "Allow background usage"', way(...INFO, 'App battery usage', 'Allow background usage', 'Unrestricted')], chrome] },
  iphone: { name: 'iPhone', color: '#6b7280',
    install: [['📱', 'Open this app in Safari'], ['📤', 'Press ⋯ or the Share button', way('Share', 'Add to Home Screen')], ['👍', 'Leave "Open as Web App" on and press Add'], ['🏠', 'Open it from your Home Screen']],
    allow: [['🔔', 'Switch it on, and press Allow', way('More', 'Settings', 'Messages', 'Important reminders')], ['💡', 'No question came? Switch it on here', way('Settings', 'Notifications', APP)]],
    voice: [{ hear: true }, ['📱', 'You hear Chintu when the app is open'], ['🔔', 'When it is closed, iPhone plays its own sound. Apple does not let us change that.']],
    battery: [['👍', 'Nothing to change on iPhone'], ['🌙', 'A Focus like Do Not Disturb keeps messages quiet', way('Settings', 'Focus')]] },
  laptop: { name: 'Laptop', color: '#8a5cf6', art: '💻',
    install: [['💻', 'Open this app in Chrome, then press ⋮ at the top'], ['📥', 'Choose', way('Cast, save and share', 'Install page as app')]],
    allow: [['🔔', 'Switch it on, and press Allow', way('More', 'Settings', 'Messages', 'Important reminders')], ['💡', 'Nothing comes on Windows? Switch on Chrome here', way('Settings', 'System', 'Notifications')]],
    voice: [{ hear: true }, ['💻', 'You hear Chintu when the app is open. There is nothing to pick.']],
    batteryName: 'Keep messages coming', battery: [['⚡', 'In Chrome, switch on "Continue running background apps when Google Chrome is closed"', way('⋮', 'Settings', 'System')]] },
};
const STEPS = [['install', '📱', 'Install the app'], ['allow', '🔔', 'Allow messages'], ['voice', '🔊', "Get Chintu's voice"], ['battery', '⚡', 'Battery: no limits']];
const linesOf = (id, step) => PHONES[id][step] || { install: INSTALL, allow: ALLOW }[step];

// ---------- which phone is this? ----------
// A browser tells the model only when it is asked. A phone it does not know stays open, and the person picks.
const MODELS = [['samsung', /^(SM-|SAMSUNG|Galaxy)/i], ['xiaomi', /^(Redmi|Mi |POCO|Xiaomi|M\d{4}|2\d{3,}[A-Z0-9]+$)/i], ['vivo', /^(vivo|iQOO|V\d{4}|I\d{4})/i], ['oppo', /^(OPPO|realme|RMX|CPH)/i], ['oneplus', /^(OnePlus|(LE|KB|NE|IN|HD|AC|DN|DE|GM)\d{4})/i], ['pixel', /^(Pixel|moto|XT\d{4})/i]];
export const phoneOf = (model) => MODELS.find(([, test]) => test.test(model || ''))?.[0] || '';
async function thisPhone() {
  if (/iPhone|iPad/.test(navigator.userAgent)) return 'iphone';
  if (!android()) return 'laptop';
  try { return phoneOf((await navigator.userAgentData.getHighEntropyValues(['model'])).model); } catch { return ''; }
}
// Is the person holding the phone they picked? Only then the buttons can do the step here.
const isHere = (id) => (id === 'iphone' ? /iPhone|iPad/.test(navigator.userAgent) : id === 'laptop' ? !android() && !/iPhone|iPad/.test(navigator.userAgent) : android());

// ---------- the page ----------
const trail = (names) => h('span', { class: 'setup-way' }, names.map((name, i) => [i > 0 && icon('right'), h('b', {}, name)]));
const artOf = (phone) => (phone.art ? pic(phone.art) : h('i', { class: 'mini-phone', style: `--c:${phone.color}`, 'aria-hidden': 'true' }));

function line(what) {
  if (what.get) return h('li', {}, pic('📥'), h('div', { class: 'grow line-act' }, h('span', {}, "Save Chintu's sound on the phone"), h('span', { class: 'line-btns' },
    h('a', { class: 'btn primary small', href: SOUND, download: 'Chintu.mp3' }, icon('download'), h('span', {}, 'Get the sound')), button('Hear it', speak, { kind: 'small', icon: 'play' }))));
  if (what.hear) return h('li', {}, pic('🎶'), h('div', { class: 'grow line-act' }, h('span', { class: 'line-btns' }, button('Hear it', speak, { kind: 'primary small', icon: 'play' }))));
  const [art, text, path] = what;
  return h('li', {}, pic(art), h('div', { class: 'grow' }, h('span', {}, text), path && trail(path.way)));
}

export function openAppSetup() {
  let id = kept().phone || '';
  let open = '';
  // Two steps the app can see for itself. The other two are ticked by the person.
  const isDone = (step) => (isHere(id) && ((step === 'install' && installed()) || (step === 'allow' && bellsOn()))) || !!kept().done?.[id]?.includes(step);
  const mark = (step, on) => { const done = kept().done || {}; const list = (done[id] || []).filter((x) => x !== step); keep({ done: { ...done, [id]: on ? [...list, step] : list } }); };
  const firstOpen = () => STEPS.find(([step]) => !isDone(step))?.[0] || '';
  const choose = (next) => { id = next; keep({ phone: id }); open = firstOpen(); };

  const box = sheet('Complete app setup', ({ redraw }) => {
    const pick = h('div', { class: 'phones', role: 'group', 'aria-label': 'Which phone do you have?' }, Object.entries(PHONES).map(([key, phone]) =>
      h('button', { type: 'button', class: `phone-pick ${key === id ? 'on' : ''}`, 'aria-pressed': String(key === id), onclick: () => { choose(key); redraw(); } }, artOf(phone), h('b', {}, phone.name))));
    if (!id) return [h('h3', { class: 'setup-ask' }, 'Which phone do you have?'), pick];
    const now = PHONES[id];
    const here = isHere(id);
    const act = {
      install: here && offer && !installed() && button('Install now', async () => { const it = offer; offer = null; await it.prompt(); redraw(); }, { kind: 'primary wide tall', icon: 'download' }),
      allow: here && canBells() && !bellsOn() && button('Turn on messages', () => turnOn(redraw), { kind: 'primary wide tall', icon: 'bell' }),
    };
    const card = ([step, art, title], i) => {
      const done = isDone(step);
      const on = open === step;
      return h('section', { class: `card setup-step ${done ? 'done' : ''} ${on ? 'open' : ''}` },
        h('button', { type: 'button', class: 'setup-head', 'aria-expanded': String(on), onclick: () => { open = on ? '' : step; redraw(); } },
          h('span', { class: 'setup-no' }, done ? icon('check') : String(i + 1)), pic(art), h('b', { class: 'grow' }, (step === 'battery' && now.batteryName) || title), h('i', { class: 'fold-sign', 'aria-hidden': 'true' }, icon('down'))),
        on && h('div', { class: 'setup-in' }, act[step], h('ol', { class: 'setup-lines' }, linesOf(id, step).map(line)),
          step === 'voice' && here && canBells() && button('Test it', () => openVoice(tryNow), { kind: 'wide', icon: 'bell' }),
          !done && button('Done', () => { mark(step, true); open = firstOpen(); redraw(); }, { kind: 'primary wide', icon: 'check' }),
          done && kept().done?.[id]?.includes(step) && button('Not done yet', () => { mark(step, false); redraw(); }, { kind: 'text wide' })));
    };
    const count = STEPS.filter(([step]) => isDone(step)).length;
    return [h('h3', { class: 'setup-ask' }, 'Which phone do you have?'), pick,
      h('div', { class: 'setup-bar', role: 'img', 'aria-label': `${count} of ${STEPS.length} done` }, STEPS.map((_, i) => h('i', { class: i < count ? 'on' : '' }))),
      count === STEPS.length && h('p', { class: 'setup-all', role: 'status' }, pic('💚'), 'All set! Chintu can reach you now.'),
      h('div', { class: 'setup-steps' }, STEPS.map(card)),
      !['iphone', 'laptop'].includes(id) && h('p', { class: 'muted small center' }, 'A name looks different on your phone? Search for it in Settings.')];
  }, { full: true, color: 'slim', onclose: () => { repaint = () => {}; } });
  repaint = box.redraw;
  if (id) { open = firstOpen(); box.redraw(); } else thisPhone().then((found) => { if (found && !id) { choose(found); box.redraw(); } });
}
