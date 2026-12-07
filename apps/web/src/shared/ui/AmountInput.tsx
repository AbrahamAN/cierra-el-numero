interface Props {
  label: string;
  hint?: string;
  prefix: string;
  value: number;
  onChange: (value: number) => void;
}

export function AmountInput({ label, hint, prefix, value, onChange }: Props) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      <span className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-300 px-4 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/20">
        <span className="text-slate-500">{prefix}</span>
        <input
          type="text"
          inputMode="numeric"
          className="w-full min-w-0 bg-transparent py-3 text-2xl font-semibold outline-none"
          value={value ? value.toLocaleString('es-AR') : ''}
          onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, '').slice(0, 12)))}
        />
      </span>
      {hint && <span className="mt-1 block text-sm text-slate-500">{hint}</span>}
    </label>
  );
}
