# Future AI — Practical AI Masterclass & Automation Platform

[![Vite](https://img.shields.io/badge/Frontend-Vite%206-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%2024-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/Database-SQLite%20(WAL)-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)
[![Gemini](https://img.shields.io/badge/AI%20Vision-Gemini%203.8%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![Cloudflare](https://img.shields.io/badge/Deployment-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com/)
[![License](https://img.shields.io/badge/License-Proprietary-B8F010?style=for-the-badge&logoColor=black)](LICENSE)

A production-grade, full-stack educational web application and admissions engine for **Future AI**. Built for high-conversion student onboarding, real-time Meezan Bank transfer verification with Google Gemini AI Vision forensics, and an administrative command center.

---

## 🚀 Key Highlights & Capabilities

### 1. High-Performance Editorial Frontend
- **Obsidian & Neon-Green Design System**: High-contrast cyberpunk editorial theme featuring signature `#B8F010` electric lime accents, responsive typographic hierarchies, and fluid layout grids.
- **Micro-Interactions & Motion**: Smooth GSAP scroll pipelines, interactive squircle canvases, and magnetic CTA elements.
- **2-Hour Live Workshop & Upsell**:
  - Base Workshop Seat Reservation: **PKR 49**
  - VIP Upgrade: **+ PKR 4,699** (*7-Day AI Accelerator + Complete White-Label AI Business Software Suite & Client Reseller Rights*).
  - Total Calculated Fee: **PKR 4,748**
- **Dynamic Status Lookup Modal**: Attendees can check their registration and payment approval status in real-time by entering their Reference ID (`FAI-xxxxxx`) or Email.
- **WhatsApp Support Integration**: Floating WhatsApp support button across all pages, connecting prospective students directly with the admissions team (`+92 319 0715327`).
- **Comprehensive Legal Suite**: Dedicated policy pages for `/privacy-policy`, `/terms-and-conditions`, `/refund-policy`, and `/earnings-disclaimer`.

### 2. Meezan Bank Payment System & AI Forensics
- **Authoritative Receiving Account**: Exclusively configured for Meezan Bank Limited:
  - **Account Title**: `Future AI Labs (Pvt) Ltd`
  - **Account Number**: `0214 0108 9765 21`
  - **IBAN**: `PK78MEZN0002140108976521`
  - **Raast ID**: `03088791910`
- **Multi-Stage Upload Feedback**: Real-time 6-stage animated progress indicator (Encrypting screenshot &rarr; OCR extraction &rarr; Amount validation &rarr; Meezan Bank routing check &rarr; Duplicate hash check &rarr; Holding activation).
- **Google Gemini Vision OCR**: Direct integration with `gemini-3.8-flash` via Google AI Studio. Extracts:
  - Payable amount
  - Transaction reference number
  - Beneficiary title and account matching
  - Sending bank and transaction timestamp
- **Fraud Prevention & Duplicate Detection**: Computes SHA-256 cryptographic hashes for every uploaded screenshot and enforces database uniqueness constraints to eliminate duplicate payments.
- **Human-in-the-Loop Safeguard**: Screenshots alone are never treated as settled cash; final admissions confirmation requires admin reconciliation against bank records.

### 3. Admin Command Center (`/admin`)
- **Obsidian Dark Interface**: Accessible at `http://localhost:5000/admin`.
- **Live Metrics & KPIs**: Total Orders, Pending Verification, Needs Review, Approved Revenue (PKR), Available Seats, Upsell Take Rate, and Captured Leads.
- **Triage & Filtering**: Filter by *All*, *Pending Audit*, *Needs Review*, *Approved*, and *Rejected*.
- **Forensics Audit Lightbox**: Side-by-side comparison between expected registration metadata and AI-extracted receipt values with anomaly alerts.
- **One-Click Actions**: Approve, Mark for Review, Reject, or Delete registrations.
- **One-Click WhatsApp Dispatch**: Pre-populated confirmation message link configured for Pakistani phone numbers (`+92...`).
- **CSV Data Export**: One-click export of registration records for cohort management.
- **Structured Audit Logging**: Every administrative mutation is recorded in `audit_logs` with timestamps, admin ID, and previous states.

---

## 🛠️ Tech Stack & Architecture

```
Future AI Full-Stack Platform
├── Frontend (Client)
│   ├── Vite 6 (Multi-Page Build Engine)
│   ├── Vanilla ES Modules & Modern CSS
│   ├── GSAP 3.12 (Scroll Animations)
│   └── Lucide Icons (Accessible Vector Icons)
│
├── Backend (API & Admin Server)
│   ├── Node.js 24 + Express
│   ├── Native DatabaseSync (node:sqlite with WAL Mode)
│   ├── Multer (Secure File Uploads with MIME Validation)
│   ├── Express Rate Limit & Helmet Security Headers
│   ├── JSON Web Tokens (JWT) & Bcrypt Password Hashing
│   └── Google Gemini Vision API (gemini-3.8-flash)
│
└── Deployment & Edge
    ├── Cloudflare Pages (Static Edge Caching & Headers)
    ├── Cloudflare Wrangler (Configuration & Variables)
    └── PM2 / Docker (Production Backend Orchestration)
```

---

## 📂 Project Structure

```text
├── index.html                           # Future AI Master Landing Page
├── programs/
│   └── ai-workshop/
│       └── register/
│           └── index.html               # 2-Step Checkout, Upsell & Receipt Upload
├── privacy-policy/                      # Legal Privacy Policy Page
├── terms-and-conditions/                # Legal Terms & Conditions Page
├── refund-policy/                       # 100% Satisfaction & Refund Policy
├── earnings-disclaimer/                 # Transparent Earnings Disclaimer
├── public/
│   ├── _headers                         # Cloudflare Pages Security & Cache Headers
│   └── images/                          # Brand assets, instructor & feedback images
├── src/
│   ├── scripts/                         # Frontend modules (register.js, animations.js)
│   └── styles/                          # CSS architecture (variables, reset, register)
├── landing page Backend/                # Express & SQLite Backend System
│   ├── data/                            # Persistent SQLite database (future_ai.db)
│   ├── uploads/receipts/                # Secure receipt screenshot storage
│   ├── src/
│   │   ├── config/                      # Workshop constants & environment loaders
│   │   ├── db/                          # Database schema, migrations & seed scripts
│   │   ├── middleware/                  # JWT auth, rate limiters, upload validator
│   │   ├── routes/                      # Public (/api) and Admin (/api/admin) routes
│   │   ├── services/                    # Gemini Vision AI Analyzer & hash engine
│   │   └── views/admin/                 # Admin Command Center SPA (HTML/CSS/JS)
│   ├── tests/                           # Native Node.js test suite (12 unit tests)
│   ├── .env.example                     # Environment template (safe for version control)
│   └── server.js                        # Backend entry point
├── wrangler.toml                        # Cloudflare deployment manifest
├── DEPLOYMENT_CLOUDFLARE.md             # Cloudflare production deployment guide
└── README.md                            # Project documentation
```

---

## 🚦 Getting Started (Local Development)

### Prerequisites
- **Node.js**: v20.x or v24.x recommended
- **NPM**: v10.x or higher
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/Ghulam-fareedali/Future-Ai.git
cd Future-Ai
```

### 2. Frontend Setup
Install dependencies and launch the Vite dev server:
```bash
npm install
npm run dev
```
- **Local URL:** `http://localhost:5173`
- **Registration URL:** `http://localhost:5173/programs/ai-workshop/register`

### 3. Backend Setup
In a new terminal window:
```bash
cd "landing page Backend"
npm install
```

Configure your environment variables:
```bash
cp .env.example .env
```
Edit `.env` and set:
```ini
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key
DEFAULT_ADMIN_EMAIL=admin@futureai.education
DEFAULT_ADMIN_PASSWORD=FutureAI@2026!

# Google AI Studio Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
```

Initialize and seed the database with administrative accounts and default workshop settings:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev     # or node src/server.js
```
- **API Base:** `http://localhost:5000`
- **Admin Command Center:** `http://localhost:5000/admin`
  - **Email:** `admin@futureai.education`
  - **Password:** `FutureAI@2026!`

---

## 🧪 Testing & Quality Assurance

The backend includes a comprehensive automated test suite powered by Node.js native test runner:

```bash
cd "landing page Backend"
npm test
```

### Verified Test Suite (12/12 Passing)
- `GET /api/health` — API service heartbeat
- `GET /api/workshop/stats` — Dynamic capacity and seat counters
- `POST /api/leads` — Homepage email lead capture
- `POST /api/register` — Rejection of submissions missing payment receipts
- `POST /api/register` — Successful registration with multipart image uploads
- `GET /api/registrations/verify/:referenceId` — Attendee reference ID lookup
- `POST /api/admin/login` — Authentication failure on invalid credentials
- `POST /api/admin/login` — Default admin authentication and JWT issuance
- `GET /api/admin/stats` — Protected administrative metrics
- `PATCH /api/admin/registrations/:id/status` — Status mutation (approved/review/reject)
- `GET /api/admin/export` — Secure CSV export with forensics
- `GET /api/calendar/ics` — Direct iCalendar event generation

Production build verification:
```bash
npm run build
```

---

## 🔒 Security & Data Protection

- **Zero-Leak Version Control**: All `.env` files, SQLite database files (`*.db`), uploaded user payment slips, and build outputs are strictly excluded via `.gitignore`.
- **Cryptographic File Hashing**: Every uploaded screenshot is hashed with SHA-256 upon arrival to detect duplicate submissions and prevent replay fraud.
- **Server-Side Pricing**: Prices and package fees are strictly computed on the server based on authoritative workshop configuration, preventing client-side price tampering.
- **Rate Limiting**: Public registration endpoints and admin authentication routes are protected against brute-force and denial-of-service attempts.
- **Strict MIME Validation**: Only valid image types (`image/jpeg`, `image/png`, `image/webp`) with a 5MB size limit are accepted.

---

## ☁️ Cloudflare Deployment

See [DEPLOYMENT_CLOUDFLARE.md](DEPLOYMENT_CLOUDFLARE.md) for detailed deployment instructions:
1. **Frontend**: Deploy `dist/` directly to **Cloudflare Pages** via Git integration (`npm run build`).
2. **Edge Security**: `public/_headers` provisions strict caching rules and CSP/frame-protection headers.
3. **Backend**: Host `landing page Backend` on your persistent Node.js environment (VPS, Docker, or Cloudflare Tunnel) with PM2.

---

## 📄 License & Credits

- **Author & Founder**: Ghulam Fareed Ali
- **Organization**: Future AI Labs (Pvt) Ltd
- **Branding**: FUTURE.AI — Practical Artificial Intelligence Learning & Automation
