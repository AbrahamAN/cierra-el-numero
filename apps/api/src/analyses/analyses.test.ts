import 'reflect-metadata';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { EXAMPLES } from '@cierra/domain';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../app.module.js';
import { CLOCK } from '../clock.js';
import { configure } from '../configure.js';
import { SAVES_PER_MINUTE } from './analyses.controller.js';
import { TTL_DAYS } from './analyses.service.js';
import { createRepository } from './repository.provider.js';

let app: NestExpressApplication;
let url: string;
let now = Date.now();
let client = 0;

before(async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CLOCK)
    .useValue(() => now)
    .compile();
  app = module.createNestApplication<NestExpressApplication>({ bodyParser: false, logger: false });
  configure(app);
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();
});

after(() => app.close());

// Cada pedido simula una IP distinta para no chocar con el límite.
const save = (body: unknown, ip = `10.0.0.${++client}`) =>
  fetch(`${url}/api/analyses`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });

test('guarda un análisis y lo devuelve con un id corto', async () => {
  const res = await save(EXAMPLES[0].inputs);
  assert.equal(res.status, 201);
  const { id } = (await res.json()) as { id: string };
  assert.match(id, /^[A-Za-z0-9_-]{8}$/);

  const found = (await (await fetch(`${url}/api/analyses/${id}`)).json()) as { inputs: unknown };
  assert.deepEqual(found.inputs, EXAMPLES[0].inputs);
});

test('rechaza datos fuera de rango o campos de más', async () => {
  assert.equal((await save({ ...EXAMPLES[0].inputs, years: 500 })).status, 400);
  assert.equal((await save({ ...EXAMPLES[0].inputs, nombre: 'x' })).status, 400);
  assert.equal((await save({})).status, 400);
});

test('rechaza cuerpos demasiado grandes', async () => {
  assert.equal((await save({ relleno: 'x'.repeat(10_000) })).status, 413);
});

test('limita cuántas veces se puede guardar por minuto', async () => {
  const statuses = [];
  for (let n = 0; n <= SAVES_PER_MINUTE; n++) statuses.push((await save(EXAMPLES[0].inputs, '10.9.9.9')).status);
  assert.equal(statuses.at(-2), 201);
  assert.equal(statuses.at(-1), 429);
});

test('un análisis vencido o inexistente responde 404', async () => {
  const { id } = (await (await save(EXAMPLES[1].inputs)).json()) as { id: string };
  now += TTL_DAYS * 24 * 60 * 60 * 1000;
  assert.equal((await fetch(`${url}/api/analyses/${id}`)).status, 404);
  assert.equal((await fetch(`${url}/api/analyses/aaaaaaaa`)).status, 404);
});

test('publicada sin base de datos no arranca', async () => {
  await assert.rejects(createRepository({ NODE_ENV: 'production' }), /DATABASE_URL/);
});
