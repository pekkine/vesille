/* Plays thousands of rounds without a browser and shows how the rounds end. */
const { load } = require('./load');

const ROUNDS = 20000;

const { CARDS_BY_ID, CARDS, ENDINGS, newGame, choose, effectOf } = load(
  ['data.js', 'engine.js'],
  ['CARDS_BY_ID', 'CARDS', 'ENDINGS', 'newGame', 'choose', 'effectOf'],
);

const randomSide = (state, random) => (random() < 0.5 ? 'left' : 'right');

/* Avoids stat extremes, keeps the boat in shape and launches it as soon as it can */
function rate(state, side) {
  const choice = CARDS_BY_ID[state.card][side];
  if (choice.ending) return -99;
  if (choice.launch) return 99;

  const after = (stat) => state[stat] + effectOf(state, choice, stat);
  const safety = (stat) => Math.min(after(stat), (100 - after(stat)) * 1.5, 45);
  const condition = state.afloat ? after('condition') : Math.min(70, after('condition')) * 1.2;
  return (
    Math.min(safety('money'), safety('nerves')) +
    Math.min(safety('money'), safety('nerves'), safety('condition')) +
    condition * 0.5 -
    (choice.extraWeeks || 0) * 2
  );
}
const sensibleSide = (state) => (rate(state, 'left') >= rate(state, 'right') ? 'left' : 'right');

const PLAYERS = {
  random: randomSide,
  'half-sensible': (state, random) =>
    random() < 0.5 ? sensibleSide(state) : randomSide(state, random),
  sensible: (state, random) => (random() < 0.08 ? 'right' : sensibleSide(state)),
};

/* Plays rounds with one player type. Scores and card counts come back sorted. */
function simulate(pickSide, rounds, random = Math.random) {
  const result = { scores: [], cardCounts: [], endings: {}, drawn: {}, launched: 0 };
  for (let round = 0; round < rounds; round++) {
    const state = newGame();
    while (!state.ending) {
      result.drawn[state.card] = (result.drawn[state.card] || 0) + 1;
      choose(state, pickSide(state, random), random);
    }
    result.scores.push(state.score);
    result.cardCounts.push(state.seen.length);
    result.endings[state.ending] = (result.endings[state.ending] || 0) + 1;
    if (state.afloat) result.launched++;
  }
  result.scores.sort((a, b) => a - b);
  result.cardCounts.sort((a, b) => a - b);
  return result;
}

function report(name, { scores, cardCounts, endings, drawn, launched }) {
  const percent = (count) => `${((100 * count) / ROUNDS).toFixed(1)} %`;
  const atLeast = (weeks) => percent(scores.filter((score) => score >= weeks).length);
  const at = (list, share) => list[Math.floor(ROUNDS * share)];

  console.log(`\n${name}`);
  console.log(
    `  launched ${percent(launched)}, median ${at(scores, 0.5)}, max ${scores.at(-1)} weeks`,
  );
  console.log(`  1+ weeks ${atLeast(1)}, 2+ weeks ${atLeast(2)}, 5+ weeks ${atLeast(5)}`);
  console.log(`  cards ${at(cardCounts, 0.5)} (${at(cardCounts, 0.1)}–${at(cardCounts, 0.9)})`);
  console.log(
    `  endings: ${ENDINGS.map(({ id }) => `${id} ${percent(endings[id] || 0)}`).join(', ')}`,
  );

  const rare = CARDS.filter(({ id }) => (drawn[id] || 0) < ROUNDS * 0.01);
  if (rare.length) console.log(`  rare cards: ${rare.map(({ id }) => id).join(', ')}`);
}

module.exports = { PLAYERS, simulate };

if (require.main === module) {
  for (const [name, pickSide] of Object.entries(PLAYERS)) report(name, simulate(pickSide, ROUNDS));
}
