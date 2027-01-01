// More: the health tools and the person's choices. And the settings of the app.
import { GOALS } from './goals.js';
import * as S from './store.js';
import * as T from './state.js';
import { NAME } from './helper.js';
import { h, icon, button, sheet, toast, field, band, page, linkRow, pickRow, pic, helper, badge, lastSheet, fold, isWide, showBad } from './ui.js';
import * as Progress from './progress.js';
import { STEPS, draft, save } from './setup.js';
import { EXERCISE, CARDIO_BY_ID } from './exercises.js';
import { LOOKS, choice, setLook, preview, lookFor } from './theme.js';
import { figure } from './figure.js';
import { openAvoid } from './avoid.js';
import { openChintu } from './dock.js';
import { openCaring } from './careacts.js';
import { person } from './cloud.js';
import { openAccount } from './login.js';
import { canBells, openTimes, tryNow } from './bells.js';
import { openVoice } from './voice.js';
import { openAppSetup } from './appsetup.js';
import { isStill, living, setStill } from './alive.js';

// Opens one or more of the first questions again.
export function editStep(ids, done = () => {}) {
  ids = [ids].flat();
  const d = draft();
  const was = T.profile().job;
  const has = (...list) => list.some((id) => ids.includes(id));
  sheet(STEPS[ids[0]].title, ({ redraw, close }) => {
    const error = h('p', { class: 'error center', role: 'alert' });
    return [ids.map((id, i) => [i > 0 && h('h2', { class: 'title' }, STEPS[id].title), STEPS[id].show(d, redraw)]), h('div', { class: 'foot stack' }, error, button('Save', () => {
      // Somebody who is a student now has another day.
      const then = () => (d.job === 'student' && was !== 'student' ? openTimes() : done());
      const problem = ids.map((id) => STEPS[id].done(d)).find(Boolean);
      if (problem) { error.textContent = problem; showBad(lastSheet()); return; }
      // The goal weight does not fit the new body any more: it is asked again.
      if (has('you', 'body') && STEPS.goal.done(d)) { d.goalWeight = null; save(d); close(); editStep('goal', then); return; }
      if (has('diet') && STEPS.likes.done(d)) { save(d); close(); editStep('likes'); return; }
      save(d);
      close();
      then();
    }, { kind: 'primary wide tall', icon: 'check' }))];
  }, { full: true, color: 'slim', hint: ids.length > 1 ? '' : STEPS[ids[0]].ask });
}

function openHidden() {
  sheet('Exercises I do not want', ({ redraw }) => {
    const p = T.profile();
    const list = p.move.skip.filter((id) => EXERCISE[id] || CARDIO_BY_ID[id]);
    if (!list.length) return [h('div', { class: 'center' }, pic('👍', 'xl')), h('p', { class: 'muted center' }, 'Nothing here. Open an exercise and press "I do not want this" to add it.')];
    return h('ul', { class: 'list' }, list.map((id) => h('li', {}, h('span', { class: 'grow' }, (EXERCISE[id] || CARDIO_BY_ID[id]).name), button('Allow again', () => { T.saveProfile({ move: { ...p.move, skip: p.move.skip.filter((x) => x !== id) } }); redraw(); }, { kind: 'small' }))));
  });
}

function openLook(done) {
  const day = S.today();
  sheet('Colours', ({ redraw }) => {
    const now = choice();
    const pick = (next) => { setLook(next, day); redraw(); T.ui.draw(); };
    const tile = (id) => h('button', { type: 'button', class: `look ${now.season === id ? 'on' : ''}`, 'aria-pressed': String(now.season === id), onclick: () => pick({ season: id }) }, h('span', { html: preview(id) }), h('b', {}, LOOKS[id].name));
    const mode = (id, name, art) => h('button', { type: 'button', class: `look mode ${now.mode === id ? 'on' : ''}`, 'aria-pressed': String(now.mode === id), onclick: () => pick({ mode: id }) }, art, h('b', {}, name));
    const mini = (kind) => h('span', { class: `mini-app ${kind}` }, h('i', {}), h('i', {}), h('i', {}));
    return [h('div', { class: 'looks modes' }, mode('light', 'Light', mini('light')), mode('dark', 'Dark', mini('dark')), mode('season', 'Festival', h('span', { html: preview(lookFor(day)) }))),
      now.mode === 'season' && [pickRow({ on: now.season === 'auto', art: pic('📅'), title: 'Change by itself', hint: `Now: ${LOOKS[lookFor(day)].name}`, onclick: () => pick({ season: 'auto' }) }),
        ['Seasons', 'Festivals', 'National days'].map((g) => [h('h2', {}, g), h('div', { class: 'looks' }, Object.keys(LOOKS).filter((id) => LOOKS[id].group === g).map(tile))])]];
  }, { full: true, color: 'slim', onclose: done });
}

