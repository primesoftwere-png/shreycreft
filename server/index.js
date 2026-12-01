import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  clearSessionCookie,
  extractToken,
  setSessionCookie,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './auth.js';
import { VALID_STATUSES, initDatabase } from './db.js';
import { ROOT_DIR, env } from './env.js';
import { ensureSeededAdmin } from './seed.js';

const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ALLOWED_ORIGINS = env.CORS_ORIGIN.split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 12;
const loginAttempts = new Map();

function checkRateLimit(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 0, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

function recordFailedLogin(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedLogins(key) {
  loginAttempts.delete(key);
}

function validateInquiryPayload(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request payload.' };
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const projectType =
    typeof body.projectType === 'string' && body.projectType.trim()
      ? body.projectType.trim()
      : 'Business Website';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || name.length > 120) {
    return { error: 'Please provide your name (max 120 characters).' };
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return { error: 'Please provide a valid email address.' };
  }
  if (phone.length > 80) {
    return { error: 'Phone / company must be 80 characters or fewer.' };
  }
  if (projectType.length > 80) {
    return { error: 'Project type must be 80 characters or fewer.' };
  }
  if (!message || message.length > 4000) {
    return { error: 'Please provide project details (max 4000 characters).' };
  }

  return { data: { name, email, phone, projectType, message } };
}

async function resolveAuthenticatedAdmin(req, db) {
  const token = extractToken(req);
  if (!token) return null;
  const payload = verifyAdminToken(token);
  if (!payload) return null;
  const admin = await db.findAdminById(payload.sub);
  return admin || null;
}

async function startServer() {
  const db = await initDatabase();
  await ensureSeededAdmin(db);

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  if (ALLOWED_ORIGINS.length > 0) {
    app.use((req, res, next) => {
      const origin = req.headers.origin;
      if (ALLOWED_ORIGINS.includes('*')) {
        res.setHeader('Access-Control-Allow-Origin', '*');
      } else if (origin && ALLOWED_ORIGINS.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
      }
      return next();
    });
  }

  async function requireAdmin(req, res, next) {
    const admin = await resolveAuthenticatedAdmin(req, db);
    if (!admin) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    req.admin = admin;
    return next();
  }

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      database: db.engine,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    const admin = await resolveAuthenticatedAdmin(req, db);
    if (!admin) {
      return res.json({ authenticated: false, admin: null });
    }
    return res.json({ authenticated: true, admin });
  });

  app.post('/api/auth/login', async (req, res) => {
    const ipKey = req.ip || 'unknown';
    if (!checkRateLimit(ipKey)) {
      return res.status(429).json({
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!EMAIL_RE.test(email) || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const adminRecord = await db.findAdminByEmail(email);
    if (!adminRecord || !verifyPassword(password, adminRecord.passwordHash)) {
      recordFailedLogin(ipKey);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    clearFailedLogins(ipKey);
    const admin = {
      id: adminRecord.id,
      name: adminRecord.name,
      email: adminRecord.email,
      role: adminRecord.role,
    };
    const token = signAdminToken(admin);
    setSessionCookie(req, res, token);

    return res.json({ authenticated: true, admin });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.post('/api/inquiries', async (req, res) => {
    const { data, error } = validateInquiryPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    const inquiry = await db.createInquiry(data);
    return res.status(201).json({ inquiry });
  });

  app.get('/api/inquiries', requireAdmin, async (_req, res) => {
    const inquiries = await db.listInquiries();
    res.json({ inquiries, database: db.engine });
  });

  app.patch('/api/inquiries/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
    if (!id || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      });
    }
    const inquiry = await db.updateInquiryStatus(id, status);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ inquiry });
  });

  app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }
    const deleted = await db.deleteInquiry(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ ok: true, id });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    const legacyRedirects = {
      '/projects': '/work',
      '/capabilities': '/approach',
      '/stack': '/tech',
      '/packages': '/services',
    };

    app.use(express.static(DIST_DIR, { redirect: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();

      if (req.path.length > 1 && req.path.endsWith('/')) {
        const clean = req.path.replace(/\/+$/, '') || '/';
        const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
        return res.redirect(301, `${clean}${qs}`);
      }

      if (legacyRedirects[req.path]) {
        return res.redirect(301, legacyRedirects[req.path]);
      }

      if (req.path === '/admin' || req.path.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const adminHtml = path.join(DIST_DIR, 'admin.html');
        return res.sendFile(fs.existsSync(adminHtml) ? adminHtml : path.join(DIST_DIR, 'index.html'));
      }

      if (req.path === '/') {
        return res.sendFile(path.join(DIST_DIR, 'index.html'));
      }

      const candidateHtml = path.join(DIST_DIR, `${req.path.replace(/^\/+/, '')}.html`);
      if (candidateHtml.startsWith(DIST_DIR) && fs.existsSync(candidateHtml)) {
        return res.sendFile(candidateHtml);
      }

      res.status(404);
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const notFoundHtml = path.join(DIST_DIR, '404.html');
      return res.sendFile(fs.existsSync(notFoundHtml) ? notFoundHtml : path.join(DIST_DIR, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  const server = app.listen(env.PORT, env.HOST, () => {
    const targetInfo = db.dbPath ? `${db.engine} (${db.dbPath})` : db.engine;
    console.log(
      `SHREYCRAFT server listening on http://${env.HOST === '0.0.0.0' ? 'localhost' : env.HOST}:${env.PORT} [env: ${env.NODE_ENV}, db: ${targetInfo}]`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
