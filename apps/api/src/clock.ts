/** El reloj se inyecta para poder probar vencimientos sin esperar. */
export type Clock = () => number;
export const CLOCK = Symbol('Clock');
