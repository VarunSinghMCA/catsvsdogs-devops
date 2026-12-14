// Scheduled maintenance (Kubernetes CronJob): delete votes older than RETENTION_DAYS.
const { connectVotes } = require('../db');

(async () => {
  const days = Number(process.env.RETENTION_DAYS) || 30;
  const db = await connectVotes();
  if (!db) {
    console.log('No database available, nothing to clean.');
    return;
  }
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const result = await db.votes.deleteMany({ at: { $lt: cutoff } });
  console.log(`Cleanup done: removed ${result.deletedCount} votes older than ${days} days.`);
  await db.client.close();
})().catch((err) => { console.error(err.name); process.exit(1); });
