import { useEffect, useRef, useState } from 'react';
import type { YearPoint } from '@cierra/domain';
import { money, shortMoney } from '../../shared/format';

const HEIGHT = 260;
const PAD = { top: 12, right: 24, bottom: 28, left: 64 };
const LINES = [
  { key: 'netRent', label: 'Alquiler neto', color: 'var(--color-series-rent)' },
  { key: 'installment', label: 'Cuota', color: 'var(--color-series-payment)' },
] as const;

/** Redondea hacia arriba a un paso fácil de leer: 1, 2, 2,5 o 5 por una potencia de diez. */
function niceStep(value: number) {
  const base = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].find((factor) => factor * base >= value)! * base;
}

export function Chart({ data }: { data: YearPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const step = niceStep(Math.max(...data.flatMap((p) => [p.netRent, p.installment]), 1) / 4);
  const max = step * 4;
  const innerWidth = Math.max(width - PAD.left - PAD.right, 1);
  const x = (i: number) => PAD.left + (i / Math.max(data.length - 1, 1)) * innerWidth;
  const y = (value: number) => PAD.top + (1 - value / max) * (HEIGHT - PAD.top - PAD.bottom);
  const point = active === null ? null : data[Math.min(active, data.length - 1)];

  return (
    <figure className="text-sm">
      <figcaption className="mb-3 flex flex-wrap justify-between gap-2">
        <strong>Alquiler neto contra cuota, por mes, en pesos de hoy</strong>
        <span className="flex gap-4 text-slate-500">
          {LINES.map((line) => (
            <span key={line.key}><i className="inline-block size-2.5 rounded-sm" style={{ background: line.color }} /> {line.label}</span>
          ))}
        </span>
      </figcaption>
      <div ref={box} className="relative w-full overflow-hidden">
        <svg
          className="block touch-pan-y [&_text]:fill-slate-500 [&_text]:text-[11px]"
          width={width}
          height={HEIGHT}
          role="img"
          aria-label="Evolución anual del alquiler neto y la cuota. Los valores están en la tabla de abajo."
          onPointerLeave={() => setActive(null)}
          onPointerMove={(event) => {
            const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - PAD.left;
            const index = Math.round((offset / innerWidth) * (data.length - 1));
            setActive(Math.min(Math.max(index, 0), data.length - 1));
          }}
        >
          {[0, 1, 2, 3, 4].map((tick) => (
            <g key={tick}>
              <line className="stroke-slate-200" x1={PAD.left} x2={width - PAD.right} y1={y(step * tick)} y2={y(step * tick)} />
              <text x={PAD.left - 8} y={y(step * tick) + 4} textAnchor="end">{shortMoney(step * tick)}</text>
            </g>
          ))}
          {data.map((p, i) =>
            i === 0 || p.year % 5 === 0 ? (
              <text key={p.year} x={x(i)} y={HEIGHT - 8} textAnchor="middle">Año {p.year}</text>
            ) : null,
          )}
          {point && <line className="stroke-slate-400 [stroke-dasharray:3_3]" x1={x(point.year - 1)} x2={x(point.year - 1)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />}
          {LINES.map((line) => (
            <polyline key={line.key} fill="none" stroke={line.color} strokeWidth={2} strokeLinejoin="round"
              points={data.map((p, i) => `${x(i)},${y(p[line.key])}`).join(' ')} />
          ))}
          {point && LINES.map((line) => (
            <circle key={line.key} className="stroke-white stroke-2" cx={x(point.year - 1)} cy={y(point[line.key])} r={5} fill={line.color} />
          ))}
        </svg>
        {point && (
          <div className="pointer-events-none absolute top-2 grid gap-1 rounded-lg border border-slate-200 bg-white p-2 text-xs shadow" style={x(point.year - 1) > width / 2 ? { left: PAD.left + 8 } : { right: PAD.right }}>
            <strong>Año {point.year}</strong>
            {LINES.map((line) => (
              <span key={line.key}><i className="inline-block size-2.5 rounded-sm" style={{ background: line.color }} /> {line.label}: {money(point[line.key])}</span>
            ))}
          </div>
        )}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-slate-500">Ver como tabla</summary>
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-right tabular-nums [&_td]:border-b [&_td]:border-slate-100 [&_td]:px-2 [&_td]:py-1 [&_th]:px-2">
            <thead><tr><th>Año</th><th>Alquiler neto</th><th>Cuota</th><th>Deuda</th><th>Flujo acumulado</th></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.year}>
                  <td>{p.year}</td><td>{money(p.netRent)}</td><td>{money(p.installment)}</td><td>{money(p.debt)}</td><td>{money(p.cumulativeFlow)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
