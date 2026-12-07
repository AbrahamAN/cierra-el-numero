import { date } from '../../shared/format';
import type { Market } from '../../shared/useMarket';
import { Card } from '../../shared/ui/Card';

const SOURCES = {
  live: 'Pedido al BCRA en este momento.',
  cache: 'Dato del BCRA guardado en la caché de la API (vale una hora).',
  stale: 'El BCRA no respondió: la API entrega el último dato bueno.',
  fallback: 'Sin datos del BCRA: se usan valores de respaldo.',
};

export function UnderTheHood({ market }: { market: Market }) {
  const steps = [
    ['React + TanStack Query', 'La interfaz pide los datos una vez. Los cálculos corren en tu navegador con funciones puras y testeadas.'],
    ['API en NestJS', market.isLoading ? 'Consultando…' : market.apiDown ? 'No respondió. La app sigue andando con valores de respaldo.' : `Respondió en ${market.elapsedMs} ms.`],
    ['Banco Central (BCRA)', `${SOURCES[market.source]} UVA del ${date(market.uva.date)}.`],
    ['PostgreSQL', 'Al compartir, la API valida los datos y los guarda 90 días para darte un link corto.'],
  ];
  return (
    <Card className="mx-auto max-w-3xl">
      <ol className="grid gap-4 sm:grid-cols-2">
        {steps.map(([title, text], index) => (
          <li key={title} className="border-l-4 border-brand-600 pl-3">
            <strong>{index + 1}. {title}</strong>
            <p className="text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
