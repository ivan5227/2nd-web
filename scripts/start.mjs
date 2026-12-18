import { spawn } from 'node:child_process';
import path from 'node:path';
import { startMongo, stopMongo } from './mongo.mjs';

const production = process.argv.includes('--production');
const mongo = await startMongo();
const tsx = path.join('node_modules', 'tsx', 'dist', 'cli.mjs');
const forwarded = process.argv.slice(2).filter((arg) => arg !== '--production');
const args = [tsx];

if (!production) args.push('watch');
args.push('server/index.ts');
if (production) args.push('--production');
args.push(...forwarded);

const child = spawn(process.execPath, args, {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: production ? 'production' : 'development' },
});
let stopping = false;

function shutdown() {
  if (stopping) return;
  stopping = true;
  child.kill();
  stopMongo(mongo);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', () => stopMongo(mongo));

child.on('exit', (code) => {
  stopMongo(mongo);
  process.exitCode = code ?? 0;
});
