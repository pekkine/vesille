/* Game state, controls and startup. The only code that changes the state on the page. */
const STORAGE_KEY = 'vesille-v1';
const TILT_SHOWS = 14; // px from which the choice is shown
const DRAG_ENOUGH = 85; // px at which the choice locks in
const FLICK = { distance: 30, speed: 0.5 }; // a shorter drag is enough if it is fast

const card = element('card');
const stamp = element('stamp');
const intro = element('intro');
const endingScreen = element('ending');
const buttons = { left: element('left-button'), right: element('right-button') };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let state;
let locked = false; // card is flying, choices are ignored
let tilt = 0; // px, negative = left
let previewed = null; // 'left', 'right' or null

/* --- Saving (only in this browser) --- */

let memory = { record: 0, endings: {}, recentCards: [] };
try {
  memory = { ...memory, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
} catch {
  // Storage blocked or broken: play without it
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // The record goes unsaved this time
  }
}

function renderCard() {
  fillCard(state);
  card.style.transition = 'none';
  card.style.transform = '';
  card.style.opacity = 1;
  card.classList.remove('enter');
  void card.offsetWidth; // restarts the enter animation
  card.classList.add('enter');

  preview(state, null);
  locked = false;
}

function tiltCard(distance, smoothly) {
  tilt = distance;
  card.style.transition = smoothly ? 'transform .3s ease-out' : 'none';
  card.style.transform = distance ? `translateX(${distance}px) rotate(${distance * 0.05}deg)` : '';

  let side = null;
  if (distance < -TILT_SHOWS) side = 'left';
  if (distance > TILT_SHOWS) side = 'right';

  if (side) {
    stamp.textContent = CARDS_BY_ID[state.card][side].name;
    stamp.style.left = side === 'right' ? '12px' : 'auto';
    stamp.style.right = side === 'left' ? '12px' : 'auto';
  }
  stamp.style.opacity = side ? Math.min(1, (Math.abs(distance) - 10) / 20) : 0;

  if (side !== previewed) {
    previewed = side;
    preview(state, side);
  }
}

const OUTCOME_SHOWS = 3000; // ms before the next card comes by itself
let outcomeTimer = null;

function continueAfterOutcome() {
  clearTimeout(outcomeTimer);
  outcomeTimer = null;
  hideOutcome();
  if (state.ending) endRound();
  else renderCard();
}

function afterChoice(side) {
  const before = { ...state };
  const choice = CARDS_BY_ID[state.card][side];
  choose(state, side);
  previewed = null;
  tilt = 0;
  stamp.style.opacity = 0;
  preview(state, null);
  renderStats(state);
  if (choice.ending) {
    setTimeout(() => endRound(), 380);
    return;
  }
  showOutcome(choice, before, state);
  outcomeTimer = setTimeout(continueAfterOutcome, OUTCOME_SHOWS);
}

function play(side) {
  if (!intro.hidden) return;
  if (outcomeTimer) return continueAfterOutcome();
  if (locked || state.ending) return;
  stopGuide();
  locked = true;

  const direction = side === 'left' ? -1 : 1;
  card.classList.remove('enter');
  tiltCard(direction * Math.max(60, Math.abs(tilt)), false);
  void card.offsetWidth; // the flight starts from the tilted position
  card.style.transition = 'transform .26s ease-in, opacity .26s';
  card.style.transform = `translateX(${direction * 130}%) rotate(${direction * 22}deg)`;
  card.style.opacity = 0;

  setTimeout(() => afterChoice(side), 250);
}

let drag = null;

card.addEventListener('pointerdown', (event) => {
  if (locked || event.button) return;
  stopGuide();
  drag = { start: event.clientX, time: event.timeStamp, pointer: event.pointerId };
  try {
    card.setPointerCapture(event.pointerId);
  } catch {
    // The finger already lifted
  }
});

card.addEventListener('pointermove', (event) => {
  if (drag?.pointer === event.pointerId && !locked) tiltCard(event.clientX - drag.start);
});

