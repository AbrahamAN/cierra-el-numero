import { EXAMPLES, type Inputs } from '@cierra/domain';

export type View = 1 | 2 | 3 | 'result';

export interface WizardState {
  view: View;
  inputs: Inputs;
}

export type WizardAction =
  | { type: 'set'; name: keyof Inputs; value: number }
  | { type: 'load'; inputs: Inputs }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'restart' };

export const emptyInputs: Inputs = { ...EXAMPLES[1].inputs, priceUsd: 0, monthlyRentArs: 0 };
export const initialState: WizardState = { view: 1, inputs: emptyInputs };

export const canContinue = ({ view, inputs }: WizardState) => view !== 1 || (inputs.priceUsd > 0 && inputs.monthlyRentArs > 0);

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'set':
      return { ...state, inputs: { ...state.inputs, [action.name]: action.value } };
    case 'load':
      return { view: 'result', inputs: action.inputs };
    case 'next':
      if (!canContinue(state) || state.view === 'result') return state;
      return { ...state, view: state.view === 3 ? 'result' : ((state.view + 1) as View) };
    case 'back':
      if (state.view === 1) return state;
      return { ...state, view: state.view === 'result' ? 3 : ((state.view - 1) as View) };
    case 'restart':
      return initialState;
  }
}
