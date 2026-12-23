/*
 * Game rules. No DOM: the same code runs in the browser and in the simulator.
 * State is plain JSON, so it can be saved and restored as is.
 */
const START_WEEK = 18; // May Day
const END_WEEK = 40; // autumn haul-out
const LAUNCH_READY = 70; // boat condition at which the launch card comes
const FORGOT_PLUG_CHANCE = 0.6;

const CARDS_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

/* Balance tuning: card gains and losses are multiplied by these. */
const TUNING = {
  ashore: {
    money: { gain: 1.1, loss: 0.84 },
    nerves: { gain: 1, loss: 1.12 },
    condition: { gain: 0.84, loss: 1.35 },
  },
  afloat: {
    money: { gain: 1, loss: 1.3 },
    nerves: { gain: 1, loss: 1.45 },
    condition: { gain: 1, loss: 1.45 },
  },
};

const clamp = (value, max = 100) => Math.max(0, Math.min(max, value));

/* previous = cards seen last round; they come less often now */
function newGame(previous = []) {
  return {
    money: 62,
    nerves: 60,
    condition: 27,
    week: START_WEEK,
    afloat: false,
    score: 0, // weeks afloat
    flags: {},
    queue: [], // chained cards: [card id, week]
    seen: [],
    previous,
    varnishUntil: 0,
    card: 'start',
    ending: null,
  };
}

const summerLeft = (state) =>
  Math.max(0, ((END_WEEK - state.week) / (END_WEEK - START_WEEK)) * 100);

/* Actual effect of a choice on a stat after tuning */
function effectOf(state, choice, stat) {
  const amount = choice.effect?.[stat] || 0;
  const factor = TUNING[state.afloat ? 'afloat' : 'ashore'][stat];
  return Math.round(amount * (amount < 0 ? factor.loss : factor.gain));
}

function checkEnding(state) {
  if (state.money <= 0) return 'soldCheap';
  if (state.nerves <= 0) return 'breakdown';
  if (state.condition <= 0) return state.afloat ? 'sank' : 'flowerBed';
  if (state.money >= 100) return 'secondBoat';
  if (state.nerves >= 100) return 'enlightenment';
  if (state.condition >= 100) return 'museum';
  if (state.week >= END_WEEK) return state.afloat ? 'autumn' : 'haulOut';
  return null;
}

/* Next card: first a due chained card, then the launch, otherwise a weighted draw */
function drawCard(state, random) {
  const due = state.queue.filter(([, week]) => week <= state.week).sort((a, b) => a[1] - b[1])[0];
  if (due) {
    state.queue.splice(state.queue.indexOf(due), 1);
    return due[0];
  }

  const stillVarnishing = state.varnishUntil > state.week;
  if (!state.afloat && state.condition >= LAUNCH_READY && !stillVarnishing) return 'launch';

  const eligible = CARDS.filter(
    (card) =>
      !card.special && Boolean(card.afloat) === state.afloat && (!card.when || card.when(state)),
  );
  let deck = eligible.filter((card) => !state.seen.includes(card.id));
  if (!deck.length) {
    // Everything seen: recycle, except once-only cards (weight 20+)
    deck = eligible.filter((card) => card.id !== state.card && (card.weight || 1) < 20);
  }

  const weights = deck.map(
    (card) => (card.weight || 1) * (state.previous.includes(card.id) ? 0.45 : 1),
  );
  let hit = random() * weights.reduce((sum, weight) => sum + weight, 0);
  const index = weights.findIndex((weight) => (hit -= weight) < 0);
  return deck.at(index).id;
}

function applyEffects(state, choice) {
  for (const stat of ['money', 'nerves', 'condition']) {
    // Afloat, condition and nerves cannot fill up: the top endings belong ashore
    const max = state.afloat && stat !== 'money' ? 99 : 100;
    state[stat] = clamp(state[stat] + effectOf(state, choice, stat), max);
  }
  if (choice.flag) state.flags[choice.flag] = (state.flags[choice.flag] || 0) + 1;
  if (choice.chain) {
    const [id, delay] = choice.chain;
    state.queue.push([id, state.week + delay]);
  }
}

/* Puts the boat in the water and returns the first card afloat */
function launch(state, random) {
  state.afloat = true;
  // These chains only apply to a boat on the stands
  state.queue = state.queue.filter(([id]) => !['rust', 'putty', 'trailer'].includes(id));
  return random() < FORGOT_PLUG_CHANCE ? 'plug' : drawCard(state, random);
}

// Weeks count afloat, including the last one before the autumn haul-out
const scoresWeeks = (state) => state.afloat && (!state.ending || state.ending === 'autumn');

/* Plays a choice ('left' or 'right') and draws the next card. Mutates state. */
function choose(state, side, random = Math.random) {
  const card = CARDS_BY_ID[state.card];
  const choice = card[side];
  state.seen.push(card.id);

  if (choice.ending) {
    state.ending = choice.ending;
    return state;
  }

  applyEffects(state, choice);
  const weeks = 1 + (choice.extraWeeks || 0);
  state.week += weeks;
  if (card.id === 'launch' && !choice.launch) state.varnishUntil = state.week + 2;

  state.ending = checkEnding(state);
  if (scoresWeeks(state)) state.score += weeks;
  if (state.ending) return state;

  state.card = choice.launch ? launch(state, random) : drawCard(state, random);
  return state;
}
