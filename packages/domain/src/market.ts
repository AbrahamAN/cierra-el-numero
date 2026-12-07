export interface Observation {
  value: number;
  date: string;
}

export interface MarketData {
  uva: Observation;
  usdArs: Observation;
}

export interface MarketSnapshot extends MarketData {
  /** live: recién pedido; cache: guardado vigente; stale: el último bueno; fallback: valores fijos. */
  source: 'live' | 'cache' | 'stale' | 'fallback';
}

/** Valores de respaldo para cuando no hay ningún dato del BCRA. */
export const FALLBACK_MARKET: MarketData = {
  uva: { value: 2224.45, date: '2026-12-02' },
  usdArs: { value: 1641.58, date: '2026-12-01' },
};

export interface SavedAnalysis {
  id: string;
  createdAt: string;
  expiresAt: string;
}
