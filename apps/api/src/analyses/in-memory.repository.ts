import type { Analysis, AnalysisRepository } from './analysis.repository.js';

const MAX_ITEMS = 500;

/** Para desarrollo local y tests: se borra al reiniciar. */
export class InMemoryAnalysisRepository implements AnalysisRepository {
  private readonly items = new Map<string, Analysis>();

  async save(analysis: Analysis) {
    if (this.items.size >= MAX_ITEMS) this.items.delete(this.items.keys().next().value!);
    this.items.set(analysis.id, analysis);
  }

  async findById(id: string) {
    return this.items.get(id) ?? null;
  }

  async deleteExpired(now: Date) {
    for (const [id, { expiresAt }] of this.items) if (expiresAt <= now) this.items.delete(id);
  }
}
