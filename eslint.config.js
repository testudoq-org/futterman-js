const js = require('@eslint/js');
const prettier = require('eslint-plugin-prettier');
const importPlugin = require('eslint-plugin-import');
const jest = require('eslint-plugin-jest');

const jestGlobals = require('globals').jest;

module.exports = [
    { ignores: ['node_modules/**', 'dist/**', 'coverage/**'] },
    js.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 2020,
            sourceType: 'module',
            parser: require('@babel/eslint-parser'),
            parserOptions: { requireConfigFile: false, babelOptions: { presets: ['@babel/preset-env'] } },
            globals: {
                ...jestGlobals,
                global: 'readonly',
                Event: 'readonly',
                window: 'readonly',
                document: 'readonly',
                console: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                module: 'readonly',
                require: 'readonly',
                process: 'readonly',
                __dirname: 'readonly',
            },
        },
        plugins: { prettier, import: importPlugin, jest },
        rules: {
            'prettier/prettier': 'error',
            // Security-focused core rules (SPEC-SEC-05)
            'no-eval': 'error',
            'no-implied-eval': 'error',
            'no-script-url': 'error',
        },
    },
    {
        files: ['tests/*.spec.js'],
        rules: {
            'jest/expect-expect': 'off',
            'jest/no-test-callback': 'off',
        },
    },
];
