import { spawn } from 'node:child_process';
import path from 'node:path';
import { startMongo, stopMongo } from './mongo.mjs';
import { initReplica } from './init-replica.mjs';

const mongo = await startMongo();

try {
  await initReplica();
  const prisma = path.join('node_modules', 'prisma', 'build', 'index.js');
  const tsx = path.join('node_modules', 'tsx', 'dist', 'cli.mjs');
  await run([prisma, 'generate']);
  await run([prisma, 'db', 'push']);
  await run([tsx, 'prisma/seed.ts']);
  console.log('База настроена. Теперь можно запускать npm run dev.');
} finally {
  stopMongo(mongo);
}

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`Команда завершилась с кодом ${code}`)));
  });
}
