import { LIMITS, type Inputs } from '@cierra/domain';

interface Props {
  name: keyof Inputs;
  label: string;
  hint?: string;
  step: number;
  value: number;
  display: string;
  onChange: (name: keyof Inputs, value: number) => void;
}

export function Slider({ name, label, hint, step, value, display, onChange }: Props) {
  const [min, max] = LIMITS[name];
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{label}</span>
        <output className="whitespace-nowrap font-semibold text-brand-700">{display}</output>
      </span>
      <input
        type="range"
        className="mt-2 w-full accent-brand-600"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(name, Number(event.target.value))}
      />
      {hint && <span className="block text-sm text-slate-500">{hint}</span>}
    </label>
  );
}
