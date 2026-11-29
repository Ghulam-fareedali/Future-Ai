import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'future_ai_fallback_secret_key_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173')
    .split(',')
    .map(s => s.trim()),
  DEFAULT_ADMIN_EMAIL: process.env.DEFAULT_ADMIN_EMAIL || 'admin@futureai.education',
  DEFAULT_ADMIN_PASSWORD: process.env.DEFAULT_ADMIN_PASSWORD || 'FutureAI@2026!',
  DEFAULT_ADMIN_NAME: process.env.DEFAULT_ADMIN_NAME || 'Future AI Admin',
  UPLOAD_DIR: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads/receipts'),
  DB_PATH: path.resolve(__dirname, '../../', process.env.DB_PATH || 'data/future_ai.db'),
  TOTAL_SEATS: parseInt(process.env.TOTAL_SEATS, 10) || 100,
  DEFAULT_REMAINING_SEATS: parseInt(process.env.DEFAULT_REMAINING_SEATS, 10) || 10,
  WORKSHOP_BASE_PRICE: parseInt(process.env.WORKSHOP_BASE_PRICE, 10) || 49,
  WORKSHOP_UPSELL_PRICE: parseInt(process.env.WORKSHOP_UPSELL_PRICE, 10) || 4699,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  BANK_NAME: process.env.BANK_NAME || 'Meezan Bank Limited',
  BANK_ACCOUNT_TITLE: process.env.BANK_ACCOUNT_TITLE || 'Future AI Labs (Pvt) Ltd',
  BANK_ACCOUNT_NUMBER: process.env.BANK_ACCOUNT_NUMBER || '0214 0108 9765 21',
  BANK_IBAN: process.env.BANK_IBAN || 'PK78MEZN0002140108976521',
  BANK_RAAST_ID: process.env.BANK_RAAST_ID || '03088791910'
};
