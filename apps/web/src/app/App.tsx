import { fromHash } from '@cierra/domain';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useReducer, useState } from 'react';
import { ResultView } from '../features/result/ResultView';
import { UnderTheHood } from '../features/under-the-hood/UnderTheHood';
import { Wizard } from '../features/wizard/Wizard';
import { initialState, wizardReducer, type WizardAction } from '../features/wizard/wizardReducer';
import { getAnalysis } from '../shared/api';
import { useMarket } from '../shared/useMarket';
import { Button } from '../shared/ui/Button';

export function App() {
  const [state, dispatch] = useReducer(wizardReducer, initialState, (initial) => {
    const inputs = fromHash(window.location.hash);
    return inputs ? wizardReducer(initial, { type: 'load', inputs }) : initial;
  });
  const [showHood, setShowHood] = useState(false);
  const [savedId, setSavedId] = useState(() => window.location.pathname.match(/^\/a\/([\w-]+)$/)?.[1]);
  const market = useMarket();
  const saved = useQuery({ queryKey: ['analysis', savedId], queryFn: () => getAnalysis(savedId!), enabled: Boolean(savedId) });

  useEffect(() => {
    if (saved.data) dispatch({ type: 'load', inputs: saved.data.inputs });
  }, [saved.data]);

  const goHome = () => {
    window.history.replaceState(null, '', '/');
    setSavedId(undefined);
  };
  const act = (action: WizardAction) => {
    if (action.type === 'restart') goHome();
    dispatch(action);
  };

  // Un link corto muestra su propio estado hasta tener los datos.
  const waitingForSaved = Boolean(savedId) && state === initialState;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">¿Cierra el número?</h1>
          <p className="text-slate-600">Comprar para alquilar con crédito UVA, explicado fácil.</p>
        </div>
        <Button variant="secondary" aria-expanded={showHood} onClick={() => setShowHood(!showHood)}>
          {showHood ? 'Cerrar el capó' : 'Bajo el capó'}
        </Button>
      </header>

      {showHood && <div className="mb-6"><UnderTheHood market={market} /></div>}

      <main>
        {waitingForSaved ? (
          <div className="py-16 text-center" role="status">
            <p className="mb-4">{saved.isError ? 'Ese análisis no existe, venció o no pudimos cargarlo.' : 'Cargando el análisis…'}</p>
            {saved.isError && <Button onClick={goHome}>Hacer uno nuevo</Button>}
          </div>
        ) : state.view === 'result' ? (
          <ResultView inputs={state.inputs} market={market} dispatch={act} />
        ) : (
          <Wizard state={{ ...state, view: state.view }} dispatch={act} />
        )}
      </main>

      <footer className="mt-10 text-center text-sm text-slate-500">
        Son escenarios, no asesoramiento financiero. No incluye seguros, impuesto a las ganancias, gastos de venta,
        requisitos de ingresos del banco ni lo que rendiría tu plata en otra inversión.
      </footer>
    </div>
  );
}
