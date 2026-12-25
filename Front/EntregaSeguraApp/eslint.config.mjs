// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const PASTA_ACIMA = { regex: '^\\.\\./', message: 'Use o caminho com @app, que não muda quando o arquivo muda de lugar.' };
const FEATURES = { regex: '^@app/features/', message: 'As dependências vão de features para core e de core para shared, nunca ao contrário.' };
const CORE = { regex: '^@app/core/', message: 'shared não pode depender de core.' };
const INTERIOR_DE_FEATURE = {
  regex: '^@app/features/[^/]+/',
  message: 'Use o que a outra feature expõe no index.ts, como em @app/features/moradores.'
};

/** @param {...{ regex: string, message: string }} patterns */
const semImportar = (...patterns) => ({ 'no-restricted-imports': /** @type {const} */ (['error', { patterns }]) });

export default defineConfig([
  { ignores: ['dist/', '.angular/'] },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended, tseslint.configs.stylistic, angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
    }
  },
  { files: ['src/app/shared/**/*.ts'], rules: semImportar(PASTA_ACIMA, FEATURES, CORE) },
  { files: ['src/app/core/**/*.ts'], rules: semImportar(PASTA_ACIMA, FEATURES) },
  { files: ['src/app/features/**/*.ts'], rules: semImportar(PASTA_ACIMA, INTERIOR_DE_FEATURE) },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility]
  }
]);
