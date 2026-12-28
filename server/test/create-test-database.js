// Creates the test database if it is missing. It never drops or changes one.
const { Client } = require('pg');
const { assertTestDatabaseName } = require('./database-guard.js');

async function main() {
  const name = process.env.TEST_DB_NAME || 'auto_care_test';
  assertTestDatabaseName(name);
  if (!/^[a-z0-9_]+$/.test(name)) throw new Error(`Invalid database name "${name}"`);

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'ivangeorgiev',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres'
  });
  await client.connect();
  try {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (rowCount) {
      console.log(`${name} already exists`);
    } else {
      await client.query(`CREATE DATABASE "${name}"`);
      console.log(`Created ${name}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
