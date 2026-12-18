import { startMongo, stopMongo } from './mongo.mjs';

const mongo = await startMongo();
if (!mongo) process.exit(0);

console.log('MongoDB работает. Остановка: Ctrl+C.');
process.on('SIGINT', () => {
  stopMongo(mongo);
  process.exit(0);
});
process.on('SIGTERM', () => stopMongo(mongo));
