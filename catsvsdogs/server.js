const express = require('express');
const client = require('prom-client');
const { connectVotes } = require('./db');

const app = express();
app.use(express.urlencoded({ extended: false }));

const PORT = process.env.PORT || 3000;
const TITLE = process.env.APP_TITLE || 'Cats vs Dogs';
const VERSION = process.env.APP_VERSION || 'v1';

const register = new client.Registry();
client.collectDefaultMetrics({ register });
const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['route', 'status'],
  registers: [register]
});

app.use((req, res, next) => {
  res.on('finish', () => {
    const route = req.route ? req.route.path : 'unknown';
    if (route !== '/metrics') httpRequests.inc({ route, status: res.statusCode });
  });
  next();
});

let db = null;
const memory = { cats: 0, dogs: 0 };

async function counts() {
  if (!db) return { ...memory };
  return {
    cats: await db.votes.countDocuments({ choice: 'cats' }),
    dogs: await db.votes.countDocuments({ choice: 'dogs' })
  };
}

app.get('/', async (req, res, next) => {
  try {
    const c = await counts();
    res.send(`<!doctype html><title>${TITLE}</title>
<body style="font-family:Arial;text-align:center;margin-top:60px">
<h1>${TITLE}</h1>
<form method="post" action="/vote">
  <button name="choice" value="cats" style="font-size:24px;padding:16px 32px">Cats (${c.cats})</button>
  <button name="choice" value="dogs" style="font-size:24px;padding:16px 32px">Dogs (${c.dogs})</button>
</form>
<p>Version: <b>${VERSION}</b></p>
<p>Storage: ${db ? 'mongodb' : 'memory'}</p>
<p>Pod: ${process.env.HOSTNAME || 'local'}</p>
<p>Deployed automatically by Jenkins</p>
</body>`);
  } catch (err) { next(err); }
});

app.post('/vote', async (req, res, next) => {
  try {
    const { choice } = req.body || {};
    if (!['cats', 'dogs'].includes(choice)) return res.status(400).send('choice must be cats or dogs');
    if (db) await db.votes.insertOne({ choice, at: new Date() });
    else memory[choice] += 1;
    res.redirect('/');
  } catch (err) { next(err); }
});

app.get('/results', async (req, res, next) => {
  try { res.json(await counts()); } catch (err) { next(err); }
});

app.get('/health', (req, res) => res.send('ok'));

// Burns CPU on purpose (used to trigger the CPU alert). Yields so health checks still answer.
app.get('/load', (req, res) => {
  const seconds = Math.min(Number(req.query.seconds) || 150, 300);
  const end = Date.now() + seconds * 1000;
  const burn = () => {
    const slice = Date.now() + 80;
    while (Date.now() < slice) Math.sqrt(Math.random());
    if (Date.now() < end) setTimeout(burn, 10);
  };
  setImmediate(burn);
  res.send(`Burning CPU for ${seconds}s on pod ${process.env.HOSTNAME || 'local'}`);
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

async function start(port = PORT) {
  db = await connectVotes();
  return app.listen(port, () => console.log(`Cats vs Dogs ${VERSION} on port ${port}`));
}

if (require.main === module) {
  start().then((server) => {
    process.on('SIGTERM', () => server.close(() => process.exit(0)));
  });
}

module.exports = { start };
