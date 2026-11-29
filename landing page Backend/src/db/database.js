import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { ENV } from '../config/env.js';

// Ensure data directory exists
const dbDir = path.dirname(ENV.DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize SQLite database instance
export const db = new DatabaseSync(ENV.DB_PATH);

// Enable WAL mode for high performance concurrency
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

/**
 * Initialize database schema with automated safe column migrations
 */
export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      country_code TEXT DEFAULT '+92',
      workshop_name TEXT NOT NULL,
      addon_selected INTEGER DEFAULT 0,
      addon_name TEXT,
      coupon_code TEXT,
      discount_amount REAL DEFAULT 0,
      subtotal TEXT NOT NULL,
      total_payable TEXT NOT NULL,
      expected_amount_num REAL DEFAULT 49,
      payment_method TEXT DEFAULT 'bank_transfer',
      payment_proof_filename TEXT,
      payment_proof_path TEXT,
      payment_proof_size INTEGER,
      payment_proof_hash TEXT,
      extracted_amount REAL,
      extracted_tx_ref TEXT,
      extracted_date TEXT,
      extracted_sender_bank TEXT,
      extracted_receiving_bank TEXT,
      extracted_receiver_name TEXT,
      extracted_receiver_account TEXT,
      extracted_iban_raast TEXT,
      extracted_status TEXT,
      extracted_raw_json TEXT,
      ai_analysis_status TEXT DEFAULT 'pending',
      ai_confidence_score REAL,
      ai_flag_reasons TEXT,
      payment_status TEXT DEFAULT 'pending_verification',
      registration_status TEXT DEFAULT 'hold',
      admin_notes TEXT,
      verified_at TEXT,
      verified_by TEXT,
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_registrations_ref ON registrations(reference_id);
    CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
    CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(payment_status);

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      name TEXT,
      phone TEXT,
      source TEXT DEFAULT 'landing_page_cta',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

    CREATE TABLE IF NOT EXISTS workshop_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_email TEXT,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
  `);

  // Safe progressive migrations for any pre-existing database columns
  const migrationColumns = [
    { col: 'expected_amount_num', type: 'REAL DEFAULT 49' },
    { col: 'coupon_code', type: 'TEXT' },
    { col: 'discount_amount', type: 'REAL DEFAULT 0' },
    { col: 'payment_proof_hash', type: 'TEXT' },
    { col: 'extracted_amount', type: 'REAL' },
    { col: 'extracted_tx_ref', type: 'TEXT' },
    { col: 'extracted_date', type: 'TEXT' },
    { col: 'extracted_sender_bank', type: 'TEXT' },
    { col: 'extracted_receiving_bank', type: 'TEXT' },
    { col: 'extracted_receiver_name', type: 'TEXT' },
    { col: 'extracted_receiver_account', type: 'TEXT' },
    { col: 'extracted_iban_raast', type: 'TEXT' },
    { col: 'extracted_status', type: 'TEXT' },
    { col: 'extracted_raw_json', type: 'TEXT' },
    { col: 'ai_analysis_status', type: "TEXT DEFAULT 'pending'" },
    { col: 'ai_confidence_score', type: 'REAL' },
    { col: 'ai_flag_reasons', type: 'TEXT' },
    { col: 'registration_status', type: "TEXT DEFAULT 'hold'" },
    { col: 'verified_by', type: 'TEXT' }
  ];

  for (const m of migrationColumns) {
    try {
      db.exec(`ALTER TABLE registrations ADD COLUMN ${m.col} ${m.type};`);
    } catch (e) {
      // Column already exists, ignore
    }
  }

  try {
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_registrations_hash ON registrations(payment_proof_hash);
      CREATE INDEX IF NOT EXISTS idx_registrations_tx_ref ON registrations(extracted_tx_ref);
    `);
  } catch (e) {
    // Indexes already exist or pending
  }
}

// Log audit action helper
export function logAuditAction(adminEmail, action, targetType, targetId, details, ipAddress = '') {
  try {
    const stmt = db.prepare(`
      INSERT INTO audit_logs (admin_email, action, target_type, target_id, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      adminEmail || 'system',
      action,
      targetType || 'registration',
      String(targetId || ''),
      typeof details === 'object' ? JSON.stringify(details) : String(details || ''),
      ipAddress
    );
  } catch (err) {
    console.error('Failed to log audit event:', err);
  }
}

// Initialize on import
initDatabase();
