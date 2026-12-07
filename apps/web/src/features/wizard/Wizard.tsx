import { EXAMPLES, type Inputs } from '@cierra/domain';
import { useEffect, useRef, type Dispatch } from 'react';
import { percent } from '../../shared/format';
import { AmountInput } from '../../shared/ui/AmountInput';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Slider } from '../../shared/ui/Slider';
import { canContinue, type WizardAction, type WizardState } from './wizardReducer';

const TITLES = { 1: '¿Qué propiedad querés comprar?', 2: '¿Cómo la vas a pagar?', 3: '¿Cuánto te queda del alquiler?' };

export function Wizard({ state, dispatch }: { state: WizardState & { view: 1 | 2 | 3 }; dispatch: Dispatch<WizardAction> }) {
  const { view, inputs } = state;
  const title = useRef<HTMLHeadingElement>(null);
  // Al cambiar de paso, el foco va al título para quien usa teclado o lector de pantalla.
  useEffect(() => title.current?.focus(), [view]);

  const set = (name: keyof Inputs, value: number) => dispatch({ type: 'set', name, value });
  const slider = (name: keyof Inputs, label: string, step: number, display: string, hint?: string) => (
    <Slider name={name} label={label} step={step} value={inputs[name]} display={display} hint={hint} onChange={set} />
  );

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex gap-2" role="img" aria-label={`Paso ${view} de 3`}>
        {[1, 2, 3].map((step) => (
          <span key={step} className={`h-1.5 flex-1 rounded-full ${step <= view ? 'bg-brand-600' : 'bg-slate-200'}`} />
        ))}
      </div>

      <Card>
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            dispatch({ type: 'next' });
          }}
        >
          <h2 ref={title} tabIndex={-1} className="text-2xl font-bold outline-none">{TITLES[view]}</h2>

          {view === 1 && (
            <>
              <AmountInput label="Precio de la propiedad" prefix="US$" value={inputs.priceUsd} onChange={(value) => set('priceUsd', value)} />
              <AmountInput label="Alquiler que cobrarías por mes" prefix="$" hint="En pesos, antes de gastos." value={inputs.monthlyRentArs} onChange={(value) => set('monthlyRentArs', value)} />
            </>
          )}
          {view === 2 && (
            <>
              {slider('financedPct', '¿Cuánto te presta el banco?', 5, percent(inputs.financedPct), 'El resto es tu anticipo.')}
              {slider('annualRatePct', 'Tasa anual sobre UVA (TNA)', 0.25, percent(inputs.annualRatePct), 'Es un supuesto: poné la que te ofrezca tu banco.')}
              {slider('years', 'Plazo', 5, `${inputs.years} años`)}
            </>
          )}
          {view === 3 && (
            <>
              <p className="text-slate-600">Ya cargamos valores habituales. Podés dejarlos así.</p>
              {slider('vacantMonths', 'Meses sin inquilino por año', 1, String(inputs.vacantMonths))}
              {slider('rentExpensesPct', 'Gastos sobre el alquiler', 1, percent(inputs.rentExpensesPct), 'Administración, impuestos y arreglos.')}
              {slider('purchaseCostsPct', 'Gastos de compra', 0.5, percent(inputs.purchaseCostsPct), 'Escritura, sellos y comisión.')}
            </>
          )}

          <div className="flex justify-between gap-3">
            {view > 1 ? <Button variant="secondary" onClick={() => dispatch({ type: 'back' })}>Atrás</Button> : <span />}
            <Button type="submit" disabled={!canContinue(state)}>{view === 3 ? 'Ver resultado' : 'Siguiente'}</Button>
          </div>
        </form>
      </Card>

      {view === 1 && (
        <div>
          <p className="mb-3 text-center text-sm text-slate-500">O mirá un ejemplo inventado</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {EXAMPLES.map((example) => (
              <Button key={example.name} variant="secondary" className="text-left" onClick={() => dispatch({ type: 'load', inputs: example.inputs })}>
                {example.name}
                <span className="block text-sm font-normal text-slate-500">{example.detail}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
