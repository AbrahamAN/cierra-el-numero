import type { MarketData, Observation } from '@cierra/domain';
import type { MarketDataSource } from './market-data-source.js';

const SERIES = { uva: 31, usdArs: 4 };

export function seriesUrl(id: number): string {
  return `https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias/${id}?limit=60`;
}

/** La UVA se publica por adelantado: hay que tomar el último dato que no sea futuro. */
export function latestUpTo(rows: { fecha: string; valor: number }[], today: string): Observation {
  const past = rows.filter((row) => row.fecha <= today).sort((a, b) => b.fecha.localeCompare(a.fecha));
  if (past.length === 0 || !(past[0].valor > 0)) throw new Error('El BCRA no devolvió un valor utilizable');
  return { value: past[0].valor, date: past[0].fecha };
}

export function todayInArgentina(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(now);
}

/** Adaptador de la API pública del Banco Central. */
export class BcraSource implements MarketDataSource {
  async fetch(): Promise<MarketData> {
    const [uva, usdArs] = await Promise.all([this.read(SERIES.uva), this.read(SERIES.usdArs)]);
    return { uva, usdArs };
  }

  private async read(id: number): Promise<Observation> {
    const res = await fetch(seriesUrl(id), { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`El BCRA respondió ${res.status}`);
    const json = (await res.json()) as { results: { detalle: { fecha: string; valor: number }[] }[] };
    return latestUpTo(json.results[0].detalle, todayInArgentina());
  }
}
