// One-time background task (Kubernetes Job): print the vote totals.
const { connectVotes } = require('../db');

(async () => {
  const db = await connectVotes();
  if (!db) {
    console.log('No database available, nothing to report.');
    return;
  }
  const cats = await db.votes.countDocuments({ choice: 'cats' });
  const dogs = await db.votes.countDocuments({ choice: 'dogs' });
  console.log(`Vote report at ${new Date().toISOString()}: cats=${cats} dogs=${dogs}`);
  await db.client.close();
})().catch((err) => { console.error(err.name); process.exit(1); });
