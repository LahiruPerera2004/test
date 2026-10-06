import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('MONGODB_URI is missing. Add it to .env.local before migrating legacy administrators.');
}

const databaseName = new URL(uri).pathname.replace(/^\//, '') || 'rcu';
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

try {
  await client.connect();
  const result = await client.db(databaseName).collection('users').updateMany(
    { role: { $exists: false } },
    { $set: { role: 'admin' } },
  );
  console.log(`Updated ${result.modifiedCount} legacy administrator account(s).`);
} finally {
  await client.close();
}
