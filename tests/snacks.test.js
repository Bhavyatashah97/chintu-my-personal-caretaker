// The snack meal shows only real, healthy snacks. And a page may not stop because a name was never fetched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { FOOD, cookable } from '../web/js/foods.js';
import { fullMenu, tabsOf, menuFor, isSnack, recipesFor, CHEAT_TABS } from '../web/js/mealplan.js';

const person = (more = {}) => ({ diet: 'veg', likes: ['roti', 'dal', 'paneer'], allergies: [], conditions: [], dislikes: [], ...more });
const MEALS = /^(roti|rice|khichdi|poha|upma|idli|dosa|paratha|dal|sabzi|curry|soup|chilla|sandwich|cutlet)$|(roti|khichdi|upma|idli|dosa|paratha|curry|soup|chilla|sandwich|cutlet|pulao|biryani|juice|shake|tea|chai)$/;

test('the snack menu has five tabs with simple food, protein first, and no dish of another meal', () => {
  for (const diet of ['veg', 'egg', 'nonveg', 'vegan', 'jain']) {
    const list = fullMenu(person({ diet }), FOOD, 'snack');
    const tabs = tabsOf(list, 'snack');
    assert.deepEqual(tabs.map(([name]) => name), ['Protein snacks', 'Fruits', 'Healthy laddus', 'Roasted snacks', 'Seeds and nuts'], diet);
    assert.deepEqual(list.filter((f) => f.treat || MEALS.test(f.id) || CHEAT_TABS.includes(f.group)).map((f) => f.id).filter((id) => !['sattudrink', 'chikki'].includes(id)), [], diet);
    assert.ok(list.every((f) => tabs.some(([, some]) => some.includes(f))), diet);
    assert.equal(tabs[0][1][0].id, 'roastedchana');
    assert.ok(tabs[0][1].every((f) => f.protein >= 5 && (f.mins || 0) <= 30), diet);
    assert.ok(tabs.filter(([name]) => !['Fruits', 'Healthy laddus'].includes(name)).every(([, some]) => some.length <= 19), diet);
  }
  assert.ok(!fullMenu(person(), FOOD, 'snack').some((f) => f.type !== 'v'));
  assert.ok(fullMenu(person(), FOOD, 'lunch').some((f) => f.id === 'toordal'));
});

test('what the app plans for a snack is a real snack too', () => {
  const list = menuFor('snack', person({ diet: 'nonveg' }));
  assert.ok(list.length > 30);
  assert.deepEqual(list.filter((f) => !isSnack(f)).map((f) => f.id), []);
});

test('the snacks dietitians suggest have a recipe, a picture and a small size', () => {
  for (const id of 'roastedkabuli cholechaat lobiachaat rajmachaat roastedmoong roastedbhatt makhanapeanuts trailmix curdfruit fruitseedbowl vegcurddip applepb datespb paneerfruit paneertomato'.split(' ')) {
    const f = FOOD[id];
    assert.ok(f.steps.length === 3 && f.kcal >= 100 && f.kcal <= 210 && f.protein >= 3, `${id} ${f.kcal} ${f.protein}`);
    assert.ok(existsSync(new URL(`../web/img/food/${id}.webp`, import.meta.url)), id);
  }
  // Hard to find or long to make: they stay in the other meals
  for (const id of ['edamame', 'hummus', 'hempseeds', 'roastedbhatt', 'matarchaat']) assert.ok(!isSnack(FOOD[id]) && fullMenu(person(), FOOD, 'lunch').some((f) => f.id === id), id);
  assert.ok(!fullMenu(person({ allergies: ['nuts'] }), FOOD, 'snack').some((f) => ['trailmix', 'applepb', 'datespb', 'makhanapeanuts', 'peanuts'].includes(f.id)));
});

test('the page with all recipes has its list', () => {
  const list = recipesFor(person());
  assert.ok(list.length > 100 && list.every(cookable));
});

// In body3d.js step and clamp belong to the language of the graphics card.
// Every name one file gives to others must be fetched where it is used. A name that is missing stops the page only when somebody opens it.
test('no file uses a name of another file without fetching it', () => {
  const dir = new URL('../web/js/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.js'));
  const text = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8').replace(/^\s*\/\/.*$/gm, '')]));
  const given = new Set(files.flatMap((f) => [...text[f].matchAll(/^export (?:async )?(?:function\*?|const|let|class) (\w+)/gm)].map((m) => m[1])));
  const missing = [];
  for (const f of files) {
    const own = text[f];
    for (const name of given) {
      if (!new RegExp(`(?<![\\w.$'"\`-])${name}\\(`).test(own)) continue;
      // Known when the name also stands somewhere without a bracket (fetched, made or unpacked there), or when it is made as `name(...) {`
      const known = new RegExp(`\\b${name}\\b(?!\\()|(?:function\\*?|class)\\s+${name}\\b|\\b${name}\\([^()]*\\)\\s*\\{`).test(own);
      if (!known && !(f === 'body3d.js' && ['step', 'clamp'].includes(name))) missing.push(`${f}: ${name}`);
    }
  }
  assert.deepEqual(missing, []);
});
