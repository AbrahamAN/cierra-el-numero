import { EXAMPLES } from '@cierra/domain';
import { expect, test } from 'vitest';
import { initialState, wizardReducer, type WizardAction, type WizardState } from './wizardReducer';

const run = (actions: WizardAction[], state: WizardState = initialState) => actions.reduce(wizardReducer, state);

test('no avanza sin precio y alquiler', () => {
  expect(run([{ type: 'next' }]).view).toBe(1);
  expect(run([{ type: 'set', name: 'priceUsd', value: 90_000 }, { type: 'next' }]).view).toBe(1);
});

test('recorre los tres pasos hasta el resultado y permite volver', () => {
  const result = run([
    { type: 'set', name: 'priceUsd', value: 90_000 },
    { type: 'set', name: 'monthlyRentArs', value: 500_000 },
    { type: 'next' }, { type: 'next' }, { type: 'next' }, { type: 'next' },
  ]);
  expect(result.view).toBe('result');
  expect(run([{ type: 'back' }], result).view).toBe(3);
});

test('un ejemplo o un link van directo al resultado, y reiniciar vacía', () => {
  const loaded = run([{ type: 'load', inputs: EXAMPLES[0].inputs }]);
  expect(loaded).toEqual({ view: 'result', inputs: EXAMPLES[0].inputs });
  expect(run([{ type: 'restart' }], loaded)).toEqual(initialState);
});
