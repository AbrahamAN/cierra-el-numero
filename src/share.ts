import type { Inputs } from './calc';

/** Rango permitido de cada dato; los controles deslizantes usan los mismos. */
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

const KEYS = Object.keys(LIMITS) as (keyof Inputs)[];

/** El análisis viaja después del #, una parte de la URL que el navegador no envía al servidor. */
export function toHash(inputs: Inputs): string {
  return `#${new URLSearchParams(KEYS.map((key) => [key, String(inputs[key])]))}`;
}

/** Devuelve null si el link está incompleto o tiene valores fuera de rango. */
export function fromHash(hash: string): Inputs | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const inputs = {} as Inputs;
  for (const key of KEYS) {
    const raw = params.get(key);
    const value = Number(raw);
    const [min, max] = LIMITS[key];
    if (!raw || !(value >= min && value <= max)) return null;
    inputs[key] = value;
  }
  // El plazo se usa para armar la tabla año por año: tiene que ser entero.
  return Number.isInteger(inputs.years) ? inputs : null;
}
