/* Claude Code PostToolUse hook: fixes and formats an edited JS file. Lint errors go to stderr, exit 2. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const LINTED = /^(src|tools|test)\/.+\.js$/;
const bin = (name) => path.join(ROOT, 'node_modules/.bin', name);

const file = JSON.parse(fs.readFileSync(0, 'utf8')).tool_input?.file_path;
if (!file || !LINTED.test(path.relative(ROOT, file))) process.exit(0);

const lint = spawnSync(bin('eslint'), ['--fix', file], { encoding: 'utf8' });
spawnSync(bin('prettier'), ['--write', '--log-level', 'warn', file]);
if (lint.status !== 0) {
  process.stderr.write(lint.stdout + lint.stderr);
  process.exit(2);
}
