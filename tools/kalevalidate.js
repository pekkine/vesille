/*
 * Checks that verses are in Kalevala metre. Rules: .claude/skills/kalevalamitta/02-mittasaannot.md
 *
 *   node tools/kalevalidate.js                        checks all verses in the game (-v also shows the valid ones)
 *   node tools/kalevalidate.js "Vesille venosen mieli"  checks the given verses
 *
 * In a verse, | marks a compound boundary (paalu|solmu) and . a forced syllable break (vasta.usta).
 * Messages are in Finnish to match the terms in the kalevalamitta skill.
 */
const { load } = require('./load');

const VOWELS = 'aeiouyäö';
const DIPHTHONGS = [
  'ai',
  'ei',
  'oi',
  'ui',
  'yi',
  'äi',
  'öi',
  'au',
  'ou',
  'eu',
  'iu',
  'ey',
  'iy',
  'äy',
  'öy',
];
const FIRST_SYLLABLE_DIPHTHONGS = ['uo', 'ie', 'yö']; // diphthongs only in a word's first syllable

const isVowel = (letter) => VOWELS.includes(letter);
const isShort = (syllable) => /^[^aeiouyäö]*[aeiouyäö]$/.test(syllable);
const hasLongVowel = (syllable) => /([aeiouyäö])\1/.test(syllable);
const hasTwoVowels = (syllable) => /[aeiouyäö]{2}/.test(syllable);

// Two vowels share a syllable if they are long, a diphthong, or uo/ie/yö in the first syllable
const joinsVowels = (pair, firstSyllable) =>
  pair[0] === pair[1] ||
  DIPHTHONGS.includes(pair) ||
  (firstSyllable && FIRST_SYLLABLE_DIPHTHONGS.includes(pair));

/* Syllabifies the part of a word between forced breaks */
function syllabifyPart(part, wordStart) {
  const syllables = [];
  let i = 0;
  while (i < part.length) {
    let consonants = '';
    while (i < part.length && !isVowel(part[i])) consonants += part[i++];
    if (i >= part.length) {
      syllables[syllables.length - 1] += consonants;
      break;
    }
    // Only the last consonant starts the new syllable, the rest close the previous one
    if (consonants.length > 1 && syllables.length) {
      syllables[syllables.length - 1] += consonants.slice(0, -1);
      consonants = consonants.slice(-1);
    }

    let nucleus = part[i++];
    const firstSyllable = wordStart && !syllables.length;
    if (isVowel(part[i]) && joinsVowels(nucleus + part[i], firstSyllable)) nucleus += part[i++];
    syllables.push(consonants + nucleus);
  }
  return syllables;
}

function syllabify(word) {
  const syllables = [];
  for (const part of word.split('.')) syllables.push(...syllabifyPart(part, !syllables.length));
  return syllables;
}

/* Splits a verse into words and compound parts: [{ word, syllables, compound }] */
function splitVerse(verse) {
  const clean = verse
    .toLowerCase()
    .replace(/-/g, '')
    .replace(/[^a-zåäö|. ]/g, ' ')
    .replace(/\.(?=\s|$)/g, '')
    .trim();
  return clean.split(/\s+/).flatMap((written) => {
    const parts = written.split('|');
    return parts.map((word) => ({ word, syllables: syllabify(word), compound: parts.length > 1 }));
  });
}

function checkFirstSyllable(word, first, position, result) {
  const rising = position % 2 !== 0;
  if (rising && isShort(first)) result.errors.push(`${word}: lyhyt nousussa ${position}`);
  if (!rising && !isShort(first)) result.errors.push(`${word}: pitkä laskussa ${position}`);
  if (!rising) result.brokenVerse = true;
}

function checkMonosyllable(word, position, result) {
  const rising = position % 2 !== 0;
  if (position >= 8) result.errors.push('yksitavu lopussa');
  if (!rising && position > 2 && hasTwoVowels(word)) {
    result.notes.push(`pitkä yksitavu laskussa: ${word}`);
  }
}

