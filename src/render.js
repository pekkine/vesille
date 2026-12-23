/* Draws stats, cards and the ending screen. Reads the game state but never changes it. */
const element = (id) => document.getElementById(id);

const ENDINGS_BY_ID = Object.fromEntries(ENDINGS.map((ending) => [ending.id, ending]));
const weeks = (count) => (count === 1 ? 'viikko' : 'viikkoa');
const inWeeks = (count) => `${count} ${weeks(count)}`;

// Removes the verse checker marks | and . from verses
const cleanVerse = (verse) => verse.replace(/[|]|\.(?=[a-zäö])/g, '');
const versesHtml = (verses) => verses.map((verse) => `<span>${cleanVerse(verse)}</span>`).join('');

const STATS = [
  {
    id: 'money',
    name: 'Rahat',
    icon: 'M20 4q9 0 9 4l-4 6q11 6 11 15 0 9-16 9T4 29q0-9 11-15l-4-6q0-4 9-4z',
  },
  {
    id: 'nerves',
    name: 'Hermot',
    icon: 'M20 38C6 28 2 21 2 14 2 7 7 3 12 3c4 0 7 2 8 5 1-3 4-5 8-5 5 0 10 4 10 11 0 7-4 14-18 24z',
  },
  {
    id: 'condition',
    name: 'Vene',
    icon: 'M14 3h10l5 13H12zM2 19q18 2 37-3-3 17-9 19H7Q2 31 2 19z',
  },
];

element('stats').innerHTML = STATS.map(
  ({ id, name, icon }) => `
    <div class="stat" id="stat-${id}" role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="100">
      <i></i>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <clipPath id="fill-${id}"><rect x="0" y="0" width="40" height="40"/></clipPath>
        <path class="empty" d="${icon}"/>
        <path class="full" d="${icon}" clip-path="url(#fill-${id})"/>
      </svg>
      <span>${name}</span>
      <b></b>
    </div>`,
).join('');

// Stats flash green or red when their value changes from the previous draw
let previousStatValues = {};

function resetStats() {
  previousStatValues = {};
}

function flashChange(stat, previous, value) {
  if (previous === undefined || previous === value) return;
  const direction = value > previous ? 'up' : 'down';
  stat.classList.add(direction);
  setTimeout(() => stat.classList.remove(direction), 650);
}

function renderStat(state, id) {
  const value = state[id];
  const stat = element(`stat-${id}`);
  stat.querySelector('rect').setAttribute('y', 40 - value * 0.4);
  stat.querySelector('b').textContent = `${value} %`;
  stat.setAttribute('aria-valuenow', value);

  const tooFull = !state.afloat && value > 86;
  stat.classList.toggle('danger', value < 18 || tooFull);
  flashChange(stat, previousStatValues[id], value);
  previousStatValues[id] = value;
}

const weeksLeft = (state) => inWeeks(END_WEEK - state.week);
const statusText = (state) =>
  state.afloat
    ? `Vesillä ${inWeeks(state.score)} · syysnostoon ${weeksLeft(state)}`
    : `Syysnostoon ${weeksLeft(state)}`;

// The summer as a timeline: month names and the week each month starts
const MONTHS = [
  ['touko', START_WEEK],
  ['kesä', 22.7],
  ['heinä', 27],
  ['elo', 31.4],
  ['syys', 35.9],
];
const weekPercent = (week) => ((week - START_WEEK) / (END_WEEK - START_WEEK)) * 100;
const monthWidths = MONTHS.map(([, week], i) => (MONTHS[i + 1]?.[1] ?? END_WEEK) - week);

element('months').style.setProperty('--months', monthWidths.map((width) => `${width}fr`).join(' '));
element('months').innerHTML = MONTHS.map(([name]) => `<span>${name}</span>`).join('');
element('summer').insertAdjacentHTML(
  'beforeend',
  MONTHS.slice(1)
    .map(([, week]) => `<b style="--at: ${weekPercent(week)}%"></b>`)
    .join(''),
);

function renderSummer(state) {
  const left = summerLeft(state);
  const bar = element('summer');
  bar.style.setProperty('--elapsed', `${Math.min(100, weekPercent(state.week))}%`);
  bar.setAttribute('aria-valuenow', Math.round(left));
  bar.setAttribute('aria-valuetext', `${weeksLeft(state)} syysnostoon`);
  bar.classList.toggle('danger', left < 18);
  element('status').textContent = statusText(state);
}

function renderStats(state) {
  for (const { id } of STATS) renderStat(state, id);
  renderSummer(state);
  document.body.classList.toggle('afloat', state.afloat);
}

