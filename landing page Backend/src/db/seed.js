import bcrypt from 'bcryptjs';
import { db, initDatabase } from './database.js';
import { ENV } from '../config/env.js';
import { WORKSHOP_DEFAULTS } from '../config/workshop.js';

export async function seedDatabase() {
  initDatabase();

  // Check if default admin exists
  const checkAdminStmt = db.prepare('SELECT id, email FROM admins WHERE email = ?');
  const existingAdmin = checkAdminStmt.get(ENV.DEFAULT_ADMIN_EMAIL);

  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(ENV.DEFAULT_ADMIN_PASSWORD, salt);

    const insertAdminStmt = db.prepare(`
      INSERT INTO admins (name, email, password_hash, role)
      VALUES (?, ?, ?, 'admin')
    `);

    insertAdminStmt.run(ENV.DEFAULT_ADMIN_NAME, ENV.DEFAULT_ADMIN_EMAIL, hash);
    console.log(`[SEED] Default Admin created: ${ENV.DEFAULT_ADMIN_EMAIL}`);
  } else {
    console.log(`[SEED] Admin already exists: ${existingAdmin.email}`);
  }

  // Seed default workshop settings
  const settingsToSeed = [
    { key: 'total_seats', value: String(ENV.TOTAL_SEATS) },
    { key: 'default_remaining_seats', value: String(ENV.DEFAULT_REMAINING_SEATS) },
    { key: 'workshop_date', value: WORKSHOP_DEFAULTS.session.date },
    { key: 'workshop_time', value: WORKSHOP_DEFAULTS.session.time },
    { key: 'workshop_title', value: WORKSHOP_DEFAULTS.session.title },
    { key: 'base_price', value: String(ENV.WORKSHOP_BASE_PRICE) },
    { key: 'upsell_price', value: String(ENV.WORKSHOP_UPSELL_PRICE) },
    { key: 'registration_open', value: 'true' }
  ];

  const upsertSettingStmt = db.prepare(`
    INSERT INTO workshop_settings (key, value)
    VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  for (const s of settingsToSeed) {
    upsertSettingStmt.run(s.key, s.value);
  }

  console.log('[SEED] Workshop settings initialized successfully.');
}

// Execute if run directly from CLI
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('Database seeding complete.');
      process.exit(0);
    })
    .catch(err => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}
