import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MongoClient } from 'mongodb';
import { env } from './env.js';

export const VALID_STATUSES = ['New', 'Reviewed', 'Replied'];

function normalizeInquiry(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone || ''),
    projectType: String(row.projectType || row.project_type || 'Business Website'),
    message: String(row.message),
    status: VALID_STATUSES.includes(row.status) ? row.status : 'New',
    createdAt: String(row.createdAt || row.created_at),
  };
}

function normalizeAdmin(row, includePassword = false) {
  const admin = {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email).toLowerCase(),
    role: String(row.role || 'admin'),
    createdAt: String(row.createdAt || row.created_at),
  };
  if (includePassword) {
    admin.passwordHash = String(row.passwordHash || row.password_hash);
  }
  return admin;
}

async function createMongoAdapter(uri) {
  const client = new MongoClient(uri);
  await client.connect();
  const database = client.db(env.MONGODB_DB);
  const inquiries = database.collection('inquiries');
  const admins = database.collection('admins');

  await inquiries.createIndex({ createdAt: -1 });
  await admins.createIndex({ email: 1 }, { unique: true });

  return {
    engine: 'mongodb',
    async listInquiries() {
      const docs = await inquiries
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      return docs.map(normalizeInquiry);
    },
    async countInquiries() {
      return inquiries.countDocuments();
    },
    async createInquiry(data) {
      const doc = normalizeInquiry({
        id: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        phone: data.phone,
        projectType: data.projectType,
        message: data.message,
        status: 'New',
        createdAt: new Date().toISOString(),
      });
      await inquiries.insertOne({ ...doc });
      return doc;
    },
    async updateInquiryStatus(id, status) {
      const result = await inquiries.findOneAndUpdate(
        { id },
        { $set: { status } },
        { returnDocument: 'after', projection: { _id: 0 } }
      );
      return result ? normalizeInquiry(result) : null;
    },
    async deleteInquiry(id) {
      const result = await inquiries.deleteOne({ id });
      return result.deletedCount > 0;
    },
    async countAdmins() {
      return admins.countDocuments();
    },
    async findAdminByEmail(email) {
      const normalized = String(email || '').trim().toLowerCase();
      if (!normalized) return null;
      const doc = await admins.findOne({ email: normalized }, { projection: { _id: 0 } });
      return doc ? normalizeAdmin(doc, true) : null;
    },
    async findAdminById(id) {
      const doc = await admins.findOne({ id }, { projection: { _id: 0 } });
      return doc ? normalizeAdmin(doc, false) : null;
    },
    async upsertAdmin({ name, email, passwordHash, role = 'admin' }) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const now = new Date().toISOString();
      const existing = await admins.findOne({ email: normalizedEmail }, { projection: { _id: 0 } });
      if (existing) {
        await admins.updateOne(
          { email: normalizedEmail },
          { $set: { name, passwordHash, role } }
        );
        return normalizeAdmin({ ...existing, name, role }, false);
      }
      const doc = {
        id: crypto.randomUUID(),
        name,
        email: normalizedEmail,
        passwordHash,
        role,
        createdAt: now,
      };
      await admins.insertOne({ ...doc });
      return normalizeAdmin(doc, false);
    },
    async close() {
      await client.close();
    },
  };
}

async function createSqliteAdapter() {
  const { DatabaseSync } = await import('node:sqlite');
  const dbPath = env.SQLITE_PATH;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL DEFAULT 'Business Website',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
  `);

  const selectAllInquiriesStmt = db.prepare(
    'SELECT id, name, email, phone, project_type, message, status, created_at FROM inquiries ORDER BY created_at DESC'
  );
  const countInquiriesStmt = db.prepare('SELECT COUNT(*) AS count FROM inquiries');
  const selectOneInquiryStmt = db.prepare(
    'SELECT id, name, email, phone, project_type, message, status, created_at FROM inquiries WHERE id = ?'
  );
  const insertInquiryStmt = db.prepare(
    'INSERT INTO inquiries (id, name, email, phone, project_type, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const updateStatusStmt = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?');
  const deleteInquiryStmt = db.prepare('DELETE FROM inquiries WHERE id = ?');

  const countAdminsStmt = db.prepare('SELECT COUNT(*) AS count FROM admins');
  const selectAdminByEmailStmt = db.prepare(
    'SELECT id, name, email, password_hash, role, created_at FROM admins WHERE email = ?'
  );
  const selectAdminByIdStmt = db.prepare(
    'SELECT id, name, email, role, created_at FROM admins WHERE id = ?'
  );
  const insertAdminStmt = db.prepare(
    'INSERT INTO admins (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const updateAdminStmt = db.prepare(
    'UPDATE admins SET name = ?, password_hash = ?, role = ? WHERE email = ?'
  );

  return {
    engine: 'sqlite',
    dbPath,
    async listInquiries() {
      return selectAllInquiriesStmt.all().map(normalizeInquiry);
    },
    async countInquiries() {
      return Number(countInquiriesStmt.get()?.count || 0);
    },
    async createInquiry(data) {
      const entry = normalizeInquiry({
        id: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        phone: data.phone,
        projectType: data.projectType,
        message: data.message,
        status: 'New',
        createdAt: new Date().toISOString(),
      });
      insertInquiryStmt.run(
        entry.id,
        entry.name,
        entry.email,
        entry.phone,
        entry.projectType,
        entry.message,
        entry.status,
        entry.createdAt
      );
      return entry;
    },
    async updateInquiryStatus(id, status) {
      const info = updateStatusStmt.run(status, id);
      if (info.changes === 0) return null;
      const row = selectOneInquiryStmt.get(id);
      return row ? normalizeInquiry(row) : null;
    },
    async deleteInquiry(id) {
      const info = deleteInquiryStmt.run(id);
      return info.changes > 0;
    },
    async countAdmins() {
      return Number(countAdminsStmt.get()?.count || 0);
    },
    async findAdminByEmail(email) {
      const normalized = String(email || '').trim().toLowerCase();
      if (!normalized) return null;
      const row = selectAdminByEmailStmt.get(normalized);
      return row ? normalizeAdmin(row, true) : null;
    },
    async findAdminById(id) {
      const row = selectAdminByIdStmt.get(id);
      return row ? normalizeAdmin(row, false) : null;
    },
    async upsertAdmin({ name, email, passwordHash, role = 'admin' }) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = selectAdminByEmailStmt.get(normalizedEmail);
      if (existing) {
        updateAdminStmt.run(name, passwordHash, role, normalizedEmail);
        const updated = selectAdminByIdStmt.get(existing.id);
        return normalizeAdmin(updated, false);
      }
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      insertAdminStmt.run(id, name, normalizedEmail, passwordHash, role, createdAt);
      const inserted = selectAdminByIdStmt.get(id);
      return normalizeAdmin(inserted, false);
    },
    async close() {
      db.close();
    },
  };
}

export async function initDatabase() {
  if (env.MONGODB_URI) {
    return createMongoAdapter(env.MONGODB_URI);
  }
  return createSqliteAdapter();
}
