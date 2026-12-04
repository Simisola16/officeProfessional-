# Office Professionals — Microsoft 365 Solutions & Licensing Platform

Enterprise-grade, full-stack Next.js (TypeScript) e-commerce, customer portal, and role-based admin platform for an independent Microsoft 365 cloud solutions and licensing reseller.

> **Trademark & Independence Notice:** The default brand (`Office Professionals`) is easily configurable via `src/config/brand.ts` and the Admin Dashboard (`Admin → Site & Brand Content`). No Microsoft partner badge or official authorization is claimed unless you explicitly supply verifiable credentials. Microsoft, Microsoft 365, Teams, Exchange, SharePoint, OneDrive, Word, Excel, PowerPoint, Outlook, Intune, Defender, Entra, and Purview are registered trademarks of Microsoft Corporation.

---

## Key Features

- **Public Storefront (`src/app/(storefront)`)**
  - **Homepage (`/`)**: Sticky enterprise navigation, hero with interactive Microsoft 365 workspace composition explorer, trust pillars, 6-plan product showcase with billing switcher, business segment guides, Why Choose Us matrix, 5-step onboarding process, database-backed FAQ accordion, closing CTA, and footer with independent reseller disclaimer.
  - **Microsoft 365 Catalogue (`/microsoft-365`)**: Category tabs, live search, Monthly/Annual filter, price range filter, quote-only toggle, sorting, URL query sync, and sticky compare tray (up to 4 plans).
  - **Product Detail Pages (`/microsoft-365/[slug]`)**: Includes overview, target audience, desktop vs. web/mobile vs. cloud app breakdown, storage allowances, security features, device compatibility, subscription terms, product FAQs, conditional `Product` JSON-LD, and sticky purchase/quote panel.
  - **Side-by-Side Comparison (`/compare`)**: Plan toggles, "Show differences only" switch, desktop comparison matrix, and an **intentional mobile two-plan side-by-side picker**.
  - **Business Solutions (`/business-solutions`)**: 8 enterprise deployment/migration capabilities + server-validated Quote Request form (`?plan=<slug>` pre-selection).
  - **About (`/about`), Contact (`/contact`), Support & FAQ Hub (`/support`)**, and Legal pages (`/legal/privacy`, `/legal/terms`, `/legal/refund-policy`, `/legal/disclaimer`).
- **E-Commerce & Payment Gateways**
  - Persistent MongoDB-backed shopping cart (anonymous `HttpOnly` cookie cart automatically merged into user cart on login) + slide-over drawer.
  - Exact integer **`BigInt` minor-unit (`kobo`)** money arithmetic (`src/lib/money.ts`) supporting enterprise seat totals without rounding or 32-bit overflow.
  - Server-side **Paystack** and **Flutterwave** transaction initialization, API verification (`/api/payments/verify`), and constant-time signed webhooks (`/api/webhooks/paystack` via `HMAC-SHA512`, `/api/webhooks/flutterwave` via `verif-hash` + API re-verification).
  - Atomic idempotent payment state transitions — never trusts client-side payment status.
  - Graceful **Manual Invoice Request** checkout option for corporate procurement or when live payment keys are not yet configured.
  - **Manual Fulfilment Only**: Verified paid orders enter `PAID_AWAITING_FULFILMENT` until fulfilled by an administrator in `/admin/orders/[id]`.
- **Customer Account Portal (`/account`)**
  - Registration, sign-in, forgot/reset password (single-use SHA-256 hashed tokens, 1-hour expiry, session revocation), order history, guest & authenticated order tracking (`/orders/track`), admin-recorded subscriptions, tracked support ticket history, profile update, password rotation, and "Sign out all devices".
- **Separate Role-Based Admin Dashboard (`/admin`)**
  - RBAC roles: `CUSTOMER`, `SUPPORT_AGENT`, `ADMIN`, `SUPER_ADMIN`.
  - Dashboard overview KPIs, Products & Pricing editor (with optional Cloudinary upload), Categories, Orders & Manual Fulfilment Console (with activation instructions + subscription recorder), Customers & Role management, Enquiries/Support inbox with email replies, Quote Requests pipeline, Promotional Codes & announcement banner, Website FAQs, and Homepage/Brand/Partner Credentials CMS.
- **Honest Default Seed (Zero Fabricated Prices or Claims)**
  - Seeded Microsoft 365 plans intentionally start with `UNCONFIGURED` (`null`) pricing and terms, rendering as **"Custom Quote"** until you enter real rates inside **Admin → Products & Pricing**.
  - Zero fake testimonials, client logos, customer counts, founding history, awards, or unverified Microsoft Partner badges.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript strict mode)
- **Styling & UI:** Tailwind CSS v4, shadcn/ui components (`@radix-ui/*`), `lucide-react`, Framer Motion (`reducedMotion="user"`)
- **Database:** MongoDB (6.x / 7.x / 8.x / 9.x) + Prisma ORM 6 (`prisma@6.19.3`)
- **Auth & Security:** Opaque CSPRNG database sessions (SHA-256 hashed, `HttpOnly`, `SameSite=Lax`), `bcryptjs` (cost 12), Zod validation, CSRF same-origin enforcement, sliding-window rate limiting, strict HTTP security headers & CSP
- **Integrations:** Paystack, Flutterwave, Resend (transactional email), Cloudinary (optional media upload)

---

## Quick Start

### 1. Install dependencies (automatically runs `prisma generate`)

