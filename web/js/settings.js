// More: the health tools, the person's choices, colours, phone, helper and data.
import { GOALS } from './goals.js';
import * as S from './store.js';
import * as T from './state.js';
import { NAME } from './helper.js';
import { h, icon, button, sheet, toast, ask, field, band, page, linkRow, pickRow, pic, helper, badge, lastSheet, openSources, fold, isWide, showBad } from './ui.js';
import { openNumbers } from './progress.js';
import { STEPS, draft, save } from './setup.js';
import { SOURCES } from './health.js';
import { EXERCISE, CARDIO_BY_ID } from './exercises.js';
import { LOOKS, choice, setLook, preview, lookFor } from './theme.js';
import { figure } from './figure.js';
import { openMenu } from './menu.js';
import { openAvoid } from './avoid.js';
import { CARING_SOURCES } from './caring.js';
import { openCaring } from './careacts.js';
import { person } from './cloud.js';
import { openAccount } from './login.js';
import { isStill, living, setStill } from './alive.js';

// Opens one or more of the first questions again.
export function editStep(ids) {
  ids = [ids].flat();
  const d = draft();
  const has = (...list) => list.some((id) => ids.includes(id));
  sheet(STEPS[ids[0]].title, ({ redraw, close }) => {
    const error = h('p', { class: 'error center', role: 'alert' });
    return [ids.map((id, i) => [i > 0 && h('h2', { class: 'title' }, STEPS[id].title), STEPS[id].show(d, redraw)]), h('div', { class: 'foot stack' }, error, button('Save', () => {
      const problem = ids.map((id) => STEPS[id].done(d)).find(Boolean);
      if (problem) { error.textContent = problem; showBad(lastSheet()); return; }
      // The goal weight does not fit the new body any more: it is asked again.
      if (has('you', 'body') && STEPS.goal.done(d)) { d.goalWeight = null; save(d); close(); editStep('goal'); return; }
      if (has('diet') && STEPS.likes.done(d)) { save(d); close(); editStep('likes'); return; }
      save(d);
      close();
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

function openLook() {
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
  }, { full: true, color: 'slim' });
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
        h('div', { class: 'card' }, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: !!T.profile().shareWithAi, onchange: (e) => T.saveProfile({ shareWithAi: e.target.checked }) }), h('span', {}, 'Also send my age, weight and health answers')))],
      form.provider && field('Model name', h('input', { type: 'text', value: form.model, placeholder: { ollama: 'llama3.1', gemini: 'gemini-flash-latest', groq: 'openai/gpt-oss-20b' }[form.provider], oninput: (e) => { form.model = e.target.value; } }), 'You can leave this empty.'),
      h('p', { class: 'muted small center' }, 'Period data is never sent. The answers can be wrong and do not replace a doctor.'),
      h('div', { class: 'foot' }, button('Save', async () => { try { await S.post('/api/ai', form); await S.hello(); close(); T.ui.draw(); } catch (e) { toast(e.message); } }, { kind: 'primary wide tall', icon: 'check' }))];
  }, { full: true, color: 'slim ai-sheet' });
  fetch('/api/ai').then((r) => r.json()).then((data) => { form = data; box.redraw(); }).catch(() => toast('Could not load'));
}

