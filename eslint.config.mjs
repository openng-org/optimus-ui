import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';

// Existing violations are recorded in eslint-suppressions.json, so that new ones fail lint.
// Run `pnpm run lint:prune` after fixing some of them to remove their suppressions.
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
        linterOptions: {
            reportUnusedDisableDirectives: 'error'
        }
    },
    {
        files: ['**/*.{js,mjs}'],
        extends: [eslint.configs.recommended],
        languageOptions: {
            globals: globals.node
        },
        rules: {
            'no-unused-vars': ['error', noUnusedVarsOptions]
        }
    },
    {
        files: ['**/*.{ts,mts}'],
        extends: [eslint.configs.recommended, tseslint.configs.recommended, angular.configs.tsRecommended],
        processor: angular.processInlineTemplates,
        rules: {
            '@angular-eslint/component-selector': [
                'error',
                {
                    type: 'element',
                    prefix: 'p',
                    style: 'kebab-case'
                }
            ],
            '@angular-eslint/directive-selector': [
                'error',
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
            'arrow-body-style': ['error', 'as-needed'],
            curly: 'off',
            'no-console': 'off',
            'prefer-const': 'off',
            // The library calls optional callbacks as `fn && fn()` and `cond ? a() : b()`.
            '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
            '@typescript-eslint/no-unused-vars': ['error', noUnusedVarsOptions],
            '@angular-eslint/use-lifecycle-interface': 'error',
            // Inline templates may render a non-breaking space on purpose.
            'no-irregular-whitespace': ['error', { skipTemplates: true }]
        }
    },
    {
        files: ['**/*.html'],
        extends: [angular.configs.templateRecommended],
        rules: {
            '@angular-eslint/template/eqeqeq': [
                'error',
                {
                    allowNullOrUndefined: true
                }
            ]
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
    },
    {
        // Icon components use attribute selectors such as
        // `[data-p-icon="check"]` on purpose, so that they can be placed on an
        // `<svg>` (the issue's allowed alternative to changing them).
        files: ['packages/optimus-ui/src/icons/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': [
                'error',
                { type: 'attribute', prefix: 'data-p-icon', style: 'kebab-case' }
            ]
        }
    },
    {
        // A style class and an interface of the same name are merged on purpose:
        // the class carries the implementation and the interface is the exported
        // public type that consumers import (and can augment). Renaming either
        // would change the public type, so the merge stays.
        files: ['**/style/*style.ts'],
        rules: {
            '@typescript-eslint/no-unsafe-declaration-merging': 'off'
        }
    }
]);
