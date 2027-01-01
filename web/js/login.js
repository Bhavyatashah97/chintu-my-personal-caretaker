// The login page, and the account in Settings.
import * as T from './state.js';
import * as C from './cloud.js';
import { h, button, pic, sheet, ask, toast } from './ui.js';
import { living } from './alive.js';
import { figure } from './figure.js';
import { NAME } from './helper.js';
import { stopBells } from './bells.js';

const G = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const DISHES = ['pohabowl', 'fruitbowl', 'jeerawater', 'palakpaneer'];

const openPrivacy = () => sheet('Your privacy', () => [h('div', { class: 'card rows privacy' }, [
  ['✏️', 'What is saved', 'Your name and email from Google, and all you write in the app: body, food, workouts, health, mood and period.'],
  ['💾', 'Where', 'Online in Google Firebase, and on your own device.'],
  ['🔒', 'Who can see it', 'Other people who use the app cannot see it. The person who runs the app takes care of the database and could open it.'],
  ['💌', `Messages from ${NAME}`, 'Only if you say yes. Some are written with Groq, a text service. It gets the topic, your goal, your workout and your glasses of water. It never gets your name, health, weight, period or your answers. For medicine only the time is sent, never its name. Your answers wait online until the app opens, then they go into your day.'],
  ['💌', `Talking to ${NAME}`, 'What you write in the chat goes to Groq or Google Gemini, a text service, together with what the app knows about you.'],
  ['📱', 'Visits', 'The website counts visits, with country and kind of device. It never sends your entries with that.'],
  ['🗑️', 'You can delete it', 'Open Settings, then My account, then Delete everything. It deletes all your entries.'],
].map(([art, title, text]) => h('div', { class: 'link' }, pic(art), h('span', { class: 'grow' }, h('b', {}, title), h('small', {}, text)))))]);

export function loginPage(root, done) {
  C.prepare().catch(() => {}); // ready before the button is pressed, so no browser stops the Google window
  const note = h('p', { class: 'login-note', role: 'alert' });
  const google = h('button', { type: 'button', class: 'google', onclick: async () => {
    google.disabled = true;
    note.textContent = '';
    try { await C.login(); done(); return; } catch (e) { note.textContent = C.problem(e); }
    google.disabled = false;
  } }, h('span', { 'aria-hidden': 'true', html: G }), 'Continue with Google');
  root.replaceChildren(h('main', { class: 'login' },
    h('b', { class: 'login-name' }, h('img', { src: 'icons/app-192.png', alt: '', width: 40, height: 40 }), 'In Shape Daily'),
    h('div', { class: 'login-art' }, DISHES.map((d) => pic(d)), living('hi')),
    h('div', { class: 'login-side' }, h('div', {}, h('h1', {}, 'Eat well. Move. Feel good.'), h('p', {}, `${NAME} is with you every day.`)),
      h('div', {}, google, note, h('p', { class: 'login-small' }, 'Your entries are saved online in your account. ', h('button', { type: 'button', onclick: openPrivacy }, 'Your privacy'))))));
}

const gone = () => { location.hash = ''; location.reload(); };
const removeAll = async () => { try { await C.removeEverything(); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); T.ui.page = 'today'; T.ui.draw(); scrollTo(0, 0); } catch (e) { toast(C.problem(e)); } };

// Without a login the entries are only on the own devices. The page is the same, so there is one place to delete them.
export function openAccount() {
  const who = C.person();
  const out = async (sure) => { try { await stopBells(); if (await C.logout(sure)) gone(); else ask('Some entries are not saved online yet. Log out anyway? They will be lost.', 'Log out', () => out(true)); } catch { toast('This did not work. Please try again.'); } };
  sheet('My account', () => [
    h('div', { class: 'account-top' }, figure('portrait', { still: true, label: '' }), living('hi')),
    h('div', { class: 'account-in' },
      h('div', { class: 'account-who' }, h('b', {}, who?.name || T.profile()?.name || 'Hello'), who?.email && h('span', {}, who.email)),
      who && !C.state.ok && h('p', { class: 'center muted', role: 'status' }, 'No connection right now. Your entries are safe on this device.'),
      who && button('Log out', () => out(false), { kind: 'wide tall', icon: 'leave' }),
      button('Delete everything', () => ask('Delete everything? It cannot come back.', 'Yes, delete', removeAll), { kind: 'danger wide tall', icon: 'trash' })),
  ], { full: true, color: 'account' });
}
