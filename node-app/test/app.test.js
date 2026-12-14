const test = require('node:test');
const assert = require('node:assert');
const { start } = require('../server');

test('health check and notes', async (t) => {
  const server = await start(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(() => server.close());

  assert.strictEqual((await fetch(`${base}/health`)).status, 200);
  const created = await fetch(`${base}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'first note' })
  });
  assert.strictEqual(created.status, 201);
});
