import type { Inputs } from './calc.js';
import { inputsSchema, LIMITS } from './schema.js';

const KEYS = Object.keys(LIMITS) as (keyof Inputs)[];

/** El análisis viaja después del #, una parte de la URL que el navegador no envía al servidor. */
export function toHash(inputs: Inputs): string {
  return `#${KEYS.map((key) => `${key}=${inputs[key]}`).join('&')}`;
}

/** Devuelve null si el link está incompleto o tiene valores fuera de rango. */
export function fromHash(hash: string): Inputs | null {
  const values = new Map(hash.replace(/^#/, '').split('&').map((pair) => pair.split('=') as [string, string]));
  const parsed = inputsSchema.safeParse(
    Object.fromEntries(KEYS.map((key) => [key, values.get(key) ? Number(values.get(key)) : undefined])),
  );
  return parsed.success ? parsed.data : null;
}
