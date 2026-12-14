// Returns a MongoDB collection for votes, or null when no URI is set / reachable.
const { MongoClient } = require('mongodb');

async function connectVotes() {
  const uri = process.env.MONGO_URI;
  if (!uri) return null;
  try {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    return { client, votes: client.db('catsdogs').collection('votes') };
  } catch (err) {
    // Never print the URI: it contains the password
    console.error('MongoDB connection failed:', err.name);
    return null;
  }
}

module.exports = { connectVotes };
