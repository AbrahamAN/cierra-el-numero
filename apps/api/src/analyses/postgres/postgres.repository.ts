import type { OnModuleDestroy } from '@nestjs/common';
import { LessThanOrEqual, type DataSource } from 'typeorm';
import type { Analysis, AnalysisRepository } from '../analysis.repository.js';
import { AnalysisEntity } from './schema.js';

export class PostgresAnalysisRepository implements AnalysisRepository, OnModuleDestroy {
  constructor(private readonly dataSource: DataSource) {}

  async save(analysis: Analysis) {
    await this.dataSource.getRepository(AnalysisEntity).insert(analysis);
  }

  findById(id: string) {
    return this.dataSource.getRepository(AnalysisEntity).findOneBy({ id });
  }

  async deleteExpired(now: Date) {
    await this.dataSource.getRepository(AnalysisEntity).delete({ expiresAt: LessThanOrEqual(now) });
  }

  async onModuleDestroy() {
    await this.dataSource.destroy();
  }
}
