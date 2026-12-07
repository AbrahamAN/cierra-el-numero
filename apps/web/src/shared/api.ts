import type { Inputs, MarketSnapshot, SavedAnalysis } from '@cierra/domain';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { signal: AbortSignal.timeout(10_000), ...init });
  if (!res.ok) throw new Error(`La API respondió ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getMarket() {
  const startedAt = performance.now();
  const market = await request<MarketSnapshot>('/market');
  return { ...market, elapsedMs: Math.round(performance.now() - startedAt) };
}

export const getAnalysis = (id: string) => request<SavedAnalysis & { inputs: Inputs }>(`/analyses/${encodeURIComponent(id)}`);

export const saveAnalysis = (inputs: Inputs) =>
  request<SavedAnalysis>('/analyses', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(inputs),
  });
