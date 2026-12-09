import js from '@eslint/js';
import globals from 'globals';
import pluginVue from 'eslint-plugin-vue';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import skipFormatting from 'eslint-config-prettier/flat';

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: [
      '**/dist/**',
      '**/dist-ssr/**',
      '**/coverage/**',
      '**/node_modules/**',
      'restore-lab9/**',
    ],
  },
  js.configs.recommended,
  {
    name: 'app/browser-globals',
    languageOptions: {
      globals: { ...globals.browser },
    },
    rules: {
      // TypeScript сам проверяет необъявленные идентификаторы — правило ESLint даёт ложные срабатывания.
      'no-undef': 'off',
    },
  },
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  skipFormatting,
);
