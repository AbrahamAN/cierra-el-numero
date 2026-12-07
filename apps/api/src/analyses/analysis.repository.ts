import type { Inputs } from '@cierra/domain';

export interface Analysis {
  id: string;
  inputs: Inputs;
  createdAt: Date;
  expiresAt: Date;
}

/** Puerto de persistencia: la lógica no sabe si detrás hay memoria o PostgreSQL. */
export interface AnalysisRepository {
  save(analysis: Analysis): Promise<void>;
  findById(id: string): Promise<Analysis | null>;
  deleteExpired(now: Date): Promise<void>;
}

export const ANALYSIS_REPOSITORY = Symbol('AnalysisRepository');
