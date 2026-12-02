const ars = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });
const decimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

export const money = (value: number) => ars.format(value);
export const usd = (value: number) => `US$ ${number.format(value)}`;
export const shortMoney = (value: number) => `$${compact.format(value)}`;
export const percent = (value: number) => `${decimal.format(value)}%`;
export const integer = (value: number) => number.format(value);
export const date = (iso: string) => iso.split('-').reverse().join('/');
