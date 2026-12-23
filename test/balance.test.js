/* Balance goals from CLAUDE.md, with room for small tuning changes. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { PLAYERS, simulate } = require('../tools/sim');
const { load } = require('../tools/load');

const ROUNDS = 5000;
const { ENDINGS } = load(['data.js'], ['ENDINGS']);

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const results = Object.fromEntries(
  Object.entries(PLAYERS).map(([name, pickSide], i) => [
    name,
    simulate(pickSide, ROUNDS, seeded(i + 1)),
  ]),
);
const median = (list) => list[Math.floor(list.length / 2)];

test('most rounds end with 0–1 weeks afloat', () => {
  for (const [name, { scores }] of Object.entries(results)) assert.ok(median(scores) <= 1, name);
});

test('about one round in five gets 2+ weeks afloat', () => {
  const share = results['half-sensible'].scores.filter((score) => score >= 2).length / ROUNDS;
  assert.ok(share > 0.15 && share < 0.3, `${(share * 100).toFixed(1)} %`);
});

test('a round is 10–20 cards', () => {
  for (const [name, { cardCounts }] of Object.entries(results)) {
    assert.ok(median(cardCounts) >= 10 && median(cardCounts) <= 20, name);
  }
});

test('every ending is reachable', () => {
  const reached = new Set(Object.values(results).flatMap(({ endings }) => Object.keys(endings)));
  for (const { id } of ENDINGS) assert.ok(reached.has(id), id);
});
