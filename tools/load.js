/* Runs src files the way the page does, as one script with shared top-level names. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../src');

function load(files, names) {
  const source = files.map((file) => fs.readFileSync(path.join(SRC, file), 'utf8')).join('\n');
  return new Function(`${source}\nreturn { ${names.join(', ')} };`)();
}

module.exports = { load };
