import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/admin.model.js';
import { Project } from '../models/project.model.js';
import {
  About,
  Certification,
  Education,
  Experience,
  Message,
  Resume,
  Skill,
  Social,
} from '../models/content.models.js';
import * as data from './data.js';

/**
 * One-shot database setup.
 *
 *   npm run seed          fills only what is empty — safe to re-run
 *   npm run seed:reset    drops the content collections first
 *
 * `--reset` deliberately leaves the admin account and contact messages alone.
 * Wiping the login you are about to use, or a real enquiry from a real person,
 * is not something a content seeder should do by accident.
 */

const reset = process.argv.includes('--reset');

async function fill(Model, docs, label) {
  const count = await Model.countDocuments();
  if (count > 0 && !reset) {
    console.log(`  · ${label}: ${count} already there, skipped`);
    return;
  }
  if (reset) await Model.deleteMany({});
  await Model.insertMany(docs);
  console.log(`  ✓ ${label}: ${docs.length} inserted`);
}

async function fillSingleton(Model, doc, label) {
  const existing = await Model.findOne();
  if (existing && !reset) {
    console.log(`  · ${label}: already set, skipped`);
    return;
  }
  if (existing) await Model.deleteMany({});
  await Model.create(doc);
  console.log(`  ✓ ${label}: set`);
}

async function seedAdmin() {
  const count = await Admin.countDocuments();
  if (count > 0) {
    console.log('  · admin: already exists, skipped');
    return;
  }
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.log('  ! admin: ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipped');
    return;
  }
  if (env.ADMIN_PASSWORD.length < 8) {
    console.log('  ! admin: ADMIN_PASSWORD must be at least 8 characters — skipped');
    return;
  }
  // The pre-save hook hashes it; the plaintext never reaches the database.
  await Admin.create({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  });
  console.log(`  ✓ admin: ${env.ADMIN_EMAIL}`);
}

async function run() {
  await connectDB();
  console.log(reset ? '\n[seed] resetting content…\n' : '\n[seed] filling gaps…\n');

  await seedAdmin();
  await fill(Project, data.projects, 'projects');
  await fill(Skill, data.skills, 'skills');
  await fill(Experience, data.experience, 'experience');
  await fill(Education, data.education, 'education');
  await fill(Certification, data.certifications, 'certifications');
  await fill(Social, data.social, 'social links');
  await fillSingleton(About, data.about, 'about');
  await fillSingleton(Resume, data.resume, 'resume');

  const messages = await Message.countDocuments();
  console.log(`  · messages: ${messages} left untouched`);

  console.log('\n[seed] done.\n');
  await disconnectDB();
  process.exit(0);
}

run().catch(async (err) => {
  console.error('\n[seed] failed:', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
