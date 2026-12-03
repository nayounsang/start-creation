import bam from '@bam.tech/eslint-plugin';
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const typeAwareConfigs = tseslint.configs.recommendedTypeChecked.map(
  (config) => ({
    ...config,
    files: config.files ?? ['**/*.{ts,tsx,mts}'],
  }),
);

export default defineConfig([
  globalIgnores([
    '.vite',
    'out',
    'coverage',
    'playwright-report',
    'test-results',
    '.agents/skills/**',
    '.claude/skills/**',
  ]),
  js.configs.recommended,
  ...typeAwareConfigs,
  reactHooks.configs.flat.recommended,
  reactRefresh.configs.vite,
  {
    files: ['**/*.{ts,tsx,mts}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { '@bam.tech': bam, 'jsx-a11y': jsxA11y },
    rules: {
      '@bam.tech/require-named-effect': 'error',
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
    },
  },
]);
