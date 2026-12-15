import { includeIgnoreFile } from '@eslint/compat';
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';

// Rules set to 'warn' have existing violations. They report as warnings until the code
// is cleaned up, so that lint can run in CI now. The library's selectors cannot be
// renamed without breaking its API, so the selector rules only warn as well.
const noUnusedVarsOptions = {
    // Event handlers bound in templates receive `$event` whether they use it or not.
    args: 'none',
    caughtErrors: 'none',
    ignoreRestSiblings: true,
    varsIgnorePattern: '^_',
    destructuredArrayIgnorePattern: '^_'
};

export default defineConfig([
    includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url)), 'Imported .gitignore patterns'),
    {
        files: ['**/*.{js,mjs}'],
        extends: [eslint.configs.recommended],
        languageOptions: {
            globals: globals.node
        },
        rules: {
            'no-unused-vars': ['warn', noUnusedVarsOptions]
        }
    },
    {
        files: ['**/*.{js,mjs,ts,mts}'],
        rules: {
            'padding-line-between-statements': [
                'warn',
                { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
                { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
                { blankLine: 'any', prev: ['case', 'default'], next: 'break' },
                { blankLine: 'any', prev: 'case', next: 'case' },
                { blankLine: 'always', prev: '*', next: 'return' },
                { blankLine: 'always', prev: 'block', next: '*' },
                { blankLine: 'always', prev: '*', next: 'block' },
                { blankLine: 'always', prev: 'block-like', next: '*' },
                { blankLine: 'always', prev: '*', next: 'block-like' },
                { blankLine: 'always', prev: ['import'], next: ['const', 'let', 'var'] }
            ]
        }
    },
    {
        files: ['**/*.{ts,mts}'],
        extends: [eslint.configs.recommended, tseslint.configs.recommended, angular.configs.tsRecommended],
        processor: angular.processInlineTemplates,
        rules: {
            '@angular-eslint/component-selector': [
                'warn',
                {
                    type: 'element',
                    prefix: 'p',
                    style: 'kebab-case'
                }
            ],
            '@angular-eslint/directive-selector': [
                'warn',
                {
                    type: 'attribute',
                    prefix: 'p',
                    style: 'camelCase'
                }
            ],
            '@angular-eslint/component-class-suffix': [
                'error',
                {
                    suffixes: ['']
                }
            ],
            '@angular-eslint/no-output-on-prefix': 'off',
            '@typescript-eslint/no-empty-object-type': 'off',
            '@typescript-eslint/no-unsafe-function-type': 'off',
            '@typescript-eslint/no-wrapper-object-types': 'off',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-inferrable-types': 'off',
            'arrow-body-style': ['warn', 'as-needed'],
            curly: 'off',
            '@typescript-eslint/member-ordering': [
                'warn',
                {
                    default: ['public-static-field', 'static-field', 'instance-field', 'public-instance-method']
                }
            ],
            'no-console': 'off',
            'prefer-const': 'off',
            // The library calls optional callbacks as `fn && fn()` and `cond ? a() : b()`.
            '@typescript-eslint/no-unused-expressions': ['warn', { allowShortCircuit: true, allowTernary: true }],
            '@typescript-eslint/no-unused-vars': ['warn', noUnusedVarsOptions],
            // Inline templates may render a non-breaking space on purpose.
            'no-irregular-whitespace': ['error', { skipTemplates: true }],
            '@typescript-eslint/no-unsafe-declaration-merging': 'warn',
            '@angular-eslint/prefer-inject': 'warn',
            '@angular-eslint/prefer-on-push-component-change-detection': 'warn',
            '@angular-eslint/prefer-standalone': 'warn',
            '@typescript-eslint/ban-ts-comment': 'warn',
            '@typescript-eslint/no-duplicate-enum-values': 'warn',
            '@typescript-eslint/no-non-null-asserted-optional-chain': 'warn',
            '@typescript-eslint/no-require-imports': 'warn',
            '@angular-eslint/no-empty-lifecycle-method': 'warn',
            '@angular-eslint/no-input-rename': 'warn',
            '@angular-eslint/no-output-native': 'warn',
            '@angular-eslint/no-output-rename': 'warn'
        }
    },
    {
        files: ['**/*.{js,mjs,ts,mts}'],
        rules: {
            'no-case-declarations': 'warn',
            'no-constant-binary-expression': 'warn',
            'no-constant-condition': 'warn',
            'no-duplicate-case': 'warn',
            'no-empty': 'warn',
            'no-extra-boolean-cast': 'warn',
            'no-fallthrough': 'warn',
            'no-prototype-builtins': 'warn',
            'no-regex-spaces': 'warn',
            'no-useless-assignment': 'warn',
            'no-useless-escape': 'warn',
            'no-var': 'warn'
        }
    },
    {
        files: ['**/*.html'],
        extends: [angular.configs.templateRecommended],
        rules: {
            '@angular-eslint/template/eqeqeq': [
                'warn',
                {
                    allowNullOrUndefined: true
                }
            ],
            '@angular-eslint/template/prefer-control-flow': 'warn'
        }
    },
    {
        // Test host components are declared inline and are not part of the public API.
        files: ['**/*.{spec,test}.ts'],
        rules: {
            '@angular-eslint/component-selector': 'off',
            '@angular-eslint/directive-selector': 'off',
            '@angular-eslint/prefer-inject': 'off',
            '@angular-eslint/prefer-on-push-component-change-detection': 'off',
            '@angular-eslint/prefer-standalone': 'off',
            '@angular-eslint/use-lifecycle-interface': 'off',
            // Tests read getters as statements to check that they do not throw.
            '@typescript-eslint/no-unused-expressions': 'off'
        }
    },
    {
        // Docs demos use selectors such as `basic-demo` that are not part of the library.
        files: ['apps/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': 'off',
            '@angular-eslint/directive-selector': 'off'
        }
    }
]);
