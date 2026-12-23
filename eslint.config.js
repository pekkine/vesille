const js = require('@eslint/js');
const globals = require('globals');

// Page scripts share one global scope: each file lists the names it uses from earlier files
const shared = (...names) => Object.fromEntries(names.map((name) => [name, 'readonly']));

module.exports = [
  { ignores: ['node_modules/'] },
  js.configs.recommended,
  {
    rules: {
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-lines': ['error', 300],
      'max-lines-per-function': ['error', 60],
      'no-nested-ternary': 'error',
    },
  },
  {
    files: ['src/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: globals.browser,
    },
    rules: {
      // Top-level names are used by the files after this one
      'no-unused-vars': ['error', { vars: 'local' }],
    },
  },
  {
    // Content and drawings are data, not logic
    files: ['src/data.js', 'src/images.js'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  {
    files: ['src/engine.js'],
    languageOptions: { globals: shared('CARDS') },
  },
  {
    files: ['src/render.js'],
    languageOptions: {
      globals: shared(
        'CARDS_BY_ID',
        'CHARACTERS',
        'ENDINGS',
        'ENDING_IMAGES',
        'END_WEEK',
        'INVOICE',
        'START_WEEK',
        'effectOf',
        'summerLeft',
        'svg',
      ),
    },
  },
  {
    files: ['src/ui.js'],
    languageOptions: {
      globals: shared(
        'CARDS_BY_ID',
        'boat',
        'choose',
        'element',
        'fillCard',
        'newGame',
        'preview',
        'hideOutcome',
        'renderStats',
        'resetStats',
        'showOutcome',
        'showEnding',
        'showResult',
        'stands',
      ),
    },
  },
  {
    files: ['tools/**/*.js', 'test/**/*.js', 'eslint.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node,
    },
  },
  {
    // Functions passed to page.evaluate run in the page
    files: ['test/browser.test.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...shared('endRound', 'renderCard', 'stopGuide', 'introScreen'),
        state: 'writable',
      },
    },
  },
];
