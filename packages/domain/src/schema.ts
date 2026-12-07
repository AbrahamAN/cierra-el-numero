import { z } from 'zod';
import type { Inputs } from './calc.js';

/** Rango permitido de cada dato: lo usan los controles, los links y la API. */
export const LIMITS: Record<keyof Inputs, [min: number, max: number]> = {
  priceUsd: [0, 999_999_999_999],
  monthlyRentArs: [0, 999_999_999_999],
  financedPct: [0, 80],
  annualRatePct: [0, 15],
  years: [5, 30],
  purchaseCostsPct: [0, 15],
  rentExpensesPct: [0, 50],
  vacantMonths: [0, 6],
  rentVsInflationPct: [-8, 8],
  dollarVsInflationPct: [-8, 8],
};

const field = (key: keyof Inputs) => z.number().min(LIMITS[key][0]).max(LIMITS[key][1]);

export const inputsSchema: z.ZodType<Inputs> = z.strictObject({
  priceUsd: field('priceUsd'),
  monthlyRentArs: field('monthlyRentArs'),
  financedPct: field('financedPct'),
  annualRatePct: field('annualRatePct'),
  // El plazo se usa para armar la tabla año por año: tiene que ser entero.
  years: field('years').int(),
  purchaseCostsPct: field('purchaseCostsPct'),
  rentExpensesPct: field('rentExpensesPct'),
  vacantMonths: field('vacantMonths'),
  rentVsInflationPct: field('rentVsInflationPct'),
  dollarVsInflationPct: field('dollarVsInflationPct'),
});
