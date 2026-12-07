import { DataSource, EntitySchema, type MigrationInterface, type QueryRunner } from 'typeorm';
import type { Analysis } from '../analysis.repository.js';

export const AnalysisEntity = new EntitySchema<Analysis>({
  name: 'Analysis',
  tableName: 'analyses',
  columns: {
    id: { type: 'varchar', length: 8, primary: true },
    inputs: { type: 'jsonb' },
    createdAt: { name: 'created_at', type: 'timestamptz' },
    expiresAt: { name: 'expires_at', type: 'timestamptz' },
  },
});

class CreateAnalyses1796650000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`CREATE TABLE analyses (
      id varchar(8) PRIMARY KEY,
      inputs jsonb NOT NULL,
      created_at timestamptz NOT NULL,
      expires_at timestamptz NOT NULL
    )`);
    await runner.query('CREATE INDEX analyses_expires_at ON analyses (expires_at)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE analyses');
  }
}

export function createDataSource(url: string): DataSource {
  return new DataSource({ type: 'postgres', url, entities: [AnalysisEntity], migrations: [CreateAnalyses1796650000000] });
}
