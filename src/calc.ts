export interface Inputs {
  priceUsd: number;
  monthlyRentArs: number;
  financedPct: number;
  annualRatePct: number;
  years: number;
  purchaseCostsPct: number;
  rentExpensesPct: number;
  vacantMonths: number;
  rentVsInflationPct: number;
  dollarVsInflationPct: number;
}

export interface Market {
  usdArs: number;
  uva: number;
}

export interface YearPoint {
  year: number;
  netRent: number;
  installment: number;
  cumulativeFlow: number;
  propertyValue: number;
  debt: number;
  /** Patrimonio + flujo acumulado - dinero inicial. */
  gain: number;
}

/** Cuota constante del sistema francés. */
export function frenchPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
}

export function remainingBalance(principal: number, monthlyRate: number, months: number, paid: number): number {
  if (paid >= months || principal <= 0) return 0;
  if (monthlyRate === 0) return principal * (1 - paid / months);
  const payment = frenchPayment(principal, monthlyRate, months);
  const growth = (1 + monthlyRate) ** paid;
  return principal * growth - (payment * (growth - 1)) / monthlyRate;
}

/**
 * Todo se expresa en pesos de hoy. La deuda y la cuota en UVA acompañan la inflación,
 * así que en pesos de hoy la cuota es constante y lo que importa es cuánto se mueven
 * el alquiler y el dólar respecto de la inflación.
 */
export function analyze(inputs: Inputs, market: Market) {
  const priceArs = inputs.priceUsd * market.usdArs;
  const loan = (priceArs * inputs.financedPct) / 100;
  const months = inputs.years * 12;
  const rate = inputs.annualRatePct / 100 / 12;
  const installment = frenchPayment(loan, rate, months);
  const initialCash = priceArs - loan + (priceArs * inputs.purchaseCostsPct) / 100;
  // Fracción del alquiler de lista que queda después de meses vacíos y gastos.
  const keep = ((12 - inputs.vacantMonths) / 12) * (1 - inputs.rentExpensesPct / 100);
  const netRent = inputs.monthlyRentArs * keep;

  let cumulativeFlow = 0;
  const timeline: YearPoint[] = Array.from({ length: inputs.years }, (_, index) => {
    const year = index + 1;
    const yearRent = netRent * (1 + inputs.rentVsInflationPct / 100) ** index;
    cumulativeFlow += (yearRent - installment) * 12;
    const propertyValue = priceArs * (1 + inputs.dollarVsInflationPct / 100) ** year;
    const debt = remainingBalance(loan, rate, months, year * 12);
    const gain = propertyValue - debt + cumulativeFlow - initialCash;
    return { year, netRent: yearRent, installment, cumulativeFlow, propertyValue, debt, gain };
  });

  return {
    loanUva: loan / market.uva,
    installment,
    netRent,
    monthlyFlow: netRent - installment,
    requiredRent: installment / keep,
    initialCash,
    initialCashUsd: initialCash / market.usdArs,
    grossYieldPct: ((inputs.monthlyRentArs * 12) / priceArs) * 100,
    netYieldPct: ((netRent * 12) / (priceArs * (1 + inputs.purchaseCostsPct / 100))) * 100,
    timeline,
    coveredFromYear: timeline.find((p) => p.netRent >= p.installment)?.year ?? null,
    recoveredInYear: timeline.find((p) => p.gain >= 0)?.year ?? null,
  };
}

export type Analysis = ReturnType<typeof analyze>;
