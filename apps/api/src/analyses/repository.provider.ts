import { ANALYSIS_REPOSITORY, type AnalysisRepository } from './analysis.repository.js';
import { InMemoryAnalysisRepository } from './in-memory.repository.js';
import { PostgresAnalysisRepository } from './postgres/postgres.repository.js';
import { createDataSource } from './postgres/schema.js';

export async function createRepository(env: NodeJS.ProcessEnv): Promise<AnalysisRepository> {
  if (env.DATABASE_URL) {
    return new PostgresAnalysisRepository(await createDataSource(env.DATABASE_URL).initialize());
  }
  // Publicada sin base de datos, los links se perderían sin avisar: mejor no arrancar.
  if (env.NODE_ENV === 'production' || env.VERCEL) throw new Error('Falta DATABASE_URL');
  return new InMemoryAnalysisRepository();
}

export const repositoryProvider = { provide: ANALYSIS_REPOSITORY, useFactory: () => createRepository(process.env) };
