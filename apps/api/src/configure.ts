import type { NestExpressApplication } from '@nestjs/platform-express';

export function configure(app: NestExpressApplication) {
  app.setGlobalPrefix('api');
  // Detrás del proxy de la plataforma, la IP real llega en X-Forwarded-For.
  app.set('trust proxy', 1);
  app.useBodyParser('json', { limit: '4kb' });
  app.enableShutdownHooks();
}
