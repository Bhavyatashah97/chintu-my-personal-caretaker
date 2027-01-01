import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
// Big change: first number. Something new: second number. Only a repair: last number.
test('the version has three numbers, and it is the same everywhere', () => {
  const { version } = JSON.parse(read('../package.json'));
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(read('../web/sw.js').match(/CACHE = 'inshapedaily-([\d.]+)'/)[1], version);
  assert.equal(read('../web/js/settings.js').match(/VERSION = '([\d.]+)'/)[1], version);
});

// A browser refuses the whole new version when one file stands twice in this list, and keeps the old one for ever.
test('the offline list names every file only once, and every file is there', async () => {
  const { existsSync } = await import('node:fs');
  const worker = readFileSync(new URL('../web/sw.js', import.meta.url), 'utf8');
  const list = worker.slice(worker.indexOf('const FILES'), worker.indexOf('];', worker.indexOf('const FILES')));
  const files = [...list.matchAll(/'([^']+)'/g)].map((m) => new URL(m[1], 'https://app.test/').pathname);
  assert.ok(files.length > 100);
  assert.deepEqual(files.filter((f, i) => files.indexOf(f) !== i), []);
  assert.deepEqual(files.filter((f) => f !== '/' && !existsSync(new URL(`../web${f}`, import.meta.url))), []);
});
