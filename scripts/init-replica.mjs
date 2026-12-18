import { MongoClient } from 'mongodb';

export async function initReplica() {
  const client = new MongoClient('mongodb://127.0.0.1:27017/admin?directConnection=true', {
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await client.connect();
    const admin = client.db('admin');
    try {
      await admin.command({ replSetGetStatus: 1 });
    } catch (error) {
      if (error?.code !== 94) throw error;
      await admin.command({
        replSetInitiate: {
          _id: 'rs0',
          members: [{ _id: 0, host: '127.0.0.1:27017' }],
        },
      });
    }

    for (let attempt = 0; attempt < 60; attempt += 1) {
      try {
        const status = await admin.command({ replSetGetStatus: 1 });
        if (status.myState === 1) {
          console.log('MongoDB replica set готов.');
          return;
        }
      } catch {
        // Elections can briefly close a connection; retry until the timeout.
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error('MongoDB replica set не стал PRIMARY за 30 секунд');
  } finally {
    await client.close().catch(() => undefined);
  }
}
