import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FALLBACK_MARKET, type MarketData } from '@cierra/domain';
import { latestUpTo, todayInArgentina } from './bcra.source.js';
import { FRESH_MS, MarketService, RETRY_MS } from './market.service.js';

const data: MarketData = { uva: { value: 10, date: '2026-12-01' }, usdArs: { value: 20, date: '2026-12-01' } };

function setup() {
  const state = { now: 0, calls: 0, fails: false };
  const source = {
    async fetch() {
      state.calls++;
      if (state.fails) throw new Error('caído');
      return data;
    },
  };
  return { state, service: new MarketService(source, () => state.now) };
}

test('guarda el dato y no vuelve a pedirlo mientras está vigente', async () => {
  const { state, service } = setup();
  assert.equal((await service.get()).source, 'live');
  assert.equal((await service.get()).source, 'cache');
  assert.equal(state.calls, 1);

  state.now = FRESH_MS;
  assert.equal((await service.get()).source, 'live');
  assert.equal(state.calls, 2);
});

test('las consultas simultáneas comparten un solo pedido', async () => {
  const { state, service } = setup();
  await Promise.all([service.get(), service.get(), service.get()]);
  assert.equal(state.calls, 1);
});

test('si el BCRA falla entrega el último dato bueno y espera antes de reintentar', async () => {
  const { state, service } = setup();
  await service.get();
  state.fails = true;
  state.now = FRESH_MS;

  assert.deepEqual(await service.get(), { ...data, source: 'stale' });
  assert.equal((await service.get()).source, 'stale');
  assert.equal(state.calls, 2);

  state.fails = false;
  state.now += RETRY_MS;
  assert.equal((await service.get()).source, 'live');
});

test('sin ningún dato previo usa los valores de respaldo', async () => {
  const { state, service } = setup();
  state.fails = true;
  assert.deepEqual(await service.get(), { ...FALLBACK_MARKET, source: 'fallback' });
  assert.equal((await service.get()).source, 'fallback');
});

test('ignora los valores publicados para fechas futuras', () => {
  const rows = [{ fecha: '2026-12-15', valor: 30 }, { fecha: '2026-12-02', valor: 20 }];
  assert.deepEqual(latestUpTo(rows, '2026-12-02'), { value: 20, date: '2026-12-02' });
  assert.throws(() => latestUpTo([], '2026-12-02'));
});

test('usa la fecha de Argentina y no la UTC', () => {
  assert.equal(todayInArgentina(new Date('2026-12-03T01:00:00Z')), '2026-12-02');
});
