import tairlwindcss from '@tailwindcss/vite'

/** @type {import('eslint').Linter} */
const linter = {
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'warn',
    'react/jsx-no-useless-fragment': 'error',
    'react/jsx-props-no-duplicates': 'error',
    'import/order': ['error', { pathGroups: [{ pattern: '@/*', type: 'path', path: '@/*' }] }],
  },
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    parser: '@typescript-eslint/parser',
    parserOptions: {
      project: './tsconfig.json',
    },
  },
}

export default linter
