import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
// Big change: first number. Something new: second number. Only a repair: last number.
test('the version has three numbers, and the app is loaded again with it', () => {
  const { version } = JSON.parse(read('../package.json'));
  assert.match(version, /^\d+\.\d+\.\d+$/);
  const [, cache] = read('../web/sw.js').match(/CACHE = 'inshapedaily-([\d.]+)'/);
  assert.ok(cache === version || version === `1.${cache}.0`);
});
