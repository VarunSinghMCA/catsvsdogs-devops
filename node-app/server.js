const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL;
const MESSAGE = 'Hello from the feature branch';

let notes = null;            // MongoDB collection, when available
const memory = [];

app.get('/', (req, res) => res.json({ message: MESSAGE, database: notes ? 'mongodb' : 'memory' }));
app.get('/health', (req, res) => res.send('ok'));

app.get('/notes', async (req, res, next) => {
  try {
    res.json(notes ? await notes.find({}, { projection: { _id: 0 } }).toArray() : memory);
  } catch (err) { next(err); }
});

app.post('/notes', async (req, res, next) => {
  try {
    const text = req.body && req.body.text;
    if (!text) return res.status(400).json({ error: 'text is required' });
    if (notes) await notes.insertOne({ text });
    else memory.push({ text });
    res.status(201).json({ text });
  } catch (err) { next(err); }
});

async function start(port = PORT) {
  if (MONGO_URL) {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    notes = client.db('notesdb').collection('notes');
    console.log('Connected to MongoDB');
  }
  return app.listen(port, () => console.log(`Listening on ${port}`));
}

if (require.main === module) {
  start().catch((err) => { console.error(err.name); process.exit(1); });
}

module.exports = { start };
