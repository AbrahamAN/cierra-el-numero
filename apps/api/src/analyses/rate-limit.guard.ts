import { CanActivate, ExecutionContext, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../clock.js';

export const SAVES_PER_MINUTE = 10;
const WINDOW_MS = 60_000;

/**
 * Límite por IP en ventanas de un minuto, en memoria: en serverless cada instancia cuenta por su lado.
 * Es propio porque @nestjs/throttler usa require() sobre NestJS (ESM) y Vercel no lo permite.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly windows = new Map<string, { count: number; resetsAt: number }>();

  constructor(@Inject(CLOCK) private readonly now: Clock) {}

  canActivate(context: ExecutionContext): boolean {
    const ip = context.switchToHttp().getRequest<{ ip?: string }>().ip ?? '';
    const now = this.now();
    for (const [key, window] of this.windows) {
      if (window.resetsAt <= now) this.windows.delete(key);
    }
    const window = this.windows.get(ip) ?? { count: 0, resetsAt: now + WINDOW_MS };
    this.windows.set(ip, window);
    if (++window.count > SAVES_PER_MINUTE) {
      throw new HttpException('Demasiados pedidos. Probá en un minuto.', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
