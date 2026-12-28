// Runs before each test file. A DB_NAME left in your shell is deliberately ignored.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'auto_care_test';
