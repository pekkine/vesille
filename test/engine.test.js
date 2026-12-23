const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('../tools/load');

const game = () =>
  load(
    ['data.js', 'engine.js'],
    [
      'CARDS_BY_ID',
      'END_WEEK',
      'TUNING',
      'newGame',
      'choose',
      'drawCard',
      'effectOf',
      'checkEnding',
    ],
  );
const { CARDS_BY_ID, END_WEEK, newGame, choose, drawCard, effectOf, checkEnding } = game();
const always = (value) => () => value;

test('a new game starts on the first card with the previous round remembered', () => {
  const state = newGame(['rain']);
  assert.equal(state.card, 'start');
  assert.deepEqual(state.previous, ['rain']);
  assert.equal(state.afloat, false);
});

test('effects are scaled by tuning: ashore losses and gains differ', () => {
  const state = newGame();
  const choice = { effect: { condition: 10, nerves: -10, money: -10 } };
  assert.equal(effectOf(state, choice, 'condition'), 8);
  assert.equal(effectOf(state, choice, 'nerves'), -11);
  assert.equal(effectOf(state, choice, 'money'), -8);
  state.afloat = true;
  assert.equal(effectOf(state, choice, 'condition'), 10);
  assert.equal(effectOf(state, choice, 'nerves'), -14);
});

test('a choice applies effects, takes a week and draws the next card', () => {
  const state = newGame();
  choose(state, 'left', always(0));
  assert.equal(state.condition, 27 + 5);
  assert.equal(state.nerves, 60 - 3);
  assert.equal(state.week, 19);
  assert.deepEqual(state.seen, ['start']);
  assert.notEqual(state.card, 'start');
});

test('extra weeks are added to the week counter', () => {
  const state = { ...newGame(), card: 'ride' };
  choose(state, 'left', always(0));
  assert.equal(state.week, 20);
});

test('a chained card comes when its week is due', () => {
  const state = { ...newGame(), card: 'impeller' };
  choose(state, 'left', always(0));
  assert.deepEqual(state.queue, [['webOrder', 21]]);
  state.week = 21;
  assert.equal(drawCard(state, always(0)), 'webOrder');
  assert.deepEqual(state.queue, []);
});

test('a choice with an ending ends the round without effects', () => {
  const state = { ...newGame(), card: 'mooring3' };
  choose(state, 'right', always(0));
  assert.equal(state.ending, 'seized');
  assert.equal(state.money, 62);
});

test('flags count choices and unlock cards', () => {
  const state = { ...newGame(), card: 'kyllikki1' };
  choose(state, 'left', always(0));
  assert.equal(state.flags.kyllikki, 1);
  assert.equal(CARDS_BY_ID.kyllikki2.when(state), true);
});

test('a boat in good condition gets the launch card', () => {
  const state = { ...newGame(), condition: 70 };
  assert.equal(drawCard(state, always(0)), 'launch');
});

test('varnishing instead of launching delays the launch card by two weeks', () => {
  const state = { ...newGame(), condition: 80, card: 'launch' };
  choose(state, 'right', always(0.99));
  assert.equal(state.varnishUntil, state.week + 2);
  assert.notEqual(state.card, 'launch');
  state.week += 2;
  assert.equal(drawCard(state, always(0)), 'launch');
});

test('launching often forgets the plug and drops chains for the boat on stands', () => {
  const state = {
    ...newGame(),
    condition: 80,
    card: 'launch',
    queue: [
      ['rust', 30],
      ['smith2', 30],
    ],
  };
  choose(state, 'left', always(0.5));
  assert.equal(state.afloat, true);
  assert.equal(state.card, 'plug');
  assert.deepEqual(state.queue, [['smith2', 30]]);

  const lucky = { ...newGame(), condition: 80, card: 'launch' };
  choose(lucky, 'left', always(0.6));
  assert.notEqual(lucky.card, 'plug');
  assert.equal(CARDS_BY_ID[lucky.card].afloat, true);
});

test('weeks afloat are scored, and stats stay below the top afloat', () => {
  const state = { ...newGame(), afloat: true, card: 'calm', nerves: 95 };
  choose(state, 'left', always(0));
  assert.equal(state.score, 1);
  assert.equal(state.nerves, 99);
});

test('every ending condition', () => {
  const at = (changes) => checkEnding({ ...newGame(), ...changes });
  assert.equal(at({}), null);
  assert.equal(at({ money: 0 }), 'soldCheap');
  assert.equal(at({ nerves: 0 }), 'breakdown');
  assert.equal(at({ condition: 0 }), 'flowerBed');
  assert.equal(at({ condition: 0, afloat: true }), 'sank');
  assert.equal(at({ money: 100 }), 'secondBoat');
  assert.equal(at({ nerves: 100 }), 'enlightenment');
  assert.equal(at({ condition: 100 }), 'museum');
  assert.equal(at({ week: END_WEEK }), 'haulOut');
  assert.equal(at({ week: END_WEEK, afloat: true }), 'autumn');
});
