import type { MarketData } from '@cierra/domain';

/** Puerto: de dónde salen la UVA y el dólar. */
export interface MarketDataSource {
  fetch(): Promise<MarketData>;
}

export const MARKET_DATA_SOURCE = Symbol('MarketDataSource');