function release(event) {
  if (drag?.pointer !== event.pointerId) return;
  const distance = event.clientX - drag.start;
  const speed = Math.abs(distance) / Math.max(1, event.timeStamp - drag.time);
  drag = null;

  const enough =
    Math.abs(distance) > DRAG_ENOUGH ||
    (Math.abs(distance) > FLICK.distance && speed > FLICK.speed);
  if (event.type === 'pointerup' && enough) play(distance < 0 ? 'left' : 'right');
  else if (!locked) tiltCard(0, true);
}
card.addEventListener('pointerup', release);
card.addEventListener('pointercancel', release);

for (const [side, button] of Object.entries(buttons)) {
  button.addEventListener('click', () => play(side));
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || locked) return;
    stopGuide();
    tiltCard(side === 'left' ? -34 : 34, true);
  });
  button.addEventListener('pointerleave', () => {
    if (!locked && !drag) tiltCard(0, true);
  });
}

/* --- Controls: arrow keys. Held down shows the effect, release chooses. --- */

const ARROWS = { ArrowLeft: 'left', ArrowRight: 'right' };
let heldArrow = null;

function cancelArrow() {
  if (!heldArrow) return;
  heldArrow = null;
  tiltCard(0, true);
}

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') cancelArrow();
  const side = ARROWS[event.key];
  if (!side || !intro.hidden || endingScreen.open) return;
  event.preventDefault();
  if (outcomeTimer) return continueAfterOutcome();
  if (event.repeat || locked) return;
  stopGuide();
  heldArrow = side;
  tiltCard(side === 'left' ? -60 : 60, true);
});

addEventListener('keyup', (event) => {
  const side = ARROWS[event.key];
  if (!side || side !== heldArrow) return;
  heldArrow = null;
  play(side);
});

addEventListener('blur', cancelArrow);

/* --- Guide: the first card sways by itself until the player touches it --- */

let guided = false;
let timers = [];

function stopGuide() {
  if (guided) return;
  guided = true;
  timers.forEach(clearTimeout);
  if (!locked) tiltCard(0, true);
}

function guide() {
  if (guided || reducedMotion.matches) return;
  const sway = (delay, distance) =>
    setTimeout(() => {
      card.classList.remove('enter');
      tiltCard(distance, true);
      card.style.transition = 'transform .6s ease-in-out';
    }, delay);
  timers = [sway(1100, -62), sway(2300, 62), sway(3500, 0), setTimeout(guide, 6500)];
}

element('collection').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  showEnding(button.dataset.id, memory);
  endingScreen.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

const collectionBox = element('collection-box');
collectionBox.addEventListener('toggle', () => {
  if (!collectionBox.open) return;
  const behavior = reducedMotion.matches ? 'auto' : 'smooth';
  collectionBox.scrollIntoView({ behavior, block: 'start' });
});

// Esc closes the dialog without a new round, so start one here
endingScreen.addEventListener('close', () => {
  if (state.ending) start();
});

function endRound() {
  const newRecord = state.score > memory.record;
  memory.endings[state.ending] = (memory.endings[state.ending] || 0) + 1;
  memory.record = Math.max(memory.record, state.score);
  memory.recentCards = state.seen.slice(-30);
  save();

  showEnding(state.ending, memory);
  showResult(state, memory, newRecord);
  collectionBox.open = false;
  endingScreen.showModal();
  // Focus goes to the new round button; show the ending from the top anyway
  endingScreen.scrollTop = 0;
}

function start() {
  state = newGame(memory.recentCards);
  resetStats();
  previewed = null;
  tilt = 0;
  endingScreen.close();
  renderStats(state);
  renderCard();
}

element('outcome').addEventListener('click', () => outcomeTimer && continueAfterOutcome());
element('new-round').addEventListener('click', start);
element('on-stands').innerHTML = boat() + stands;
element('floating').innerHTML = `<g>${boat()}</g>`;
/* The intro lies on the table in the card's place until the summer starts */
function closeIntro() {
  intro.hidden = true;
  document.body.classList.remove('intro-open');
  guide();
}
element('start-summer').addEventListener('click', closeIntro);
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !intro.hidden) closeIntro();
});

start();
document.body.classList.add('intro-open');