// Services that can answer other questions for the helper
const BRAINS = {
  '': ['Only my plan', `${NAME} answers from your own plan`, '📋'],
  ollama: ['Ollama', 'Free and private, on this laptop. Needs the Ollama app', '🦙'],
  gemini: ['Google Gemini', 'Free key: aistudio.google.com/apikey. Google may read what you send', '✨'],
  groq: ['Groq', 'Free key: console.groq.com/keys. Your question goes to Groq', '⚡'],
};
function openBrain() {
  const top = h('div', { class: 'ai-top' }, living('think'));
  const title = `Who answers for ${NAME}`;
  let form = null;
  const box = sheet(title, ({ redraw, close }) => {
    if (!form) return [top, h('p', { class: 'muted center' }, 'Loading…')];
    return [top, h('div', { class: 'choices' }, Object.entries(BRAINS).map(([id, [name, hint, art]]) => pickRow({ on: form.provider === id, art: pic(art), title: name, hint, onclick: () => { if (form.provider !== id) form = { provider: id, model: '', key: '', hasKey: false }; redraw(); } }))),
      ['gemini', 'groq'].includes(form.provider) && [field('Key', h('input', { type: 'password', autocomplete: 'off', placeholder: form.hasKey ? 'Saved. Type to change it' : 'Paste the key here', oninput: (e) => { form.key = e.target.value; } }), 'It is kept only on this laptop.'),
        h('div', { class: 'card' }, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: T.shares(), onchange: (e) => T.saveProfile({ shareWithAi: e.target.checked }) }), h('span', {}, 'Also send my weight, health, moods and period')))],
      form.provider && field('Model name', h('input', { type: 'text', value: form.model, placeholder: { ollama: 'llama3.1', gemini: 'gemini-flash-latest', groq: 'openai/gpt-oss-20b' }[form.provider], oninput: (e) => { form.model = e.target.value; } }), 'You can leave this empty.'),
      h('p', { class: 'muted small center' }, 'Period data is never sent. The answers can be wrong and do not replace a doctor.'),
      h('div', { class: 'foot' }, button('Save', async () => { try { await S.post('/api/ai', form); await S.hello(); close(); T.ui.draw(); } catch (e) { toast(e.message); } }, { kind: 'primary wide tall', icon: 'check' }))];
  }, { full: true, color: 'slim ai-sheet' });
  fetch('/api/ai').then((r) => r.json()).then((data) => { form = data; box.redraw(); }).catch(() => toast('Could not load'));
}

const colourName = () => { const look = choice(); return { light: 'Light', dark: 'Dark', season: look.season === 'auto' ? `Festival, now ${LOOKS[lookFor(S.today())].name}` : LOOKS[look.season].name }[look.mode]; };

