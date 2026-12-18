import 'dotenv/config';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import net from 'node:net';

export async function isMongoRunning() {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: 27017 });
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(700);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

export async function startMongo() {
  if (await isMongoRunning()) {
    console.log('MongoDB уже запущена.');
    return null;
  }

  const executable = process.env.MONGOD_PATH;
  const databasePath = process.env.MONGO_DB_PATH;
  if (!executable || !existsSync(executable)) {
    throw new Error(`MongoDB не найдена: ${executable || 'MONGOD_PATH не задан'}`);
  }
  if (!databasePath) {
    throw new Error('MONGO_DB_PATH не задан');
  }

  mkdirSync(databasePath, { recursive: true });
  const child = spawn(executable, [
    '--dbpath', databasePath,
    '--bind_ip', '127.0.0.1',
    '--port', '27017',
    '--replSet', 'rs0',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  child.stderr.on('data', (chunk) => process.stderr.write(chunk));
  child.once('exit', (code) => {
    if (code && code !== 0) console.error(`MongoDB завершилась с кодом ${code}`);
  });

  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await isMongoRunning()) {
      console.log(`MongoDB запущена, данные: ${databasePath}`);
      return child;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  child.kill();
  throw new Error('MongoDB не запустилась за 30 секунд');
}

export function stopMongo(child) {
  if (child && !child.killed) child.kill();
}
