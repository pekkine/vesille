const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../src');

test('page scripts do not declare the same top-level name twice', () => {
  const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((match) => match[1]);
  const source = files.map((file) => fs.readFileSync(path.join(SRC, file), 'utf8')).join('\n');
  assert.ok(files.length > 0);
  // The scripts share one global scope. Parsing without running them finds duplicate declarations.
  assert.doesNotThrow(() => new Function(source));
});
