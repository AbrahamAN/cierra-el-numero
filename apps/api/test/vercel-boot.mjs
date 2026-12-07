// Arranca la API como lo hace Vercel: reemplaza listen() sin llamar a su callback
// y espera a que termine de importarse el módulo.
import assert from 'node:assert/strict';
import http from 'node:http';

const realListen = http.Server.prototype.listen;
let server;
http.Server.prototype.listen = function () {
  server = this;
  http.Server.prototype.listen = realListen;
  return this;
};

const timeout = setTimeout(() => {
  console.error('La API no terminó de arrancar: Vercel la cortaría.');
  process.exit(1);
}, 5000);

await import('../dist/main.js');
assert.ok(server, 'la API no llamó a listen()');

await new Promise((resolve) => realListen.call(server, 0, '127.0.0.1', resolve));
const res = await fetch(`http://127.0.0.1:${server.address().port}/api/analyses/aaaaaaaa`);
assert.equal(res.status, 404);

clearTimeout(timeout);
console.log('Arranque al estilo Vercel: ok');
process.exit(0);
