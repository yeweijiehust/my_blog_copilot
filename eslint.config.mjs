import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';

const tsProjectService = {
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: new URL('.', import.meta.url)
    }
  }
};

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  tsProjectService,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    ignores: ['dist', 'build', 'node_modules'],
    plugins: {
      react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y
    },
    settings: {
      react: {
        version: 'detect'
      }
    },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn'
    }
  }
);
