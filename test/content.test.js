const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('../tools/load');

const { CARDS, ENDINGS, CHARACTERS, ENDING_IMAGES } = load(
  ['data.js', 'images.js'],
  ['CARDS', 'ENDINGS', 'CHARACTERS', 'ENDING_IMAGES'],
);
const cardIds = new Set(CARDS.map((card) => card.id));
const endingIds = new Set(ENDINGS.map((ending) => ending.id));
const choices = CARDS.flatMap((card) =>
  [card.left, card.right].map((choice) => ({ card, choice })),
);

test('ids are unique', () => {
  assert.equal(cardIds.size, CARDS.length);
  assert.equal(endingIds.size, ENDINGS.length);
});

test('chains and endings point to existing cards and endings', () => {
  for (const { card, choice } of choices) {
    if (choice.chain) assert.ok(cardIds.has(choice.chain[0]), `${card.id} → ${choice.chain[0]}`);
    if (choice.ending) assert.ok(endingIds.has(choice.ending), `${card.id} → ${choice.ending}`);
  }
});

test('every card has a character and every ending an image', () => {
  for (const card of CARDS) assert.ok(CHARACTERS[card.character], card.id);
  for (const id of endingIds) assert.equal(typeof ENDING_IMAGES[id], 'function', id);
});

test('cards have 2 verses and endings 3–4', () => {
  for (const card of CARDS) assert.equal(card.verses.length, 2, card.id);
  for (const ending of ENDINGS) assert.ok([3, 4].includes(ending.verses.length), ending.id);
});

test('every choice without an ending says what it did in 2 verses', () => {
  for (const { card, choice } of choices) {
    if (choice.ending) continue;
    assert.equal(choice.verses?.length, 2, `${card.id}: ${choice.name}`);
  }
});

test('button labels fit a 360 px screen', () => {
  for (const { card, choice } of choices) {
    assert.ok(choice.name.length <= 25, `${card.id}: ${choice.name}`);
  }
});
