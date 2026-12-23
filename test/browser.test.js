/* Plays rounds in a browser and checks that every card and ending fits on a phone screen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { chromium } = require('playwright');
const { load } = require('../tools/load');

const PAGE = `file://${path.join(__dirname, '../src/index.html')}`;
const { CARDS, ENDINGS } = load(['data.js'], ['CARDS', 'ENDINGS']);
let browser;
test.before(async () => {
  browser = await chromium.launch();
});
test.after(() => browser.close());

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

/* Opens the game and shows a card or an ending. The page scripts share one global scope. */
async function openAt(changes, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = trackErrors(page);
  await page.goto(PAGE);
  await page.evaluate((changes) => {
    closeIntro();
    stopGuide();
    state = { ...state, ...changes };
    if (state.ending) endRound();
    else renderCard();
  }, changes);
  return { page, errors };
}

function measureCard() {
  const id = (name) => document.getElementById(name);
  const buttons = [...document.querySelectorAll('#buttons button')];
  const invoice = document.querySelector('.invoice');
  const problems = [];
  // The text scrolls only when the user's text size is larger than the default
  if (id('content').scrollHeight > id('content').clientHeight) problems.push('text does not fit');
  if (id('picture').clientHeight < 110) problems.push('picture too small');
  for (const stat of document.querySelectorAll('.stat')) {
    if (stat.scrollWidth > stat.clientWidth) problems.push(`${stat.id} does not fit`);
  }
  if (invoice && invoice.scrollHeight > invoice.clientHeight) problems.push('invoice does not fit');
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page too wide');
  if (id('buttons').getBoundingClientRect().bottom > innerHeight)
    problems.push('buttons off screen');
  if (buttons.some((button) => button.scrollWidth > button.clientWidth)) {
    problems.push('button text does not fit');
  }
  return problems;
}

async function drag(page, distance) {
  await page.mouse.move(187, 300);
  await page.mouse.down();
  await page.mouse.move(187 + distance, 305, { steps: 6 });
  await page.mouse.up();
  await page.mouse.move(187, 120);
}

const CONTROLS = {
  drag: (page, left) => drag(page, left ? -120 : 120),
  arrow: (page, left) => page.keyboard.press(left ? 'ArrowLeft' : 'ArrowRight'),
  button: (page, left) => page.tap(left ? '#left-button' : '#right-button'),
};

async function playRound(page) {
  const ending = page.locator('#ending');
  while (await ending.isHidden()) {
    const left = Math.random() < 0.5;
    const control = Object.keys(CONTROLS)[Math.floor(Math.random() * 3)];
    const before = await page.innerText('#text');
    await CONTROLS[control](page, left);
    await page.waitForTimeout(700);
    // Skip the outcome half the time, otherwise let it pass by itself
    if (await page.locator('#outcome').isVisible()) {
      if (Math.random() < 0.5) await page.click('#outcome');
      await page.locator('#outcome').waitFor({ state: 'hidden' });
      await page.waitForTimeout(300);
    }
    if (await ending.isHidden()) {
      assert.notEqual(await page.innerText('#text'), before, `${control} did not change the card`);
    }
  }
}

test('rounds can be played with every control, and progress is saved', async () => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    hasTouch: true,
  });
  const page = await context.newPage();
  const errors = trackErrors(page);
  await page.goto(PAGE);
  await page.click('#start-summer');

  for (let round = 0; round < 3; round++) {
    await playRound(page);
    await page.click('#new-round');
    await page.waitForTimeout(350);
  }

  const readSave = () => localStorage.getItem('vesille-v1');
  const saved = await page.evaluate(readSave);
  await page.reload();
  assert.ok(saved);
  assert.equal(await page.evaluate(readSave), saved);
  await page.keyboard.press('Escape');

  await page.waitForTimeout(300);
  const before = await page.innerText('#text');
  await drag(page, 18);
  await page.waitForTimeout(600);
  assert.equal(await page.innerText('#text'), before, 'a small drag chose the card');

  await context.close();
  assert.deepEqual(errors, []);
});

test('a choice shows its real effect before the next card', async () => {
  const { page, errors } = await openAt({ card: 'battery' }, { width: 360, height: 600 });
  await page.click('#left-button');
  const outcome = page.locator('#outcome');
  await outcome.waitFor();
  assert.equal(await page.innerText('#outcome-choice'), 'Osta uusi akku');
  assert.equal(
    await page.innerText('#outcome-verses'),
    'Uusi akku, uusi lasku,\nkukkaro kevyt kuin kaarna.',
  );
  const stats = await page.innerText('#outcome-stats');
  assert.match(stats, /Rahat\s+▼\s+−12/);
  assert.match(stats, /Vene\s+▲\s+\+8/);
  assert.match(await page.innerText('#outcome-time'), /^1 viikko kului/);
  const box = await outcome.boundingBox();
  assert.ok(box.y + box.height <= 600, 'outcome fits on the screen');
  await page.keyboard.press('ArrowRight');
  await outcome.waitFor({ state: 'hidden' });
  assert.notEqual(
    await page.innerText('#text'),
    'Akku on tyhjä. Laturi on rikki. Sulake paloi, kun tarkistit laturia.',
  );
  await page.close();
  assert.deepEqual(errors, []);
});

test('Esc on the ending screen starts a new round', async () => {
  const { page, errors } = await openAt({ ending: 'haulOut' }, { width: 360, height: 640 });
  assert.equal(await page.locator('#ending').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#ending').isHidden(), true);
  assert.equal(await page.innerText('#name'), 'Lemminkäinen');
  await page.close();
  assert.deepEqual(errors, []);
});

test('every card fits on a phone screen', async () => {
  for (const viewport of [
    { width: 360, height: 600 },
    { width: 390, height: 664 },
    { width: 844, height: 340 },
  ]) {
    for (const { id } of CARDS) {
      const { page, errors } = await openAt({ card: id }, viewport);
      assert.deepEqual(
        [...errors, ...(await page.evaluate(measureCard))],
        [],
        `${id} ${viewport.width}`,
      );
      await page.close();
    }
  }
});

test('the first view of every ending fits on the screen, down to the link to the collection', async () => {
  for (const viewport of [
    { width: 360, height: 600 },
    { width: 844, height: 340 },
  ]) {
    for (const { id } of ENDINGS) {
      const { page, errors } = await openAt({ ending: id, afloat: true, score: 3 }, viewport);
      const bottom = await page.evaluate(
        () => document.getElementById('collection-box').getBoundingClientRect().bottom,
      );
      assert.ok(bottom <= viewport.height, `${id} ${viewport.width}`);
      await page.close();
      assert.deepEqual(errors, []);
    }
  }
});
