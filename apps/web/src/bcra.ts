export const SERIES = {
  uva: { id: 31, label: 'UVA', fallback: { value: 2224.45, date: '2026-12-02' } },
  usdArs: { id: 4, label: 'Dólar minorista vendedor', fallback: { value: 1641.58, date: '2026-12-01' } },
} as const;

export interface Observation {
  value: number;
  date: string;
}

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

export async function fetchMarket() {
  const startedAt = performance.now();
  const read = async (id: number) => {
    const res = await fetch(seriesUrl(id), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`El BCRA respondió ${res.status}`);
    const json = await res.json();
    return latestUpTo(json.results[0].detalle, todayInArgentina());
  };
  const [uva, usdArs] = await Promise.all([read(SERIES.uva.id), read(SERIES.usdArs.id)]);
  return { uva, usdArs, elapsedMs: Math.round(performance.now() - startedAt) };
}
