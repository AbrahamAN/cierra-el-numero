import { FALLBACK_MARKET, type MarketData, type MarketSnapshot } from '@cierra/domain';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { CLOCK, type Clock } from '../clock.js';
import { MARKET_DATA_SOURCE, type MarketDataSource } from './market-data-source.js';

export const FRESH_MS = 60 * 60 * 1000;
export const RETRY_MS = 5 * 60 * 1000;

@Injectable()
export class MarketService {
  private readonly logger = new Logger(MarketService.name);
  private lastGood?: MarketData;
  private nextAttempt = 0;
  private failed = false;
  private pending?: Promise<MarketSnapshot>;

  constructor(
    @Inject(MARKET_DATA_SOURCE) private readonly source: MarketDataSource,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  get(): Promise<MarketSnapshot> {
    if (this.clock() < this.nextAttempt) return Promise.resolve(this.saved('cache'));
    // Las consultas simultáneas comparten un único pedido al BCRA.
    this.pending ??= this.refresh().finally(() => (this.pending = undefined));
    return this.pending;
  }

  private async refresh(): Promise<MarketSnapshot> {
    try {
      this.lastGood = await this.source.fetch();
      this.failed = false;
      this.nextAttempt = this.clock() + FRESH_MS;
      return { ...this.lastGood, source: 'live' };
    } catch (error) {
      this.logger.warn(`No se pudo consultar el BCRA: ${error instanceof Error ? error.message : error}`);
      this.failed = true;
      this.nextAttempt = this.clock() + RETRY_MS;
      return this.saved('stale');
    }
  }

  private saved(whenGood: 'cache' | 'stale'): MarketSnapshot {
    if (!this.lastGood) return { ...FALLBACK_MARKET, source: 'fallback' };
    return { ...this.lastGood, source: this.failed ? 'stale' : whenGood };
  }
}
