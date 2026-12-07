import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchMarket, SERIES } from './bcra';
import { analyze, type Inputs } from './calc';
import { Chart } from './Chart';
import { EXAMPLES } from './examples';
import { Amount, Slider } from './Field';
import { date, money, percent, usd } from './format';
import { fromHash, LIMITS, toHash } from './share';
import { UnderTheHood } from './UnderTheHood';

const signed = (value: number) => `${value > 0 ? '+' : ''}${percent(value)} por año`;

export function App() {
  const [inputs, setInputs] = useState<Inputs>(() => fromHash(window.location.hash) ?? EXAMPLES[1].inputs);
  const [shared, setShared] = useState<{ url: string; copied: boolean } | null>(null);
  const [showHood, setShowHood] = useState(false);
  const market = useQuery({ queryKey: ['market'], queryFn: fetchMarket, staleTime: Infinity, retry: 1, refetchOnWindowFocus: false });

  const status = market.data ? 'live' : market.isError ? 'fallback' : 'loading';
  const uva = market.data?.uva ?? SERIES.uva.fallback;
  const usdArs = market.data?.usdArs ?? SERIES.usdArs.fallback;
  const complete = inputs.priceUsd > 0 && inputs.monthlyRentArs > 0;
  const result = analyze(inputs, { uva: uva.value, usdArs: usdArs.value });
  const closes = result.monthlyFlow >= 0;

  const set = (key: keyof Inputs) => (value: number) => setInputs((current) => ({ ...current, [key]: value }));
  const slider = (key: keyof Inputs, label: string, step: number, show: string) => (
    <Slider label={label} min={LIMITS[key][0]} max={LIMITS[key][1]} step={step} show={show} value={inputs[key]} onChange={set(key)} />
  );

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}${toHash(inputs)}`;
    window.history.replaceState(null, '', url);
    const copied = await navigator.clipboard.writeText(url).then(() => true, () => false);
    setShared({ url, copied });
  };
  const isShared = shared?.url.endsWith(toHash(inputs));

  const stats = [
    ['Cuota inicial', money(result.installment), 'sistema francés'],
    ['Plata para entrar', usd(result.initialCashUsd), 'anticipo y gastos'],
    ['Rentabilidad neta', percent(result.netYieldPct), `bruta: ${percent(result.grossYieldPct)}`],
    ['El alquiler cubre la cuota', result.coveredFromYear ? `Año ${result.coveredFromYear}` : 'Nunca', `plazo de ${inputs.years} años`],
    ['Recuperás tu plata si vendés', result.recoveredInYear ? `Año ${result.recoveredInYear}` : 'No llega', 'sin contar gastos de venta'],
  ];

  return (
    <main>
      <header>
        <div>
          <h1>¿Cierra el número?</h1>
          <p className="muted">Comprar para alquilar con crédito UVA: ¿el alquiler cubre la cuota?</p>
        </div>
        <button aria-expanded={showHood} onClick={() => setShowHood(!showHood)}>
          {showHood ? 'Cerrar el capó' : 'Bajo el capó'}
        </button>
      </header>

      {showHood && (
        <UnderTheHood status={status} elapsedMs={market.data?.elapsedMs} uva={uva} usdArs={usdArs} inputs={inputs} result={result} />
      )}

      <nav className="examples" aria-label="Ejemplos">
        {EXAMPLES.map((example) => (
          <button key={example.name} aria-pressed={inputs === example.inputs} onClick={() => setInputs(example.inputs)}>
            <strong>{example.name}</strong>
            <span>{example.detail}</span>
          </button>
        ))}
      </nav>
      <p className="muted small">
        Ejemplos inventados. UVA {uva.value.toLocaleString('es-AR')} ({date(uva.date)}) · dólar {money(usdArs.value)} ({date(usdArs.date)})
        {status === 'fallback' && ' · valores guardados: el BCRA no respondió'}
      </p>

      <div className="layout">
        <section className="card">
          <h2>La propiedad</h2>
          <Amount label="Precio (US$)" value={inputs.priceUsd} onChange={set('priceUsd')} />
          <Amount label="Alquiler mensual ($)" value={inputs.monthlyRentArs} onChange={set('monthlyRentArs')} />
          <h2>El crédito</h2>
          {slider('financedPct', 'Parte financiada', 5, percent(inputs.financedPct))}
          {slider('annualRatePct', 'Tasa anual sobre UVA (TNA)', 0.25, percent(inputs.annualRatePct))}
          {slider('years', 'Plazo', 5, `${inputs.years} años`)}
          <h2>¿Y si sale distinto?</h2>
          {slider('rentVsInflationPct', 'Alquiler vs. inflación', 0.5, signed(inputs.rentVsInflationPct))}
          {slider('dollarVsInflationPct', 'Dólar vs. inflación', 0.5, signed(inputs.dollarVsInflationPct))}
          {slider('vacantMonths', 'Meses sin inquilino por año', 1, String(inputs.vacantMonths))}
          {slider('rentExpensesPct', 'Gastos sobre el alquiler', 1, percent(inputs.rentExpensesPct))}
          {slider('purchaseCostsPct', 'Gastos de compra', 0.5, percent(inputs.purchaseCostsPct))}
        </section>

        {complete ? (
          <div className="results">
            <section className={`card verdict ${closes ? 'good' : 'bad'}`} aria-live="polite">
              <h2>{closes ? '✓ Cierra desde el primer año' : '✕ No cierra el primer año'}</h2>
              <p className="hero">{money(Math.abs(result.monthlyFlow))}</p>
              <p>{closes ? 'te sobran por mes, en promedio.' : 'tenés que poner por mes, en promedio.'}</p>
              {!closes && <p className="muted">Para cubrir la cuota, el alquiler debería ser de {money(result.requiredRent)}.</p>}
            </section>
            <div className="stats">
              {stats.map(([label, value, note]) => (
                <div className="card stat" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <small>{note}</small>
                </div>
              ))}
            </div>
            <div className="share">
              <button onClick={share}>Compartir este análisis</button>
              <span role="status">
                {isShared && (shared!.copied ? '✓ Link copiado' : 'Copiá el link de la barra de direcciones')}
              </span>
            </div>
            <section className="card"><Chart data={result.timeline} /></section>
          </div>
        ) : (
          <section className="card results">Cargá el precio y el alquiler para ver el resultado.</section>
        )}
      </div>

      <footer className="muted small">
        Son escenarios, no asesoramiento financiero. No incluye seguros, impuesto a las ganancias, gastos de venta,
        requisitos de ingresos del banco ni lo que rendiría tu plata en otra inversión. La tasa es un supuesto que podés cambiar.
      </footer>
    </main>
  );
}
