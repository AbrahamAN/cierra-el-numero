import { expect, test } from 'vitest';
import { EXAMPLES } from './examples.js';
import { fromHash, toHash } from './share.js';

test('un link reconstruye el mismo análisis', () => {
  for (const { inputs } of EXAMPLES) {
    expect(fromHash(toHash(inputs))).toEqual(inputs);
  }
});

test('rechaza links incompletos, rotos o fuera de rango', () => {
  const inputs = EXAMPLES[0].inputs;
  expect(fromHash('')).toBeNull();
  expect(fromHash('#priceUsd=100')).toBeNull();
  expect(fromHash(toHash({ ...inputs, years: 100_000 }))).toBeNull();
  expect(fromHash(toHash({ ...inputs, years: 7.5 }))).toBeNull();
  expect(fromHash(toHash(inputs).replace('financedPct=30', 'financedPct=abc'))).toBeNull();
});
