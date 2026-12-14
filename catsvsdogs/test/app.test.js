const test = require('node:test');
const assert = require('node:assert');
const { start } = require('../server');

test('Cats vs Dogs app', async (t) => {
  delete process.env.MONGO_URI; // tests use in-memory storage
  const server = await start(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(() => server.close());

  await t.test('health check returns ok', async () => {
    const res = await fetch(`${base}/health`);
    assert.strictEqual(res.status, 200);
  });

  await t.test('a vote is counted', async () => {
    await fetch(`${base}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'choice=cats',
      redirect: 'manual'
    });
    const body = await (await fetch(`${base}/results`)).json();
    assert.strictEqual(body.cats, 1);
  });

  await t.test('an invalid vote is rejected', async () => {
    const res = await fetch(`${base}/vote`, { method: 'POST' });
    assert.strictEqual(res.status, 400);
  });

  await t.test('metrics are exposed', async () => {
    const text = await (await fetch(`${base}/metrics`)).text();
    assert.match(text, /http_requests_total/);
  });
});
