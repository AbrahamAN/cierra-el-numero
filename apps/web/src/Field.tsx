interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  show: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, min, max, step, show, onChange }: SliderProps) {
  return (
    <label className="field">
      <span>{label} <output>{show}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Amount({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="text" inputMode="numeric" value={value ? value.toLocaleString('es-AR') : ''}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 12)))} />
    </label>
  );
}
