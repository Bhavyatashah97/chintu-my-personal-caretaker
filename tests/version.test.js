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
