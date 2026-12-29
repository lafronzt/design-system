import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

/** Selectors that detect unauthorised hard-coded visual values in consuming code. */
const noHardcodedVisuals = [
  {
    selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
    message: 'Hard-coded hex colour. Use a design token: var(--om-color-…) or cssVar().',
  },
  {
    selector: 'Literal[value=/^(rgb|rgba|hsl|hsla|oklch|oklab)\\(/]',
    message: 'Hard-coded colour function. Use a design token.',
  },
  {
    selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{6}\\b/]',
    message: 'Hard-coded hex colour in template string. Use a design token.',
  },
  {
    selector:
      'JSXAttribute[name.name="style"] Property[key.name=/^(color|background|backgroundColor|borderColor|fill|stroke|outlineColor)$/] > Literal[value=/^(?!var\\(|currentColor|inherit|transparent|none|Highlight|ButtonText)/]',
    message: 'Inline colour must reference a token (var(--om-…)).',
  },
  {
    selector:
      'JSXAttribute[name.name="style"] Property[key.name=/^(margin|padding|gap|fontSize|borderRadius|top|left|right|bottom|inset|zIndex)[A-Za-z]*$/] > Literal[value=/^-?[0-9.]+(px|rem|em)$/]',
    message:
      'Raw length in inline style. Use var(--om-space-*), var(--om-radius-*), var(--om-font-size-*), var(--om-z-index-*).',
  },
  {
    selector:
      'JSXAttribute[name.name="style"] Property[key.name=/^(zIndex)$/] > Literal[value=/^[0-9]+$/]',
    message: 'Raw z-index. Use var(--om-z-index-*).',
  },
];

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.astro/**',
      '**/coverage/**',
      '**/test-results/**',
      '**/playwright-report/**',
      'packages/tokens/dist/**',
      '**/*.astro',
      '**/*.d.ts',
      'scripts/.shot.mjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': react, 'jsx-a11y': jsxA11y },
    rules: {
      ...react.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      // role="list" on list-style:none lists is intentional: restores list semantics in Safari/VoiceOver.
      'jsx-a11y/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-restricted-syntax': ['error', ...noHardcodedVisuals],
    },
  },
  {
    // Node scripts, configs and tests may use literals freely.
    files: [
      'scripts/**',
      'tests/**',
      'skills/**',
      '*.config.{js,ts,mjs}',
      '**/*.test.{ts,tsx}',
      'examples/**/build.mjs',
      'apps/docs/astro.config.mjs',
    ],
    languageOptions: { globals: { ...globals.node } },
    rules: { 'no-restricted-syntax': 'off', '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    // Primitive token definitions are the one place raw values are legitimate.
    files: ['scripts/generate-ramps.mjs', 'scripts/build-tokens.mjs'],
    rules: { 'no-restricted-syntax': 'off' },
  },
);
