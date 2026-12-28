import { createRequire } from 'node:module';
import { describe, it, expect, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { assertTestDatabaseName, assertTestDatabase, resetTestDatabase } = require('./database-guard.js');

const fakeSequelize = (configured, actual) => ({
  config: { database: configured },
  options: {},
  query: vi.fn(async () => [[{ name: actual }]]),
  sync: vi.fn(),
});

describe('database guard', () => {
  it('accepts a name ending in _test', () => {
    expect(() => assertTestDatabaseName('auto_care_test')).not.toThrow();
  });

  it.each(['auto_care', 'auto_care_restore_check', 'auto_care_test_backup', '', undefined])(
    'refuses %s',
    (name) => {
      expect(() => assertTestDatabaseName(name)).toThrow('Refusing to run');
    },
  );

  it('does not connect when the configured name is wrong', async () => {
    const sequelize = fakeSequelize('auto_care', 'auto_care_test');
    await expect(assertTestDatabase(sequelize)).rejects.toThrow('Refusing to run');
    expect(sequelize.query).not.toHaveBeenCalled();
  });

  it('refuses when the server reports a different database, before syncing', async () => {
    const sequelize = fakeSequelize('auto_care_test', 'auto_care');
    await expect(resetTestDatabase({ sequelize })).rejects.toThrow('Refusing to run');
    expect(sequelize.sync).not.toHaveBeenCalled();
    expect(sequelize.query).toHaveBeenCalledTimes(1);
  });
});
