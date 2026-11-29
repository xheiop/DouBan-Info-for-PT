import neostandard from 'neostandard';
import globals from 'globals';

export default [
  ...neostandard({
    ignores: ['dist/**', 'build/**'],
    // .ts 文件走 typescript-eslint 的解析器与规则
    ts: true,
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
    files: ['scripts/**', '*.config.{js,ts}'],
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
