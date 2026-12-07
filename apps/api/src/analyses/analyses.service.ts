import { randomBytes } from 'node:crypto';
import type { Inputs } from '@cierra/domain';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CLOCK, type Clock } from '../clock.js';
import { ANALYSIS_REPOSITORY, type Analysis, type AnalysisRepository } from './analysis.repository.js';

export const TTL_DAYS = 90;
const ID_PATTERN = /^[A-Za-z0-9_-]{8}$/;

@Injectable()
export class AnalysesService {
  constructor(
    @Inject(ANALYSIS_REPOSITORY) private readonly repository: AnalysisRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async create(inputs: Inputs): Promise<Analysis> {
    const createdAt = new Date(this.clock());
    const expiresAt = new Date(createdAt.getTime() + TTL_DAYS * 24 * 60 * 60 * 1000);
    const analysis = { id: randomBytes(6).toString('base64url'), inputs, createdAt, expiresAt };
    await this.repository.deleteExpired(createdAt);
    await this.repository.save(analysis);
    return analysis;
  }

  async find(id: string): Promise<Analysis> {
    const analysis = ID_PATTERN.test(id) ? await this.repository.findById(id) : null;
    if (!analysis || analysis.expiresAt.getTime() <= this.clock()) {
      throw new NotFoundException('Ese análisis no existe o ya venció');
    }
    return analysis;
  }
}
