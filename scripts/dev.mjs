import { spawn } from 'node:child_process';
import path from 'node:path';
import { FRONTEND_ROOT, resolveBackendTarget, spawnBackendProcess } from './backend.mjs';

const target = resolveBackendTarget();
console.log(`Starting SHREYCRAFT dev stack [backend: ${target.mode} @ ${target.cwd}]`);

const backendProc = spawnBackendProcess('dev');
const viteBin = path.join(FRONTEND_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const viteHost = process.env.VITE_HOST || process.env.HOST || '0.0.0.0';
const vitePort = String(Number(process.env.VITE_PORT) || 5173);

const viteProc = spawn(
  process.execPath,
  [viteBin, '--host', viteHost, '--port', vitePort],
  {
    cwd: FRONTEND_ROOT,
    stdio: 'inherit',
    env: process.env,
  }
);

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  try { backendProc.kill('SIGTERM'); } catch {}
  try { viteProc.kill('SIGTERM'); } catch {}
  process.exit(code);
}

backendProc.on('exit', (code) => shutdown(code ?? 0));
viteProc.on('exit', (code) => shutdown(code ?? 0));
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
