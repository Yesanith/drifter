// Only real mistakes, no opinions about style.
import globals from 'globals';

export default [{
  files: ['**/*.js'],
  languageOptions: {
    ecmaVersion: 2024, sourceType: 'module',
    globals: { ...globals.browser, friendStore: 'readonly' } // friendStore: Steam's own
  },
  rules: {
    'no-undef': 'error', 'no-const-assign': 'error', 'no-dupe-keys': 'error', 'no-redeclare': 'error',
    'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }]
  }
}];
