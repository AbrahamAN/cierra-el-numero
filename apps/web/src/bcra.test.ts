import { expect, test } from 'vitest';
import { latestUpTo, todayInArgentina } from './bcra';

test('ignora los valores publicados para fechas futuras', () => {
  const rows = [
    { fecha: '2026-12-15', valor: 30 },
    { fecha: '2026-12-02', valor: 20 },
    { fecha: '2026-12-01', valor: 10 },
  ];
  expect(latestUpTo(rows, '2026-12-02')).toEqual({ value: 20, date: '2026-12-02' });
});

test('falla si no hay datos utilizables', () => {
  expect(() => latestUpTo([], '2026-12-02')).toThrow();
});

test('usa la fecha de Argentina y no la UTC', () => {
  expect(todayInArgentina(new Date('2026-12-03T01:00:00Z'))).toBe('2026-12-02');
});
