-- Future AI — Cloudflare D1 Database Schema
-- Execute with: npx wrangler d1 execute future-ai-db --file=schema.sql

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

CREATE INDEX IF NOT EXISTS idx_reg_ref ON registrations(reference_id);
CREATE INDEX IF NOT EXISTS idx_reg_email ON registrations(email);
CREATE INDEX IF NOT EXISTS idx_reg_status ON registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_reg_hash ON registrations(payment_proof_hash);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  source TEXT DEFAULT 'landing_page_cta',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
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

CREATE TABLE IF NOT EXISTS workshop_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Seed default settings
INSERT OR IGNORE INTO workshop_settings (key, value) VALUES ('total_seats', '100');
INSERT OR IGNORE INTO workshop_settings (key, value) VALUES ('workshop_date', 'Saturday, Nov 28, 2026');
INSERT OR IGNORE INTO workshop_settings (key, value) VALUES ('workshop_time', '7:00 PM - 9:00 PM PKT');
