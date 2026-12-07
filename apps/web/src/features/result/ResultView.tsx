import { analyze, type Inputs } from '@cierra/domain';
import type { Dispatch } from 'react';
import { date, money, percent, usd } from '../../shared/format';
import type { Market } from '../../shared/useMarket';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Slider } from '../../shared/ui/Slider';
import type { WizardAction } from '../wizard/wizardReducer';
import { Chart } from './Chart';
import { ShareButton } from './ShareButton';

const signed = (value: number) => `${value > 0 ? '+' : ''}${percent(value)} por año`;

export function ResultView({ inputs, market, dispatch }: { inputs: Inputs; market: Market; dispatch: Dispatch<WizardAction> }) {
  const result = analyze(inputs, { uva: market.uva.value, usdArs: market.usdArs.value });
  const closes = result.monthlyFlow >= 0;
  const set = (name: keyof Inputs, value: number) => dispatch({ type: 'set', name, value });
  const slider = (name: keyof Inputs, label: string, step: number, display: string) => (
    <Slider name={name} label={label} step={step} value={inputs[name]} display={display} onChange={set} />
  );
  const figures = [
    ['Cuota inicial', money(result.installment)],
    ['Plata para entrar', usd(result.initialCashUsd)],
    ['El alquiler cubre la cuota', result.coveredFromYear ? `Desde el año ${result.coveredFromYear}` : 'Nunca'],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'back' })}>← Cambiar datos</Button>
        <Button variant="ghost" onClick={() => dispatch({ type: 'restart' })}>Empezar de nuevo</Button>
      </div>

      <Card className={closes ? '!border-emerald-300 !bg-emerald-50' : '!border-rose-300 !bg-rose-50'}>
        <div aria-live="polite">
          <p className={`font-semibold ${closes ? 'text-emerald-800' : 'text-rose-800'}`}>{closes ? '✓ Sí, cierra' : '✕ No cierra'}</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            {closes ? 'Te sobran ' : 'Tenés que poner '}
            <span className="whitespace-nowrap">{money(Math.abs(result.monthlyFlow))}</span> por mes
          </h2>
          <p className="mt-2 text-slate-600">
            En promedio, durante el primer año.
            {!closes && ` Para cubrir la cuota, el alquiler debería ser de ${money(result.requiredRent)}.`}
          </p>
        </div>
      </Card>

      <dl className="grid gap-3 sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-1 text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <Card><Chart data={result.timeline} /></Card>

      <Card className="space-y-5">
        <h3 className="text-lg font-bold">¿Y si sale distinto?</h3>
        {slider('rentVsInflationPct', 'Alquiler vs. inflación', 0.5, signed(inputs.rentVsInflationPct))}
        {slider('dollarVsInflationPct', 'Dólar vs. inflación', 0.5, signed(inputs.dollarVsInflationPct))}
        {slider('vacantMonths', 'Meses sin inquilino por año', 1, String(inputs.vacantMonths))}
      </Card>

      <details className="rounded-2xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer font-semibold">Más detalles</summary>
        <ul className="mt-3 space-y-1 text-slate-700">
          <li>Rentabilidad neta: <strong>{percent(result.netYieldPct)}</strong> (bruta {percent(result.grossYieldPct)})</li>
          <li>Recuperás tu plata si vendés: <strong>{result.recoveredInYear ? `año ${result.recoveredInYear}` : 'no llega'}</strong> (sin gastos de venta)</li>
          <li>UVA {market.uva.value.toLocaleString('es-AR')} ({date(market.uva.date)}) · dólar {money(market.usdArs.value)} ({date(market.usdArs.date)})</li>
        </ul>
      </details>

      <ShareButton inputs={inputs} />
    </div>
  );
}
