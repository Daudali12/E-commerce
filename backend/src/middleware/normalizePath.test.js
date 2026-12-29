import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { normalizePath } from './normalizePath.js';

test('normalizes repeated path slashes without changing query values', () => {
  const req = { url: '//api///payments/test?return=https://example.com//path' };
  normalizePath(req, {}, () => {});
  assert.equal(req.url, '/api/payments/test?return=https://example.com//path');
});

test('payment POST retains its JSON body and method without a redirect', async () => {
  const app = express();
  app.use(normalizePath);
  app.use(express.json());
  app.post('/api/payments/create-checkout-session', (req, res) => res.json(req.body));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}//api/payments/create-checkout-session`, {
      method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: ['test'] })
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { items: ['test'] });
  } finally { await new Promise(resolve => server.close(resolve)); }
});
