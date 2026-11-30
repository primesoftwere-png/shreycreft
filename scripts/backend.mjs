import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const FRONTEND_ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(FRONTEND_ROOT, '.env'), quiet: true });

/**
 * Resolves the active Node.js backend workspace (preferring the standalone portfolio_backend).
 */
export function resolveBackendTarget() {
  const configuredDir = process.env.BACKEND_DIR?.trim();
  const candidates = [
    configuredDir ? path.resolve(FRONTEND_ROOT, configuredDir) : '',
    path.resolve(FRONTEND_ROOT, '..', '..', 'portfolio_backend'),
  ].filter(Boolean);

  for (const dir of candidates) {
    const serverEntry = path.join(dir, 'src', 'server.js');
    if (fs.existsSync(serverEntry)) {
      return {
        mode: 'standalone',
        cwd: dir,
        serverEntry,
        seedEntry: path.join(dir, 'src', 'scripts', 'seed.js'),
      };
    }
  }

  return {
    mode: 'embedded',
    cwd: FRONTEND_ROOT,
    serverEntry: path.join(FRONTEND_ROOT, 'server', 'index.js'),
    seedEntry: path.join(FRONTEND_ROOT, 'server', 'seed.js'),
  };
}

/**
 * Spawns a backend command ('start' | 'dev' | 'seed' | 'seed:all') using the resolved backend.
 */
export function spawnBackendProcess(action = 'start') {
  const target = resolveBackendTarget();
  let args;

  if (action === 'seed' || action === 'seed:all') {
    args = ['--no-warnings', target.seedEntry];
    if (action === 'seed:all') {
      args.push('--with-inquiries');
    }
  } else if (action === 'dev' && target.mode === 'standalone') {
    args = ['--no-warnings', '--watch', target.serverEntry];
  } else {
    args = ['--no-warnings', target.serverEntry];
  }

  return spawn(process.execPath, args, {
    cwd: target.cwd,
    stdio: 'inherit',
    env: process.env,
  });
}

const isEntrypoint =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  const action = process.argv[2] || 'start';
  const child = spawnBackendProcess(action);
  child.on('exit', (code) => process.exit(code ?? 0));
  process.on('SIGINT', () => child.kill('SIGINT'));
  process.on('SIGTERM', () => child.kill('SIGTERM'));
}
