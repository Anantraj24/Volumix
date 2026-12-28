import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist/**', '.prerender/**', 'playwright-report/**', 'test-results/**'] },
  { files: ['src/**/*.{ts,tsx}', 'vite.config.ts'], languageOptions: { globals: globals.browser, parser: tseslint.parser }, plugins: { 'react-hooks': hooks, '@typescript-eslint': tseslint.plugin }, rules: { ...js.configs.recommended.rules, ...tseslint.configs.recommended.at(-1).rules, 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' } },
]
