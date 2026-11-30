import { pathToFileURL } from 'node:url';
import { hashPassword } from './auth.js';
import { initDatabase } from './db.js';
import { env } from './env.js';

const SAMPLE_INQUIRIES = [
  {
    name: 'Aarav Patel',
    email: 'aarav@velvetroast.in',
    phone: '+91 98250 11223',
    projectType: 'Business Website',
    message:
      'Looking for a warm editorial website for our specialty coffee shop with online table booking and menu discovery.',
  },
  {
    name: 'Neha Desai',
    email: 'neha@eduspark.co',
    phone: '+91 98790 44556',
    projectType: 'Admin Dashboard',
    message:
      'We need a student enquiry portal and admin panel to manage course batches, fees, and admissions.',
  },
  {
    name: 'Kabir Shah',
    email: 'kabir@nordiksupply.com',
    phone: '+91 99099 77889',
    projectType: 'Full-Stack Web App',
    message:
      'Interested in a B2B wholesale catalogue with bulk quote requests and order tracking dashboard.',
  },
];

export async function seedAdmin(db) {
  if (!env.ADMIN_PASSWORD) {
    throw new Error(
      'ADMIN_PASSWORD is missing. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seeder.'
    );
  }
  const passwordHash = hashPassword(env.ADMIN_PASSWORD);
  const admin = await db.upsertAdmin({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
  });
  return admin;
}

export async function ensureSeededAdmin(db) {
  const totalAdmins = await db.countAdmins();
  if (totalAdmins > 0) return null;
  if (!env.ADMIN_PASSWORD) {
    console.warn(
      'No admin account found in database and ADMIN_PASSWORD is not set in .env.'
    );
    return null;
  }
  const admin = await seedAdmin(db);
  console.log(`Seeded initial admin user: ${admin.email} [db: ${db.engine}]`);
  return admin;
}

export async function seedSampleInquiries(db) {
  const existingCount = await db.countInquiries();
  if (existingCount > 0) {
    return { skipped: true, existingCount, created: [] };
  }
  const created = [];
  for (const item of SAMPLE_INQUIRIES) {
    created.push(await db.createInquiry(item));
  }
  return { skipped: false, existingCount: 0, created };
}

async function runCli() {
  const args = new Set(process.argv.slice(2));
  const withInquiries = args.has('--with-inquiries') || args.has('--inquiries');

  const db = await initDatabase();
  try {
    const admin = await seedAdmin(db);
    console.log(`Admin seeded: ${admin.name} <${admin.email}> [db: ${db.engine}]`);

    if (withInquiries) {
      const result = await seedSampleInquiries(db);
      if (result.skipped) {
        console.log(
          `Skipped sample inquiries: ${result.existingCount} inquiries already exist.`
        );
      } else {
        console.log(`Seeded ${result.created.length} sample inquiries.`);
      }
    }
  } finally {
    await db.close();
  }
}

const isEntrypoint =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  runCli().catch((err) => {
    console.error('Seeder failed:', err.message || err);
    process.exit(1);
  });
}
