// Starts the real API against an emptied test database.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'auto_care_test';
process.env.PORT = '3100';
process.env.HOST = '127.0.0.1';
process.env.CLIENT_ORIGIN = 'http://localhost:5180';

const db = require('../server/models/index.js');
const { resetTestDatabase } = require('../server/test/database-guard.js');

resetTestDatabase(db)
  .then(() => require('../server/index.js'))
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
