module.exports = {
    env: {
        node: true,
        browser: true,
        es2020: true,
    },
    parser: 'babel-eslint',
    parserOptions: {
        ecmaVersion: 2020,
        sourceType: 'module',
    },
    plugins: ['prettier', 'babel'],
    extends: [
        'eslint:recommended',
        'prettier',
        'plugin:prettier/recommended',
        'plugin:import/errors',
        'plugin:import/warnings',
        'plugin:jest/recommended',
        'plugin:jest/style',
    ],
    rules: {
        'prettier/prettier': 'error',
        'babel/no-unused-expressions': 'error',
    },
    overrides: [
        {
            files: ['tests/*.spec.js'],
            rules: {
                'jest/expect-expect': 'off',
                // Playwright passes fixtures (e.g. { page }) as the test
                // callback argument; this is not a `done` callback.
                'jest/no-test-callback': 'off',
            },
        },
    ],
};
