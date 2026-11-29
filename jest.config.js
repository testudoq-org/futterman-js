module.exports = {
    roots: ['<rootDir>/src'],
    testEnvironment: 'jsdom',
    resetMocks: true,
    resetModules: true,
    coverageReporters: ['text', 'lcov'],
    coverageDirectory: 'coverage',
    collectCoverageFrom: ['src/**/*.js', '!**/*.spec.js'],
    coveragePathIgnorePatterns: ['/node_modules/'],
    coverageThreshold: {
        global: {
            statements: 60,
            branches: 40,
            functions: 50,
            lines: 55,
        },
    },
};
