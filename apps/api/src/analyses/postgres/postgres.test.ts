import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES } from '@cierra/domain';
import { PostgresAnalysisRepository } from './postgres.repository.js';
import { createDataSource } from './schema.js';

const url = process.env.TEST_DATABASE_URL;

test('PostgreSQL: guarda, lee y borra los vencidos', { skip: !url && 'sin TEST_DATABASE_URL' }, async () => {
  const dataSource = await createDataSource(url!).initialize();
  await dataSource.runMigrations();
  const repository = new PostgresAnalysisRepository(dataSource);
  try {
    await dataSource.query('DELETE FROM analyses');
    const analysis = {
      id: 'abcd1234',
      inputs: EXAMPLES[0].inputs,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      expiresAt: new Date('2026-04-01T00:00:00Z'),
    };
    await repository.save(analysis);
    assert.deepEqual({ ...(await repository.findById(analysis.id)) }, analysis);

    await repository.deleteExpired(analysis.expiresAt);
    assert.equal(await repository.findById(analysis.id), null);
  } finally {
    await repository.onModuleDestroy();
  }
});
