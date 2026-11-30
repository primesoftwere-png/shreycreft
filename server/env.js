import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

function parsePositiveInt(raw, fallback, name, max = Number.MAX_SAFE_INTEGER) {
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > max) {
    throw new Error(`Invalid ${name} environment variable: "${raw}"`);
  }
  return parsed;
}

const defaultSqlitePath = path.join(ROOT_DIR, 'server', 'data', 'inquiries.db');
const rawSqlitePath = process.env.SQLITE_PATH?.trim();

const fallbackSecret = crypto.randomBytes(32).toString('hex');
const configuredSecret = process.env.AUTH_SECRET?.trim();

export const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV?.trim() || 'development',
  PORT: parsePositiveInt(process.env.PORT?.trim(), 3001, 'PORT', 65535),
  VITE_PORT: parsePositiveInt(process.env.VITE_PORT?.trim(), 5173, 'VITE_PORT', 65535),
  HOST: process.env.HOST?.trim() || '0.0.0.0',
  CORS_ORIGIN: process.env.CORS_ORIGIN?.trim() || '',
  MONGODB_URI: process.env.MONGODB_URI?.trim() || '',
  MONGODB_DB: process.env.MONGODB_DB?.trim() || 'shreycraft_portfolio',
  SQLITE_PATH: rawSqlitePath ? path.resolve(ROOT_DIR, rawSqlitePath) : defaultSqlitePath,
  AUTH_SECRET: configuredSecret || fallbackSecret,
  AUTH_TOKEN_TTL_HOURS: parsePositiveInt(
    process.env.AUTH_TOKEN_TTL_HOURS?.trim(),
    168,
    'AUTH_TOKEN_TTL_HOURS',
    24 * 365
  ),
  ADMIN_NAME: process.env.ADMIN_NAME?.trim() || 'Shrey Ponkiya',
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL?.trim() || 'shreyponkiya@gmail.com').toLowerCase(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD?.trim() || '',
});
  