const clearAll = () => { T.ui.page = 'today'; S.together(S.removeAll); scrollTo(0, 0); };
function openData() {
  const copy = () => { const a = h('a', { href: URL.createObjectURL(new Blob([S.exportAll()], { type: 'application/json' })), download: `in-shape-daily-${S.today()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  sheet('My saved data', ({ close }) => h('div', { class: 'links' }, linkRow('📥', 'c-sky', 'Download a copy', person() ? 'Everything is saved in your account' : 'Everything is kept on your own devices', copy),
    h('label', { class: 'link' }, badge('📤', 'c-mint'), h('span', { class: 'grow' }, h('b', {}, 'Bring back a copy'), h('small', {}, 'Pick the file you downloaded')), h('span', { class: 'go' }, icon('right')), h('input', { type: 'file', accept: '.json,application/json', class: 'hide', onchange: async (e) => { try { const n = S.importAll(await e.target.files[0].text()); close(); toast(`${n} entries brought back`); } catch { toast('This file could not be read'); } } })),
    linkRow('🗑️', 'c-cor', 'Delete everything', 'On every device', () => ask('Delete all your data on every device? This cannot be undone.', 'Delete', () => { close(); clearAll(); }))));
}

const openNumbersFrom = () => openSources([...SOURCES.map((x) => [x.what, x.who, x.url]), ...CARING_SOURCES], 'Protein, fat, water and activity numbers are common starting points for healthy adults. The app gives general information. It is not medical advice.', 'Where the numbers come from');

export function settingsPage(go) {
  const p = T.profile();
  const look = choice();
  const group = (title, art, ...rows) => fold(`more:${title}`, { art, title, open: isWide(), class: 'rows' }, () => rows.flat());
  const count = (list, one = 'food') => (list?.length ? `${list.length} ${list.length === 1 ? one : `${one}s`}` : 'Nothing picked');
  const tool = (art, name, act) => h('button', { type: 'button', class: 'tile', onclick: act }, art, h('b', {}, name));
  const colours = { light: 'Light', dark: 'Dark', season: look.season === 'auto' ? `Changes by itself. Now: ${LOOKS[lookFor(S.today())].name}` : LOOKS[look.season].name }[look.mode];
  return page(band('More', null, { right: null }),
    h('button', { type: 'button', class: 'card me', onclick: () => editStep(['you', 'body', 'active']) }, h('span', { class: 'portrait' }, figure('resting', { still: true, label: '' })),
      h('span', { class: 'grow' }, h('b', { class: 'title' }, p.name || 'About me'), h('small', {}, `${p.age} years, ${p.height} cm, ${T.weightNow()} kg`)), h('span', { class: 'go' }, icon('edit'))),
    h('div', { class: 'tiles tools', style: `--n:${p.cycle ? 4 : 3}` }, tool(pic('❤️'), 'Health', () => go('health')), p.cycle && tool(pic('🌸'), 'Period', () => go('cycle')), tool(helper(), NAME, () => go('chat')),
      tool(pic('💗'), 'My care', openCaring)),
    h('div', { class: 'halves' },
      h('div', { class: 'stack' },
        group('My goal', '🎯', linkRow('🎯', 'c-mint', GOALS[p.goal].name, p.goalWeight ? `Goal: ${p.goalWeight} kg` : 'Tap to change', () => editStep('goal')),
          linkRow('🔥', 'c-cor', 'My numbers', null, openNumbers)),
        group('My food', '🥗', linkRow('palakpaneer', 'c-mint', 'Veg, non-veg and allergies', null, () => editStep('diet')), linkRow('😋', 'c-yel', 'Food I like', count(p.likes), () => editStep('likes')),
          linkRow('🚫', 'c-pnk', 'Food I do not want', count(p.dislikes), () => openAvoid()), linkRow('🍽️', 'c-lav', 'Food in each meal', p.menu ? 'You picked it' : 'The app picked it', openMenu))),
      h('div', { class: 'stack' },
        group('My exercise', '🏋️‍♀️', linkRow('🏋️‍♀️', 'c-cor', 'Equipment and level', `${T.gearNames(p.move) || 'No equipment'}. ${['Beginner', 'Medium', 'Strong'][p.move.level - 1]}`, () => editStep('gear')),
          linkRow('🚫', 'c-pnk', 'Exercises I do not want', count(p.move.skip, 'exercise'), openHidden)),
        group('The app', '📱', person() && linkRow('💾', 'c-mint', 'My account', person().email || person().name, openAccount), linkRow('🎨', 'c-lav', 'Colours', colours, openLook),
          h('label', { class: 'link switch' }, badge('helper', 'c-ai'), h('span', { class: 'grow' }, h('b', {}, `${NAME} plays around`)), h('input', { type: 'checkbox', checked: !isStill(), onchange: (e) => { setStill(!e.target.checked); T.ui.draw(); } })),
          (person() || S.link.ai) && h('label', { class: 'link switch' }, badge('💌', 'c-ai'), h('span', { class: 'grow' }, h('b', {}, `${NAME} knows my body`), h('small', {}, 'Age, weight and health go along with my questions')), h('input', { type: 'checkbox', checked: !!p.shareWithAi, onchange: (e) => T.saveProfile({ shareWithAi: e.target.checked }) })),
          S.link.laptop && linkRow('helper', 'c-ai', `Who answers for ${NAME}`, BRAINS[S.link.ai || '']?.[0], openBrain), linkRow('💾', 'c-mint', 'My saved data', null, openData), linkRow('📚', 'c-yel', 'Where the numbers come from', null, openNumbersFrom)))));
}