```bash
npm install
```

### 2. Choose a MongoDB Deployment Option

> **Important (Prisma + MongoDB Requirement):** Prisma requires MongoDB to run as a **replica set** (or **MongoDB Atlas**) for database writes and transactions. Connecting to a standalone MongoDB without `replSet` allows reads, but writes will fail with `P2031`.

#### Option A: MongoDB Atlas (Recommended for Vercel & Production)

1. Create a free or dedicated cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. In **Network Access**, allow your local IP (and `0.0.0.0/0` if deploying serverless functions on Vercel).
3. Set `DATABASE_URL` in `.env` to your `mongodb+srv://...` connection string.

#### Option B: Docker Compose (Auto-Initialized Replica Set)

Start MongoDB with replica set `rs0` automatically initialized via healthcheck (defaults to `mongo:7`; override with `MONGO_VERSION=8` if desired):

```bash
docker compose up -d
```

Then set in `.env`:

```env
DATABASE_URL="mongodb://localhost:27017/office_professionals?replicaSet=rs0&directConnection=true"
```

#### Option C: Local MongoDB Community Server (v6 / v7 / v8 / v9)

If running MongoDB natively on Windows/macOS/Linux:

1. Enable replica set mode in your `mongod.cfg` / `mongod.conf`:
   ```yaml
   replication:
     replSetName: rs0
   ```
2. Restart the MongoDB service and initialize the single-node replica set once:
   ```bash
   mongosh --eval "rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })"
   ```
3. Set in `.env`:
   ```env
   DATABASE_URL="mongodb://localhost:27017/office_professionals?replicaSet=rs0&directConnection=true"
   ```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Key variables:

- `DATABASE_URL` — MongoDB connection string (Atlas `mongodb+srv://...` or replica set `mongodb://...`)
- `NEXT_PUBLIC_APP_URL` — Canonical app URL (e.g. `http://localhost:3000` or `https://yourdomain.com`; automatically falls back to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` on Vercel)
- `NEXT_PUBLIC_BRAND_NAME` — Default primary brand name
- `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` (min 10 chars), `ADMIN_SEED_NAME` — Initial `SUPER_ADMIN` seeded by `npm run db:seed`
- `PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY` — Paystack API credentials (optional until accepting live/test online payments)
- `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_PUBLIC_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` — Flutterwave credentials
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` — Optional transactional email notifications
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Optional product image uploads

> **Security:** Never expose `PAYSTACK_SECRET_KEY`, `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH`, `RESEND_API_KEY`, `CLOUDINARY_API_SECRET`, or `DATABASE_URL` to browser code.

### 4. Push MongoDB indexes & seed

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

Re-running `npm run db:seed` is safe and idempotent — it never overwrites admin-configured product pricing or customized homepage copy.

### 5. Run the application

```bash
# Development
npm run dev

# Production
npm run build
npm run start
```

---

## Deploying to Vercel

1. **Database:** Provision a **MongoDB Atlas** cluster (Atlas clusters are replica sets by default) and ensure Atlas Network Access allows connections from Vercel (`0.0.0.0/0` or Atlas/Vercel integration).
2. **Environment Variables:** In your Vercel Project Settings, configure `DATABASE_URL`, `NEXT_PUBLIC_APP_URL` (your production URL), `NEXT_PUBLIC_BRAND_NAME`, and any payment/email/Cloudinary keys.
3. **Build & Prisma Binary Targets:**
   - `prisma/schema.prisma` includes `binaryTargets = ["native", "rhel-openssl-3.0.x"]` for Vercel serverless compatibility alongside local dev.
   - `package.json` runs `prisma generate` in `postinstall` (automatically executed by Vercel during `npm install`).
4. **Initialize Indexes & Seed:** Run `npm run db:push` and `npm run db:seed` once against your production `DATABASE_URL` before opening traffic.
5. **Health Check:** Verify `GET /api/health` returns `"database": "connected"` and `"transactionsSupported": true`.

---

## Post-Install Business Configuration

1. Sign in at `/auth/login` using your `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`, then change the password immediately under **Account → Profile & Security**.
2. Open **Admin → Site & Brand Content** (`/admin/content`) to set your real company name, sales/support emails, phone number, WhatsApp number, optional street address, social URLs, disclaimer text, and (only if verified) Microsoft Partner credentials.
3. Open **Admin → Products & Pricing** (`/admin/products`) to publish real monthly/annual rates and exact subscription terms for each Microsoft 365 plan. Once priced, plans automatically switch from **Request Quote** to **Buy Now / Add to Cart**.
4. Configure webhook URLs in your payment gateway dashboard when going live:
   - **Paystack:** `https://yourdomain.com/api/webhooks/paystack`
   - **Flutterwave:** `https://yourdomain.com/api/webhooks/flutterwave` (set matching `FLUTTERWAVE_WEBHOOK_HASH`)

---

## Scripts & Verification

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint across src/
npm run test:unit   # Unit tests: BigInt money math, discounts, ObjectId/DB helpers, security, webhooks
npm run build       # Next.js production build
npm run test:e2e    # Live API & MongoDB end-to-end integration test (server must be running on :3000)
```

> **Note on Rate Limiting in Production:** `src/lib/rate-limit.ts` uses an in-memory sliding-window store suitable for single-instance deployments. For multi-instance/serverless horizontal scaling on Vercel, swap its backing store to Redis/Upstash.
