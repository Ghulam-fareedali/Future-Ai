# Future AI — Backend & Admin Command Center

Production-grade Node.js + SQLite backend with built-in Admin Portal for the **Future AI** educational landing page.

---

## 🌟 Key Capabilities

1. **Attendee Registration & Audit**:
   - Accepts multipart form data with proof-of-payment bank screenshot uploads (JPG/PNG/WEBP, up to 5MB).
   - Validates name, email, phone formatting, and calculates order totals with optional 7-Day Foundation Program upsell.
   - Generates unique reference IDs (e.g., `FAI-739201`) and sets initial state to `pending_verification`.

2. **Native SQLite Database**:
   - Uses Node.js v24's built-in `node:sqlite` (`DatabaseSync`) with WAL mode.
   - Zero external database services needed, zero C++ native compilation issues on Windows.
   - Tables: `admins`, `registrations`, `leads`, `workshop_settings`.

3. **Admin Command Center (`/admin`)**:
   - Ultra-sleek obsidian-black & electric-lime dark interface matching Future AI's brand identity.
   - Real-time KPI cards: Total Orders, Pending Audits, Approved Revenue in PKR, 7-Day Addon Conversion %, Captured Leads.
   - Live search (by Reference ID, Name, Email, Phone) and filtering tabs (All, Pending, Approved, Rejected).
   - Clickable receipt preview lightbox to verify bank transfer screenshots.
   - One-click "Approve" / "Reject" controls.
   - Instant WhatsApp dispatch links formatted for Pakistani numbers (`https://wa.me/...`).
   - One-click CSV export for offline analysis or bulk messaging.

4. **Public APIs**:
   - `POST /api/register` — Submit seat reservation with bank transfer receipt.
   - `POST /api/leads` — Capture homepage email reservation leads.
   - `GET /api/workshop/stats` — Dynamic live seats remaining counter.
   - `GET /api/workshop/config` — Bank details, pricing, schedule.
   - `GET /api/registrations/verify/:referenceId` — Attendee self-check status lookup.
   - `GET /api/calendar/ics` — Direct `.ics` calendar file download.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (`.env`)
The system creates `.env` automatically from `.env.example`:
```ini
PORT=5000
NODE_ENV=development
JWT_SECRET=future_ai_super_secret_jwt_key_2026_change_in_production
DEFAULT_ADMIN_EMAIL=admin@futureai.education
DEFAULT_ADMIN_PASSWORD=FutureAI@2026!
```

### 3. Initialize & Seed Database
```bash
npm run seed
```

### 4. Start Server
Development mode with automatic file reloading:
```bash
npm run dev
```
Or production mode:
```bash
npm start
```

Backend will be active at:
- **API Base:** `http://localhost:5000`
- **Admin Portal:** `http://localhost:5000/admin`
  - Default Username: `admin@futureai.education`
  - Default Password: `FutureAI@2026!`

---

## 🧪 Running Automated Tests

Run the test suite powered by Node.js native test runner:
```bash
npm test
```
Verifies 12 test cases including registration with image uploads, input validation, JWT authentication, status mutations, dynamic seat calculations, and CSV export.

---

## 📡 API Reference Overview

### Public Routes
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register` | Multipart registration with `paymentProof` file |
| `POST` | `/api/leads` | Capture early email lead from homepage |
| `GET` | `/api/workshop/stats` | Dynamic seat counters & dates |
| `GET` | `/api/workshop/config` | Bank transfer accounts & workshop info |
| `GET` | `/api/registrations/verify/:referenceId` | Public status check by reference code |
| `GET` | `/api/calendar/ics` | Download iCalendar `.ics` file |

### Admin Routes (Bearer Token Required)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/login` | Authenticate admin & receive JWT token |
| `GET` | `/api/admin/me` | Current admin profile |
| `GET` | `/api/admin/stats` | KPI counters, approved revenue, addon rate |
| `GET` | `/api/admin/registrations` | Paginated, filterable registration list |
| `GET` | `/api/admin/registrations/:id` | Full details of a registration |
| `PATCH` | `/api/admin/registrations/:id/status` | Approve, reject, or add admin notes |
| `DELETE` | `/api/admin/registrations/:id` | Delete test record |
| `GET` | `/api/admin/export` | Download full CSV spreadsheet |
| `GET` | `/api/admin/leads` | View captured leads |
| `PATCH` | `/api/admin/settings` | Update cohort capacity or dates |
