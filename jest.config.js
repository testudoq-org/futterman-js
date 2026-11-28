module.exports = {
    roots: ['<rootDir>/src'],
    testEnvironment: 'jsdom',
    resetMocks: true,
    resetModules: true,
    coverageReporters: ['text', 'lcov'],
    coverageDirectory: 'coverage',
};
