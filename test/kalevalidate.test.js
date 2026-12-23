const test = require('node:test');
const assert = require('node:assert/strict');
const { check, syllabify, gameVerses } = require('../tools/kalevalidate');

// Examples from the source material
const VALID = [
  'vaka vanha väinämöinen',
  'laski laulellen vesiä',
  'selälle meren sinisen',
  'tuo oli tytti päivölässä',
  'järven selvälle selälle',
  'ei pelotella peteä',
];
const INVALID = [
  'enkä tiedä emännästä',
  'syöden sätkivää joutsenta',
  'tätä nuorempata miestä',
  'saapui kerran korven kolkkaan',
  'selvälle selälle meren',
  'peteä pelotella ei',
  'käytän päätä, en päätettä',
];

test('syllabification', () => {
  assert.deepEqual(syllabify('väinämöinen'), ['väi', 'nä', 'möi', 'nen']);
  assert.deepEqual(syllabify('vasta.usta'), ['vas', 'ta', 'us', 'ta']);
});

test('valid source verses pass', () => {
  for (const verse of VALID) assert.deepEqual(check(verse).errors, [], verse);
});

test('invalid source verses fail', () => {
  for (const verse of INVALID) assert.notDeepEqual(check(verse).errors, [], verse);
});

test('every verse in the game is valid', () => {
  for (const { id, verse } of gameVerses()) {
    assert.deepEqual(check(verse).errors, [], `${id}: ${verse}`);
  }
});