function outcomeRow({ name, icon }, change) {
  const sign = change > 0 ? '▲ +' : '▼ −';
  return `<li class="${change > 0 ? 'up' : 'down'}">
    <svg viewBox="0 0 40 40" aria-hidden="true"><path d="${icon}"/></svg>
    <span>${name}</span><b>${sign}${Math.abs(change)}</b>
  </li>`;
}

/* What a choice did: the real changes in stats and how much summer went */
function showOutcome(choice, before, state) {
  const changed = STATS.filter(({ id }) => state[id] !== before[id]);
  element('outcome-choice').textContent = choice.name;
  element('outcome-verses').innerHTML = versesHtml(choice.verses);
  element('outcome-stats').innerHTML = changed
    .map((stat) => outcomeRow(stat, state[stat.id] - before[stat.id]))
    .join('');
  element('outcome-time').textContent =
    `${inWeeks(state.week - before.week)} kului · ${statusText(state).toLowerCase()}`;
  element('outcome').hidden = false;
  document.body.classList.add('outcome-open');
}

function hideOutcome() {
  element('outcome').hidden = true;
  document.body.classList.remove('outcome-open');
}

function previewAmount(state, choice, id) {
  if (id === 'summer') return (choice.extraWeeks || 0) * 9;
  if (choice.ending) return 0;
  return Math.abs(effectOf(state, choice, id));
}

/* Dots above the stats: how much a choice affects, not in which direction */
const previewDot = (id) => element(id === 'summer' ? 'summer' : `stat-${id}`).querySelector('i');

function preview(state, side) {
  const choice = side && CARDS_BY_ID[state.card][side];
  for (const id of [...STATS.map((stat) => stat.id), 'summer']) {
    const amount = choice ? previewAmount(state, choice, id) : 0;
    const dot = previewDot(id);
    if (!amount) dot.className = '';
    else dot.className = amount >= 13 ? 'large' : 'small';
  }
  element('left-button').classList.toggle('selected', side === 'left');
  element('right-button').classList.toggle('selected', side === 'right');
}

function invoiceHtml() {
  const inEuros = (sum) =>
    `${sum.toLocaleString('fi-FI', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const row = (label, sum, className = '') =>
    `<div class="${className}"><span>${label}</span><span>${inEuros(sum)}</span></div>`;

  const net = INVOICE.reduce((sum, [, price]) => sum + price, 0);
  const vat = net * 0.255;
  return `<div class="invoice"><b>Lasku</b>
    ${INVOICE.map(([label, price]) => row(label, price)).join('')}
    ${row('ALV 25,5 %', vat)}
    ${row('Yhteensä', net + vat, 'total')}</div>`;
}

function fillCard(state) {
  const content = CARDS_BY_ID[state.card];
  const character = CHARACTERS[content.character];

  element('picture').innerHTML = content.invoice ? invoiceHtml() : svg(character.portrait());
  element('name').textContent = character.name;
  element('text').textContent = content.text;
  element('verses').innerHTML = versesHtml(content.verses);
  element('left-button').querySelector('span').textContent = content.left.name;
  element('right-button').querySelector('span').textContent = content.right.name;
}

const collectionItem = (ending, current, found) =>
  found
    ? `<li class="${ending.id === current ? 'current' : ''}">
         <button data-id="${ending.id}">${svg(ENDING_IMAGES[ending.id](), 200)}${ending.name}</button>
       </li>`
    : '<li><div class="locked" role="img" aria-label="Löytämätön loppu">?</div></li>';

function showEnding(id, memory) {
  const ending = ENDINGS_BY_ID[id];
  element('ending-image').innerHTML = svg(ENDING_IMAGES[id](), 200);
  element('ending-name').textContent = ending.name;
  element('ending-text').textContent = ending.text;
  element('ending-verses').innerHTML = versesHtml(ending.verses);

  const found = ENDINGS.filter((ending) => memory.endings[ending.id]).length;
  element('collection-title').textContent = `Loppuja löydetty ${found}/${ENDINGS.length}`;
  element('collection').innerHTML = ENDINGS.map((ending) =>
    collectionItem(ending, id, memory.endings[ending.id]),
  ).join('');
}

function showResult(state, memory, newRecord) {
  element('score').textContent = state.score;
  element('score-label').textContent = `${weeks(state.score)} vesillä`;
  element('record').textContent = memory.record;
  element('record-label').textContent = newRecord ? 'uusi ennätys' : 'ennätys';
}
