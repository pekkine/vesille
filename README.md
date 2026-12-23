# Vesille venosen mieli

*Ensi viikolla, hyvinki?*

A browser card game about the joys of owning a boat. Lemminkäinen tries to get the boat in the water before the autumn haul-out. It usually doesn't work out.

![Lemminkäinen and the boat on its stands](src/preview.png)

Swipe the card left or right, Reigns style. Money, summer, nerves and the boat wear down. The lines are in Kalevala metre, and the game is in Finnish.

## Running

`npm start` serves `src/` locally and prints the address to open. The game itself has no dependencies or build step.

A push to main runs lint and tests and publishes `src/` to GitHub Pages (`.github/workflows/pages.yml`). In the repo settings, choose *Pages → Source: GitHub Actions*. For a link preview image, add `og:url` and `og:image` with the full URL of `preview.png` to `src/index.html`. `tools/preview.html` is the template for `src/preview.png`: take a 1200 × 630 screenshot of it.

## Editing

`npm install` installs the development tools: ESLint, Prettier, serve and Playwright with its Chromium. Card structure, verse rules and balance goals are in `CLAUDE.md`.

| File | Contents |
|---|---|
| `src/index.html` | markup; loads the files below |
| `src/data.js` | cards, Ilmarinen's invoice and endings |
| `src/images.js` | portraits and ending images (SVG) |
| `src/engine.js` | rules and balance tuning (`TUNING`) |
| `src/render.js` | draws stats, cards and the ending screen |
| `src/ui.js` | game state on the page, controls, saving and startup |
| `src/style.css` | styles |

- `npm test` checks rules, verses, content and balance goals, and plays the game in a browser to check that every card fits on a phone screen.
- `npm run lint` runs ESLint and checks Prettier formatting.
- `npm run sim` plays 20,000 rounds with three player types and shows how the rounds end.
- `npm run kalevalidate` checks the metre of the game's verses.

## Kalevala metre

`tools/kalevalidate.js` syllabifies a verse and checks the metre: syllable count, long and short first syllables, caesura, monosyllables at the end and a long vowel at the end.

```sh
node tools/kalevalidate.js "Vesille venosen mieli" "Käytän päätä, en päätettä"
```

Mark compound boundaries with `|` (`paalu|solmu`), since the checker doesn't recognize compounds by itself. A dot forces a syllable break (`vasta.usta`). The marks don't show in the game.

The metre guides are the Claude skill `.claude/skills/kalevalamitta/` (in Finnish); start with `SKILL.md`. They summarize the guide pages of Kalevalaisen Runokielen Seura (Tiera Laitinen and Aulis Rintala).

Two more skills support writing content: `.claude/skills/kalevala/` covers the Kalevala's characters, relations and plots, with the Kalevala (1849) on Project Runeberg as the source, and `.claude/skills/veneily/` the everyday troubles of boat owners, with sources.
