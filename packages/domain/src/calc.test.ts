import { describe, expect, test } from 'vitest';
import { analyze, frenchPayment, remainingBalance, type Inputs } from './calc.js';

const base: Inputs = {
  priceUsd: 100_000, monthlyRentArs: 600_000, financedPct: 70, annualRatePct: 7, years: 20,
  purchaseCostsPct: 8, rentExpensesPct: 20, vacantMonths: 1, rentVsInflationPct: 0, dollarVsInflationPct: 0,
};
const market = { usdArs: 1000, uva: 2000 };

describe('sistema francés', () => {
  test('coincide con un valor conocido: 100.000 al 12% anual en 12 meses', () => {
    expect(frenchPayment(100_000, 0.01, 12)).toBeCloseTo(8884.88, 2);
  });

  test('sin interés reparte el capital en partes iguales', () => {
    expect(frenchPayment(1200, 0, 12)).toBe(100);
    expect(remainingBalance(1200, 0, 12, 6)).toBe(600);
  });

  test('la deuda empieza en el total y termina en cero', () => {
    expect(remainingBalance(100_000, 0.01, 12, 0)).toBeCloseTo(100_000);
    expect(remainingBalance(100_000, 0.01, 12, 11)).toBeCloseTo(8884.88 / 1.01, 1);
    expect(remainingBalance(100_000, 0.01, 12, 12)).toBe(0);
  });
});

describe('análisis', () => {
  test('calcula dinero inicial, préstamo en UVA y rentabilidad', () => {
    const result = analyze(base, market);
    expect(result.initialCash).toBeCloseTo(38_000_000);
    expect(result.initialCashUsd).toBeCloseTo(38_000);
    expect(result.loanUva).toBeCloseTo(35_000);
    expect(result.netRent).toBeCloseTo(440_000);
    expect(result.grossYieldPct).toBeCloseTo(7.2);
    expect(result.netYieldPct).toBeCloseTo((440_000 * 12 * 100) / 108_000_000);
  });

  test('el alquiler necesario deja el flujo mensual en cero', () => {
    const { requiredRent } = analyze(base, market);
    expect(analyze({ ...base, monthlyRentArs: requiredRent }, market).monthlyFlow).toBeCloseTo(0);
  });

  test('sin crédito no hay cuota', () => {
    const result = analyze({ ...base, financedPct: 0 }, market);
    expect(result.installment).toBe(0);
    expect(result.coveredFromYear).toBe(1);
  });

  test('si el alquiler le gana a la inflación, termina cubriendo la cuota', () => {
    expect(analyze(base, market).coveredFromYear).toBeNull();
    expect(analyze({ ...base, rentVsInflationPct: 4 }, market).coveredFromYear).toBeGreaterThan(1);
  });

  test('al final del plazo no queda deuda', () => {
    const { timeline } = analyze(base, market);
    expect(timeline).toHaveLength(20);
    expect(timeline.at(-1)!.debt).toBe(0);
  });
});
