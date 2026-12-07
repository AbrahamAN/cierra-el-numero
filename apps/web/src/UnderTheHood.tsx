import { SERIES, seriesUrl, type Observation } from './bcra';
import type { Analysis, Inputs } from '@cierra/domain';
import { date, integer, money, percent } from './format';

interface Props {
  status: 'loading' | 'live' | 'fallback';
  elapsedMs?: number;
  uva: Observation;
  usdArs: Observation;
  inputs: Inputs;
  result: Analysis;
}

const STATUS = {
  loading: 'Consultando al BCRA…',
  live: '✓ Datos recibidos del BCRA',
  fallback: '⚠ El BCRA no respondió: se usan valores guardados',
};

export function UnderTheHood({ status, elapsedMs, uva, usdArs, inputs, result }: Props) {
  const sources = [
    { series: SERIES.uva, observation: uva },
    { series: SERIES.usdArs, observation: usdArs },
  ];
  return (
    <section className="card hood">
      <ol>
        <li>
          <strong>API pública del BCRA</strong>
          <p>{STATUS[status]}{status === 'live' && ` en ${elapsedMs} ms`}</p>
          <ul>
            {sources.map(({ series, observation }) => (
              <li key={series.id}>
                <a href={seriesUrl(series.id)} target="_blank" rel="noreferrer">{series.label}</a>:{' '}
                {observation.value.toLocaleString('es-AR')} ({date(observation.date)})
              </li>
            ))}
          </ul>
        </li>
        <li>
          <strong>TanStack Query</strong>
          <p>Pide los datos una vez, los guarda en caché y reintenta si falla.</p>
        </li>
        <li>
          <strong>TypeScript: funciones puras con tests</strong>
          <p>Se recalculan con cada cambio.</p>
          <ul>
            <li>Préstamo: {integer(result.loanUva)} UVA</li>
            <li>Cuota francesa, {inputs.years * 12} meses al {percent(inputs.annualRatePct)} anual: {money(result.installment)}</li>
            <li>Alquiler neto de vacancia y gastos: {money(result.netRent)}</li>
          </ul>
        </li>
        <li>
          <strong>React + SVG</strong>
          <p>Dibuja el resultado y el gráfico, sin librería de gráficos.</p>
        </li>
      </ol>
      <p className="muted">
        Construido con Vite y testeado con Vitest. Los cálculos corren en tu navegador y lo que cargás no se envía a ningún
        servidor. Todavía no hay backend ni base de datos.
      </p>
    </section>
  );
}
