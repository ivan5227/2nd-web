import 'dotenv/config';
import express from 'express';
import next from 'next';
import { api } from './api';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const port = readNumberArg('--port', Number(process.env.PORT) || 7100);
const hostname = readStringArg('--host', process.env.HOSTNAME || '0.0.0.0');
const nextApp = next({ dev: !production, hostname, port });
const handle = nextApp.getRequestHandler();

await nextApp.prepare();

const server = express();
server.disable('x-powered-by');
server.use('/api', api);
server.use((req, res) => handle(req, res));

server.listen(port, hostname, () => {
  console.log(`Pokédex: http://localhost:${port}`);
  console.log(`Бэкофис: http://localhost:${port}/admin`);
});

function readStringArg(name: string, fallback: string) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function readNumberArg(name: string, fallback: number) {
  const value = Number(readStringArg(name, String(fallback)));
  return Number.isInteger(value) && value > 0 ? value : fallback;
}
