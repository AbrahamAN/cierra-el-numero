import type { Inputs } from './calc.js';

const defaults = {
  financedPct: 70, annualRatePct: 7, years: 20, purchaseCostsPct: 8,
  rentExpensesPct: 20, vacantMonths: 1, rentVsInflationPct: 0, dollarVsInflationPct: 0,
};

/** Propiedades inventadas: no salen de ningún aviso ni representan precios de mercado. */
export const EXAMPLES: { name: string; detail: string; inputs: Inputs }[] = [
  { name: 'Monoambiente', detail: 'mucho anticipo', inputs: { ...defaults, priceUsd: 60_000, monthlyRentArs: 420_000, financedPct: 30 } },
  { name: 'Dos ambientes', detail: 'crédito del 70%', inputs: { ...defaults, priceUsd: 95_000, monthlyRentArs: 620_000 } },
  { name: 'Tres ambientes', detail: 'alquiler que sube', inputs: { ...defaults, priceUsd: 140_000, monthlyRentArs: 900_000, financedPct: 60, rentVsInflationPct: 3 } },
];