function checkWord({ word, syllables, compound }, position, result) {
  if (syllables.length > 1 && position >= 3)
    checkFirstSyllable(word, syllables[0], position, result);
  if (syllables.length === 1) checkMonosyllable(word, position, result);
  if (syllables.length === 4 && position === 3 && !compound) result.errors.push(`kesuura: ${word}`);
}

// Same initial consonant, or any two words starting with a vowel
function hasAlliteration(words) {
  const initials = words
    .filter((word) => word.syllables.length > 1 || word.compound)
    .map(({ word }) => (isVowel(word[0]) ? 'vowel' : word[0]));
  return new Set(initials).size < initials.length;
}

/* Returns errors (break the metre) and notes (allowed but poor style) */
function check(verse) {
  const words = splitVerse(verse);
  const syllables = words.flatMap((word) => word.syllables);
  const result = { errors: [], notes: [], brokenVerse: false };

  const extra = syllables.length - 8;
  if (extra < 0 || extra > 1) result.errors.push(`tavuja ${syllables.length}`);
  if (extra === 1) result.notes.push('9 tavua');

  // Positions count from the end: the last syllable is always 8, an extra one stays in the first foot
  let position = 1 - extra;
  for (const word of words) {
    checkWord(word, position, result);
    position += word.syllables.length;
  }

  if (hasLongVowel(syllables.at(-1))) result.errors.push('pitkä vokaali lopussa');
  const longLaterVowels = words.flatMap((word) => word.syllables.slice(1)).filter(hasLongVowel);
  if (longLaterVowels.length > 1)
    result.notes.push(`${longLaterVowels.length} pitkää jälkivokaalia`);

  return {
    ...result,
    syllabified: words.map((word) => word.syllables.join('-')).join(' '),
    alliteration: hasAlliteration(words),
  };
}

function checkGiven(verses) {
  let invalid = 0;
  for (const verse of verses) {
    const { errors, notes, syllabified } = check(verse);
    if (errors.length) invalid++;
    console.log(
      errors.length ? 'VIRHE' : 'ok   ',
      `${verse}   ${syllabified}   ${[...errors, ...notes].join('; ')}`,
    );
  }
  return invalid;
}

/* Every verse in the game with where it is: cards, outcome cards of choices and endings */
function gameVerses() {
  const { CARDS, ENDINGS } = load(['data.js'], ['CARDS', 'ENDINGS']);
  const choices = CARDS.flatMap((card) =>
    ['left', 'right'].map((side) => ({
      id: `${card.id}/${side}`,
      verses: card[side].verses || [],
    })),
  );
  return [...CARDS, ...choices, ...ENDINGS].flatMap(({ id, verses }) =>
    verses.map((verse) => ({ id, verse })),
  );
}

function checkGame(showAll) {
  const rows = gameVerses().map(({ id, verse }) => ({ id, verse, ...check(verse) }));

  for (const { id, verse, syllabified, errors, notes } of rows) {
    if (!showAll && !errors.length && !notes.length) continue;
    const prefix = errors.length ? 'VIRHE ' : '';
    const note = notes.length ? `(${notes.join('; ')})` : '';
    console.log(prefix + id.padEnd(20), verse.padEnd(34), syllabified, errors.join('; '), note);
  }

  const invalid = rows.filter((row) => row.errors.length).length;
  const share = (test) => (rows.filter(test).length / rows.length).toFixed(2);
  console.log({
    verses: rows.length,
    errors: invalid,
    alliteration: share((row) => row.alliteration),
    brokenVerses: share((row) => row.brokenVerse),
  });
  return invalid;
}

module.exports = { check, syllabify, gameVerses };

if (require.main === module) {
  const args = process.argv.slice(2);
  const verses = args.filter((arg) => arg !== '-v');
  const invalid = verses.length ? checkGiven(verses) : checkGame(args.includes('-v'));
  process.exitCode = invalid ? 1 : 0;
}
