module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: [
    'utils/util.js',
    'pages/**/*.js',
    '!utils/mqtt.js',
    '!node_modules/**'
  ],
  coverageDirectory: 'coverage'
};
