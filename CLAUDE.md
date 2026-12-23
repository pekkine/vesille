# Vesille venosen mieli

A Finnish Reigns-style card game about owning a boat. A static page with no dependencies: `src/index.html` loads the other files in `src/` directly. On every push to main, GitHub Actions runs lint and tests and publishes `src/` to GitHub Pages.

Commands, files and how to use the verse checker: @README.md

- Keep the code simple: the game has no framework, bundler or npm packages. npm packages are only for development tools.
- `src/engine.js` doesn't touch the DOM, and `state` is plain JSON, because the simulator runs the same code. Keep it that way.

## Commands

- `npm install` once; it also downloads Playwright's Chromium for the browser test.
- `npm start`, `npm test`, `npm run lint`, `npm run sim`, `npm run kalevalidate`.

## Where code goes

- `src/data.js` cards, invoice and endings; `src/images.js` SVG drawings.
- `src/engine.js` rules, no DOM. `src/render.js` draws from the state but never changes it. `src/ui.js` owns the state on the page: controls, saving and startup.
- `src/style.css` styles, `src/index.html` markup. `tools/` Node scripts, `test/` `*.test.js` files for `node:test`.
- The page files share one global scope. A new file in `src/` gets a `<script>` tag in `src/index.html` after the files it uses, and the names it uses go into `eslint.config.js`.

## Code rules

- ESLint recommended, and as errors: complexity 10, max-depth 3, max-lines 300, max-lines-per-function 60, no-nested-ternary. `src/data.js` and `src/images.js` are data: no line limits and no Prettier.
- Fix lint errors for real, don't silence them. A hook runs `eslint --fix` and `prettier --write` on every edited JS file.
- No dead code, duplicates, needless abstractions, fallbacks or comments that repeat the code.
- `stat` means a game value (money, summer, nerves, boat condition); `verses` means the Kalevala verses, and `kalevalidate` is their checker.

## Language

- Everything the player sees is in Finnish: card texts, verses, button labels, ending names, UI text and meta descriptions.
- Code, comments, docs and tool output are in English. Exceptions: the skills in `.claude/skills/`, which are Finnish source material, and the verse checker's messages, which use Finnish metre terms.
- Character ids are short forms of the Kalevala names (`vaino`, `ilmari`).

## Verses

All verses in `verses` fields are in Kalevala metre. **A faulty verse is worse than prose.** Use the `kalevalamitta` skill before writing or checking verses.

- Run every verse through the checker. Don't trust your own syllabification.
- Mark compound words, otherwise a faulty verse can pass. The checker doesn't judge style or grammar either.
- Cards and choices have 2 verses, endings 3–4. The situation description `text` is prose.

## Content and tone

- The humour comes from situations a boat owner recognizes. Dry, matter-of-fact tone; the joke is never explained. The `veneily` skill lists real boat-owner troubles with sources.
- Failure is the point of the game: most rounds end before the boat is launched.
- No real company or product names. In use: Hiiden Rauta, Venetarvike Vellamo, Kauppatorvi, Pusteri and others.
- The characters are from the Kalevala, apart from a few everyday figures like Pena from Kauppatorvi. Check their roles and relations with the `kalevala` skill. Ilmarinen always promises ”ensi viikolla”.
- The player is Lemminkäinen, and Kyllikki is his wife, as in the Kalevala. Väinämöinen is the neighbour with the shiny Pusteri. Inventions like this are fine where the Kalevala says nothing.
- The name is ”Vesille venosen mieli”, and the subtitle ”Ensi viikolla, hyvinki?”.

## Adding a card

Card and choice fields are explained at the top of `src/data.js`.

```js
{
  id: 'newCard', character: 'louhi', weight: 2,
  when: (state) => state.week >= 24,
  text: 'Tilanne proosana.',
  verses: ['Ensimmäinen säe,', 'toinen säe.'],
  left: { name: 'Vasen valinta', verses: ['Mitä tapahtui,', 'kuivasti.'], effect: { money: -12, condition: 9 } },
  right: { name: 'Oikea valinta', verses: ['Mitä seurasi,', 'kuivasti.'], effect: { nerves: -8 }, extraWeeks: 1 },
},
```

Both choices must hurt somehow. The button text must fit a 360 px screen, about 25 characters. A choice's `verses` tell dryly what it did; the outcome card shows them.

The card's `character` is whoever speaks the verses: another character addressing the player, or the player's own thoughts (`lemmi`).

A new ending needs a row in `ENDINGS` and an image with the same id in `ENDING_IMAGES`, and some card (`ending`) or `checkEnding` must trigger it.

## Balance

Goal: a median of 0–1 weeks afloat, and 2+ weeks in about one round in five. A round is 10–20 cards, or 2–5 minutes. Run `npm run sim` whenever you change cards. Adjust the `TUNING` factors (`engine.js`) first, then individual cards. `npm test` checks these goals.

## UI

- The intro screen tells the setting and the rules in a few lines; there is no other instruction text. The first card sways by itself to show what to do.
- All controls always work: dragging, arrow keys and the two buttons. The dots above the stats show the size of the effect, not its direction. After the choice, an outcome card shows the real changes and the weeks that passed for 3 s; any input skips it. While the intro or the outcome card is shown, it covers the card and the buttons, and the landscape darkens.
- One panel holds the three stats, which show their value in %, and the summer as a timeline from May Day to the haul-out, with the month changes marked. The weeks left are not written out; the outcome card tells them.
- Must fit a 360×600 screen without scrolling, and a phone on its side (844×340), where the panel is on the left, as tall as the card and the buttons together, and the buttons stay under the card. Safari 26 tints its top bar with the body background and the bottom bar with `#bottom-tint`. Keep them matching the landscape. Font sizes are in `rem` and the page follows the OS text size (`text-scale`); with larger text, the card text scrolls. `prefers-reduced-motion` is respected.
- The first view of the ending screen fills the screen: the ending, the result, the new round button and ”Loppuja löydetty”, which opens and closes the collection below it.
- Progress is saved in the `localStorage` key `vesille-v1`, always inside try/catch. Once published, don't change the key, the saved fields or the ending `id` values: players' collections would be lost.
