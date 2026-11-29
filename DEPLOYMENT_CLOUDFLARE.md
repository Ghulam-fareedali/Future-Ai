# Future AI — Production Cloudflare Deployment Guide

This guide provides complete instructions for deploying the **Future AI** Full-Stack Application to Cloudflare and connecting it with the backend verification engine.

---

## Architecture Overview

```
                      ┌────────────────────────────────────────┐
                      │           Cloudflare Edge              │
                      │  - Global CDN (Anycast Network)        │
                      │  - Enterprise DDoS & WAF Protection    │
                      │  - SSL/TLS Full (Strict) Encryption    │
                      └──────────────────┬─────────────────────┘
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 │                                               │
                 ▼                                               ▼
     ┌───────────────────────┐                       ┌───────────────────────┐
     │   Cloudflare Pages    │                       │  Future AI Backend    │
     │  Static Assets & Vite │                       │ Node.js Express Core  │
     │   - HTML / CSS / JS   │                       │  - Gemini Vision AI   │
     │   - Edge Caching      │                       │  - Meezan Verification│
     │   - Multi-Page Routes │                       │  - SQLite Database    │
     └───────────────────────┘                       │  - Admin Command Ctr  │
                                                     └───────────────────────┘
```

---

## 1. Frontend Deployment (Cloudflare Pages)

### Step 1.1: Build Command & Settings
- **Framework Preset**: `Vite`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Root directory**: `/` (project root)
- **Node.js version**: `20.x` or higher (Set environment variable `NODE_VERSION=20.18.0`)

### Step 1.2: Cloudflare Dashboard Setup
1. Log into your [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Navigate to **Workers & Pages** &rarr; **Create Application** &rarr; **Pages** &rarr; **Connect to Git**.
3. Select your repository: `Future Ai` (`fareedali-demo/Future-Ai` or your designated repo).
4. Configure build settings:
   - **Project Name**: `future-ai`
   - **Production Branch**: `main`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Click **Save and Deploy**.

### Step 1.3: Custom Domain & Routing
1. In Cloudflare Pages, go to **Custom Domains**.
2. Add your primary apex or subdomain (e.g. `futureai.education` or `www.futureai.education`).
3. Cloudflare will automatically provision SSL certificates.

---

## 2. Backend Deployment Options

Since the backend uses Node.js v24 native SQLite (`node:sqlite`) and processes file uploads with SHA-256 hash detection, there are two production deployment architectures:

### Option A: Standard Production Node Service (Recommended)
Deploy `landing page Backend` to any persistent container or Linux host (e.g. Render, Railway, Fly.io, DigitalOcean, Hetzner, or AWS Lightsail) and proxy through Cloudflare:

1. **Environment Variables**:
   ```ini
   PORT=5000
   NODE_ENV=production
   JWT_SECRET=<your-cryptographically-random-64-char-secret>
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=https://futureai.education,https://www.futureai.education

   # Default Admin Credentials
   DEFAULT_ADMIN_EMAIL=admin@futureai.education
   DEFAULT_ADMIN_PASSWORD=<your-secure-admin-password>

   # Meezan Bank Account Settings
   BANK_NAME=Meezan Bank Limited
   BANK_ACCOUNT_TITLE=Future AI Labs (Pvt) Ltd
   BANK_ACCOUNT_NUMBER=0214 0108 9765 21
   BANK_IBAN=PK78MEZN0002140108976521
   BANK_RAAST_ID=03088791910

   # Gemini Vision API Key
   GEMINI_API_KEY=<your-google-ai-studio-gemini-key>
   GEMINI_MODEL=gemini-1.5-flash
   ```

2. **Run with PM2 in Production**:
   ```bash
   cd "landing page Backend"
   npm install --production
   npm run seed
   pm2 start src/server.js --name "future-ai-backend"
   pm2 save
   pm2 startup
   ```

3. **Cloudflare Reverse Proxy Route**:
   In your Cloudflare dashboard for `futureai.education`:
   - Point `api.futureai.education` to your server IP.
   - Or configure Cloudflare Page Rules / Workers Route to route `/api/*` and `/uploads/*` to the backend.

### Option B: Cloudflare Tunnel (Zero-Trust Local/Private Server)
If hosting on your own server or private VM without exposing open ports:
1. Install `cloudflared`:
   ```bash
   cloudflared tunnel create future-ai-backend
   ```
2. In `~/.cloudflared/config.yml`:
   ```yaml
   tunnel: <TUNNEL_ID>
   credentials-file: /root/.cloudflared/<TUNNEL_ID>.json

   ingress:
     - hostname: api.futureai.education
       service: http://localhost:5000
     - service: http_status:404
   ```
3. Run tunnel:
   ```bash
   cloudflared tunnel run future-ai-backend
   ```

---

## 3. Gemini Vision AI Setup

To activate instant OCR and fraud checks for uploaded Meezan Bank receipts:
1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Create or select a project and generate a free API key.
3. Add `GEMINI_API_KEY=your_key_here` to `landing page Backend/.env`.
4. Restart the backend service. All subsequent bank transfer screenshots will be extracted and analyzed automatically!

---

## 4. Admin Command Center Access

- **URL**: `http://localhost:5000/admin` (or `https://api.futureai.education/admin`)
- **Default Email**: `admin@futureai.education`
- **Default Password**: `FutureAI@2026!`
- **Features**:
  - Live revenue and order metrics
  - Needs Review / Requires Audit triage tab
  - Side-by-side AI Vision forensics comparison
  - One-click seat confirmation with WhatsApp dispatch template
  - CSV export for admissions record-keeping
