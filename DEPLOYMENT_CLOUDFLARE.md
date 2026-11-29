# Future AI — Cloudflare Worker Deployment Guide

This guide details the production deployment for **Future AI** on Cloudflare Workers using the modern **Workers with Static Assets** architecture.

---

## Architecture Overview

```
                      ┌────────────────────────────────────────┐
                      │        Cloudflare Edge Network         │
                      │  - Global Anycast CDN                  │
                      │  - SSL/TLS Full (Strict)               │
                      │  - DDoS & Web Application Firewall     │
                      └──────────────────┬─────────────────────┘
                                         │
                                         ▼
                      ┌────────────────────────────────────────┐
                      │     Cloudflare Worker: future-ai       │
                      │                                        │
                      │  [Static Assets: ./dist]               │
                      │  ├── Landing Page (/)                  │
                      │  ├── Registration (/programs/...)      │
                      │  ├── Legal Pages (/privacy-policy...)  │
                      │  └── Admin UI (/admin/)                │
                      │                                        │
                      │  [Edge API Engine: worker/index.js]    │
                      │  ├── POST /api/register (Meezan/AI)    │
                      │  ├── GET /api/registrations/verify/:id │
                      │  ├── POST /api/leads                   │
                      │  ├── GET /api/workshop/stats           │
                      │  └── /api/admin/* (Command Center)     │
                      └──────────────────┬─────────────────────┘
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 │                                               │
                 ▼                                               ▼
     ┌───────────────────────┐                       ┌───────────────────────┐
     │     Cloudflare D1     │                       │     Cloudflare R2     │
     │      (SQL Database)   │                       │ (Receipt Screenshots) │
     │  - Student Orders     │                       │  - Private Bank Slips │
     │  - Verification Logs  │                       │  - SHA-256 Hash Store │
     └───────────────────────┘                       └───────────────────────┘
```

---

## 1. Cloudflare Dashboard Settings

In your Cloudflare Dashboard under **Workers & Pages** &rarr; **future-ai** &rarr; **Settings** &rarr; **Builds**:

- **Build command**: `npm run build`
- **Deploy command**: `npx wrangler deploy`
- **Root directory**: `/`
- **Production branch**: `main`

---

## 2. Environment Variables & Secrets

### Set via Cloudflare Dashboard
Go to **Workers & Pages** &rarr; **future-ai** &rarr; **Settings** &rarr; **Variables and Secrets**:

#### Environment Variables (Plain text):
| Key | Default Value | Description |
|---|---|---|
| `ENVIRONMENT` | `production` | Deployment mode |
| `WORKSHOP_BASE_PRICE` | `49` | Seat reservation fee in PKR |
| `WORKSHOP_UPSELL_PRICE` | `4699` | 7-Day Software Suite fee in PKR |
| `BANK_NAME` | `Meezan Bank Limited` | Authoritative receiving bank |
| `BANK_ACCOUNT_TITLE` | `Future AI Labs (Pvt) Ltd` | Beneficiary account title |
| `BANK_ACCOUNT_NUMBER` | `0214 0108 9765 21` | Meezan account number |
| `BANK_IBAN` | `PK78MEZN0002140108976521` | Meezan IBAN |
| `BANK_RAAST_ID` | `03088791910` | Raast instant ID |
| `DEFAULT_ADMIN_EMAIL` | `admin@futureai.education` | Admin portal email |
| `TOTAL_SEATS` | `100` | Workshop capacity |

#### Secrets (Encrypted):
Click **Add secret** for:
- `GEMINI_API_KEY`: Your Google AI Studio API key (enables real-time receipt OCR extraction).
- `JWT_SECRET`: A secure random 64-character string (used to sign admin session tokens).
- `DEFAULT_ADMIN_PASSWORD`: Your admin portal password (default: `FutureAI@2026!`).

---

## 3. Persistent Database & Receipt Storage (Optional Cloudflare Bindings)

The Worker is built with safe in-memory fallback. To enable persistent serverless storage on Cloudflare:

### 3.1 Cloudflare D1 SQL Database
1. Run in your terminal:
   ```bash
   npx wrangler d1 create future-ai-db
   ```
2. Wrangler will output a `database_id`.
3. In `wrangler.toml`, add:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "future-ai-db"
   database_id = "<YOUR_D1_DATABASE_ID>"
   ```
4. Execute the schema migration:
   ```bash
   npx wrangler d1 execute future-ai-db --file=schema.sql --remote
   ```

### 3.2 Cloudflare R2 Private Screenshot Bucket
1. Run in your terminal:
   ```bash
   npx wrangler r2 bucket create future-ai-receipts
   ```
2. In `wrangler.toml`, add:
   ```toml
   [[r2_buckets]]
   binding = "RECEIPTS_BUCKET"
   bucket_name = "future-ai-receipts"
   ```

---

## 4. Local Testing & Verification

1. **Verify Production Frontend Build**:
   ```bash
   npm run build
   ```
   Generates `./dist` with all landing, checkout, legal, and admin pages.

2. **Verify Wrangler Deployment Configuration (Dry Run)**:
   ```bash
   npx wrangler deploy --dry-run
   ```
   Validates bundle sizes, routing rules, and variable bindings without making changes.

3. **Deploy to Cloudflare via Git**:
   Pushing to `main` automatically triggers Cloudflare to run `npm run build` and `npx wrangler deploy`!
