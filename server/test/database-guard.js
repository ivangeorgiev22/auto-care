// Stops automated tests from ever touching a database that holds real data.
const TEST_SUFFIX = '_test';

function assertTestDatabaseName(name) {
  if (typeof name !== 'string' || !name.endsWith(TEST_SUFFIX)) {
    throw new Error(`Refusing to run: database "${name}" does not end in ${TEST_SUFFIX}`);
  }
}

async function assertTestDatabase(sequelize) {
  // What the app is configured to use, checked before anything connects.
  assertTestDatabaseName(sequelize.config.database);
  // What the server says we are actually connected to.
  const [rows] = await sequelize.query('SELECT current_database() AS name');
  assertTestDatabaseName(rows[0].name);
}

async function resetTestDatabase(db) {
  await assertTestDatabase(db.sequelize);
  db.sequelize.options.logging = false;
  await db.sequelize.sync();
  await db.sequelize.query('TRUNCATE "Services", "Vehicles" RESTART IDENTITY CASCADE');
}

module.exports = { assertTestDatabaseName, assertTestDatabase, resetTestDatabase };
