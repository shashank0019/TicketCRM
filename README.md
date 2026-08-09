# Ticket Operations Portal (Mini ERP + CRM)

A full-stack Operations Portal built for a wholesale/distribution company, supporting Sales, Warehouse, and Accounts staff. This system manages customer relationships (leads and follow-ups), product inventory (with a strict audit trail of stock movements), and sales challans (with draft/confirm/cancel workflows, transactional stock checks, and PDF exports).

---

## 🏗️ Project Architecture

This project is structured as a monorepo consisting of two primary components:

```
├── backend/            # Node.js + Express + TypeScript + Prisma + PostgreSQL
└── frontend/           # React + TypeScript + Vite + Tailwind CSS
```

### 1. Backend Architecture (API Server)
- **Framework**: Node.js with Express.js written in TypeScript.
- **ORM & Database**: Prisma ORM interacting with PostgreSQL (hosted on Supabase).
- **Security**: JWT-based stateless authentication. Middleware decodes JWTs and enforces role-based access control.
- **Request Validation**: Zod schemas validate payload structures at route boundaries before passing control to controllers.
- **Service Layer Pattern**: Controllers handle HTTP parsing, whereas Services contain the business logic and database transaction scopes.
- **Concurrency & Transactions**: Critical state transitions (like confirming challans and deducting stock) are executed within atomic database transaction blocks (`prisma.$transaction`) with safety parameters for latency tolerance.

### 2. Frontend Architecture (SPA Client)
- **Framework**: React.js bundled via Vite.
- **Router**: Lightweight hash-based routing (`#dashboard`, `#products`, `#customers`, `#challans`) avoiding server-side fallback requirements.
- **State & Context**: `AuthContext` preserves session data and handles login/logout. Page-level states handle tabular queries, search filters, and modal drawer toggles.
- **Components**:
  - Reusable components (`DataTable`, `SearchableSelect`, `StatusBadge`).
  - Complex builders (`ChallanLineItemBuilder` featuring live subtotal and running totals).

---

## 🛠️ Local Development Setup

### Prerequisites
- **Node.js**: v18.0 or higher (v22 recommended)
- **PostgreSQL**: Local instance or cloud database (e.g. Supabase)

### 1. Database & Server Configuration
In the `backend/` directory, create a `.env` file with the following variables:
```env
PORT=5000
DATABASE_URL="postgresql://username:password@db.provider.co:5432/postgres?schema=public&sslmode=require&sslaccept=accept_invalid_certs&connect_timeout=30&connection_limit=5&pool_timeout=30"
JWT_SECRET="your-secure-jwt-key-goes-here"
NODE_ENV=development
```
*(Note: If your password contains special characters, make sure they are URL-encoded. E.g., `@` becomes `%40`)*

In the `frontend/` directory, create a `.env` file:
```env
VITE_API_URL="http://localhost:5000/api"
```

### 2. Run Backend Setup
Navigate to the `backend/` directory:
```bash
# Install packages
npm install

# Run migration scripts to initialize DB schema
npx prisma migrate dev --name init

# Seed database (12 products, 12 customers, and 7 challans)
npm run prisma:seed

# Start development server
npm run dev
```

### 3. Run Frontend Setup
Navigate to the `frontend/` directory:
```bash
# Install packages
npm install

# Start local server (Runs at http://localhost:3000)
npm run dev
```

---

## 🔐 Credentials for Testing

Self-service sign-up is intentionally omitted for administrative audit integrity. Use these seeded accounts to test features:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@portal.com` | `admin123` | Read/write access on all listings, seed triggers, adjustments. |
| **Sales Agent** | `sales@portal.com` | `sales123` | Log CRM leads, notes, and draft challans. Cannot edit products or confirm dispatches. |
| **Warehouse Manager** | `warehouse@portal.com` | `warehouse123` | Edit product catalogs, commit stock IN/OUT adjustments, confirm challan dispatches. |
| **Accounts Officer** | `accounts@portal.com` | `accounts123` | View-only catalog access, view challans, invoice review. |

---

## ⚙️ Environment Variables Reference

### Backend `.env`
- `PORT` (default `5000`): Port number the Express API server listens on.
- `DATABASE_URL`: Connection string for PostgreSQL database. Append options:
  - `sslmode=require&sslaccept=accept_invalid_certs` for SSL authentication.
  - `connection_limit=5&pool_timeout=30` to prevent connection pool exhaustion on remote cloud servers.
- `JWT_SECRET`: Secret key used to encrypt and sign authentication tokens.
- `NODE_ENV`: Runs in `development` or `production`.

### Frontend `.env`
- `VITE_API_URL` (default `http://localhost:5000/api`): Endpoint URL of the backend API.

---

## 🚀 How to Deploy

### 1. Database Migration
Ensure the remote database is reachable. Run Prisma migrations against the production database:
```bash
DATABASE_URL="your-production-db-url" npx prisma migrate deploy
```

### 2. Deploy Backend (API Server)
For hosting platforms like Render, Heroku, or Fly.io:
- **Build Command**: `npm install --include=dev && npx prisma generate && npm run build`
- **Start Command**: `npm start`
- **Environment Variables**: Make sure to set `DATABASE_URL`, `JWT_SECRET`, and `NODE_ENV=production` inside your service configuration settings.

### 3. Deploy Frontend (Static Web app)
For hosting platforms like Vercel, Netlify, or AWS S3:
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist/`
- **SPA Redirection**: For client-side routing fallback support on direct URL loads, configure redirection rules (e.g. adding a `_redirects` file with `/* /index.html 200` on Netlify).

---

## 💡 Assumptions Made

1. **Deliberate Exclusion of Self-Sign-up**: The application relies on administrative onboarding. Only administrators can create or provision staff member accounts to maintain strict audit integrity.
2. **Immutable Snapshot Challans**: When a sales challan is created, the system snapshots product name, SKU, and unit price into the `ChallanItem` relation. This guarantees that future adjustments to product descriptions or base pricing do not corrupt historical financial and tax reports.
3. **Draft vs. Dispatch Workflow**: Stocks are not affected when challans are in `DRAFT`. Only upon transition to `CONFIRMED` does the backend transactionally verify and deduct stock.
4. **Latency Tolerant Transactions**: High latency cloud database queries (like Supabase remote endpoints) can trigger interactive transaction timeouts. To mitigate this, `maxWait: 15000` and `timeout: 30000` parameters are explicitly applied during critical transactions.
