import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configure } from './configure.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
configure(app);
await app.init();
// Sin await a propósito: Vercel reemplaza listen() y nunca llama a su callback,
// así que esperarlo dejaría la API sin terminar de arrancar.
void app.listen(Number((process.env.VERCEL ? process.env.PORT : process.env.API_PORT) ?? 3001));