// Goes up with every release, together with package.json and CACHE in sw.js.
const VERSION = '1.89.2';
// Everything about the app itself, in groups, like the settings of a phone.
export function openSettings() {
  sheet('Settings', ({ redraw }) => {
    const p = T.profile();
    const me = person();
    const group = (title, ...rows) => h('section', { class: 'set-group' }, h('h3', {}, title), h('div', { class: 'card rows' }, rows.flat()));
    const row = (art, color, title, value, act) => h('button', { type: 'button', class: 'link', onclick: act }, badge(art, color), h('b', { class: 'grow' }, title), value && h('small', { class: 'set-now' }, value), h('span', { class: 'go' }, icon('right')));
    const toggle = (art, color, title, on, act) => h('label', { class: 'link switch' }, badge(art, color), h('b', { class: 'grow' }, title), h('input', { type: 'checkbox', checked: on, onchange: (e) => { act(e.target.checked); redraw(); } }));
    return [
      h('button', { type: 'button', class: 'card me', onclick: () => openAccount() }, h('span', { class: 'portrait' }, figure('portrait', { still: true, label: '' })),
        h('span', { class: 'grow' }, h('b', { class: 'title' }, 'My account'), h('small', {}, me?.email || p.name || '')), h('span', { class: 'go' }, icon('right'))),
      group('Set up', row('📱', 'c-mint', 'Complete app setup', null, openAppSetup)),
      group('Look', row('🎨', 'c-lav', 'Colours', colourName(), () => openLook(redraw))),
      group('Reminders', row('💌', 'c-pnk', 'Messages', null, openCaring), row('🌅', 'c-yel', 'My day times', null, () => openTimes(redraw)), row('🔊', 'c-sky', 'Sound', null, () => openVoice(canBells() && tryNow))),
      group(NAME, toggle('helper', 'c-ai', 'Plays around', !isStill(), (on) => { setStill(!on); T.ui.draw(); }),
        (me || S.link.ai) && toggle('❤️', 'c-cor', 'Knows my weight, health and period', T.shares(), (on) => T.saveProfile({ shareWithAi: on })),
        S.link.laptop && row('💡', 'c-ai', 'Who answers', BRAINS[S.link.ai || '']?.[0], openBrain)),
      h('p', { class: 'version' }, `Version ${VERSION}`),
    ];
  }, { full: true, color: 'slim' });
}

export function settingsPage(go) {
  const p = T.profile();
  const group = (title, art, ...rows) => fold(`more:${title}`, { art, title, open: isWide(), class: 'rows' }, () => rows.flat());
  const count = (list, one = 'food') => (list?.length ? `${list.length} ${list.length === 1 ? one : `${one}s`}` : 'Nothing picked');
  const tool = (art, name, act) => h('button', { type: 'button', class: 'tile', onclick: act }, art, h('b', {}, name));
  return page(band('More', null, { right: null }),
    h('button', { type: 'button', class: 'card me', onclick: () => editStep(['you', 'body', 'active']) }, h('span', { class: 'portrait' }, figure('portrait', { still: true, label: '' })),
      h('span', { class: 'grow' }, h('b', { class: 'title' }, p.name || 'About me'), h('small', {}, `${p.age} years, ${p.height} cm${T.hasWeight() ? `, ${T.weightNow()} kg` : ''}`)), h('span', { class: 'go' }, icon('edit'))),
    h('div', { class: 'tiles tools', style: `--n:${p.cycle || p.sex === 'm' ? 4 : 3}` }, tool(pic('❤️'), 'Health', () => go('health')), (p.cycle || p.sex === 'm') && tool(pic('🌸'), p.sex === 'm' ? 'Her periods' : 'Period', () => go('cycle')), tool(helper(), NAME, () => openChintu(go)),
      tool(pic('🎈'), `Play with ${NAME}`, () => go('play'))),
    h('div', { class: 'halves' },
      h('div', { class: 'stack' },
        group('My goal', '🎯', linkRow('🎯', 'c-mint', GOALS[p.goal].name, p.goalWeight ? `Goal: ${p.goalWeight} kg` : 'Tap to change', () => editStep('goal')),
          linkRow('🔥', 'c-cor', Progress.NUMBERS_NAME, null, Progress.openNumbers)),
        group('My food', '🥗', linkRow('palakpaneer', 'c-mint', 'Veg, non-veg and allergies', null, () => editStep('diet')), linkRow('😋', 'c-yel', 'Food I like', count(p.likes), () => editStep('likes')),
          linkRow('🚫', 'c-pnk', 'Food I do not want', count(p.dislikes), () => openAvoid()))),
      h('div', { class: 'stack' },
        group('My exercise', '🏋️‍♀️', linkRow('🏋️‍♀️', 'c-cor', 'Equipment and level', `${T.gearNames(p.move) || 'No equipment'}. ${['Beginner', 'Medium', 'Strong'][p.move.level - 1]}`, () => editStep('gear')),
          linkRow('🚫', 'c-pnk', 'Exercises I do not want', count(p.move.skip, 'exercise'), openHidden)),
        h('button', { type: 'button', class: 'card settings-card', onclick: openSettings }, badge('settings', 'c-sky'), h('b', { class: 'grow' }, 'Settings'), h('span', { class: 'go' }, icon('right'))))));
}
