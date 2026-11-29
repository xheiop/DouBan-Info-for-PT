import neostandard from 'neostandard';
import globals from 'globals';

export default [
  ...neostandard({
    ignores: ['dist/**', 'build/**'],
  }),
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.greasemonkey,
        $j: 'readonly',
      },
    },
  },
  {
    files: ['scripts/**', '*.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    rules: {
      'no-use-before-define': 0,
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
    },
  },
];
