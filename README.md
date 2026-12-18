# Shri Hari Enterprises (SHE)

Customer storefront (`client-ui`) and platform documentation for **Shri Hari Enterprises**, an event-driven microservices e-commerce and order management platform for industrial coatings, thinners, dyes, and exterior finishes.

- **Storefront:** https://shriharienterprises.shop
- **Admin Dashboard:** https://admin.shriharienterprises.shop
- **API Gateway:** https://api.shriharienterprises.shop

---

## System Architecture

```text
  client-ui (Next.js / Vercel)       admin-dashboard (React + Vite / Vercel)
        |                                     |
        +-------------+     +-----------------+
                      |     |
                      v     v
            Cloudflare DNS & Tunnel (TLS)
                        |
                        v
          NGINX Ingress Controller (Amazon EKS)
       +----------------+----------------+-----------------+
       |                |                |                 |
       v                v                v                 v
  auth-service   catalog-service   order-service      ws-service
  (Port 5001)     (Port 5002)       (Port 5003)       (Port 5004)
  PostgreSQL      MongoDB + S3      MongoDB           Socket.IO
       |                |                |                 ^
       | JWKS           | Kafka          | Kafka           |
       +----------------+------> Aiven Apache Kafka -------+--> notification-service
                                                                (Nodemailer Email)
```

---

## Repositories Overview

The SHE platform is organized across decoupled service and infrastructure repositories:

| Repository | Purpose | Port | Primary Stack | Data / Messaging |
| :--- | :--- | :--- | :--- | :--- |
| `client-ui` | Public storefront, catalog browsing, cart, checkout, order tracking | `3000` | Next.js 16.4, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit, React Query, Socket.IO Client | REST (`api.*`), WSS |
| `admin-dashboard` | Catalog, category, pricing, order status, and customer management UI | `5173` | React 19, Vite 8, TypeScript, React Router 7, Tailwind CSS v4, Zustand, React Query, Axios | REST (`api.*`), WSS |
| `auth-service` | Registration, HTTP-only cookie login, RBAC, RS256 token issuance, JWKS | `5001` | Node.js, Express 5, TypeScript, TypeORM, `jsonwebtoken`, `bcryptjs` | PostgreSQL |
| `catalog-service` | Categories, variant attribute schemas, products, S3 media uploads | `5002` | Node.js, Express 4, TypeScript, Mongoose, `@aws-sdk/client-s3`, `express-fileupload` | MongoDB, AWS S3, Kafka (Producer) |
| `order-service` | Checkout, coupon engine, server-side pricing, Razorpay/Stripe, webhooks | `5003` | Node.js, Express 4, TypeScript, Mongoose, `razorpay`, `stripe` | MongoDB (`productCache`, idempotency), Kafka (Pub/Sub) |
| `ws-service` | Authenticated real-time order updates pushed to storefront & admin | `5004` | Node.js, TypeScript, Socket.IO, `jwks-rsa` | Kafka (Consumer) |
| `notification-service` | Asynchronous HTML transactional email worker (orders, status, failures) | — | Node.js, TypeScript, Nodemailer | Kafka (Consumer) |
| `deployment` | Kubernetes manifests, Ingress rules, ConfigMaps, Secrets, Argo CD, `cloudflared` | — | Amazon EKS, NGINX Ingress, Cloudflare Tunnel, Argo CD YAML | — |

---

## Technology Stack

- **Frontend:** Next.js 16 (Turbopack, Cache Components), React 19, Vite 8, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Redux Toolkit, Zustand, TanStack React Query, Framer Motion, Socket.IO Client
- **Backend:** Node.js, Express (`4.x` / `5.x`), TypeScript, TypeORM, Mongoose, KafkaJS, Socket.IO, Razorpay SDK, AWS SDK S3, Nodemailer, Winston
- **Data & Messaging:** PostgreSQL, MongoDB, Apache Kafka (Aiven Managed Kafka with TLS), AWS S3
- **Auth & Security:** RS256 asymmetric JWTs (`/.well-known/jwks.json`), `jwks-rsa`, `express-jwt`, HTTP-only cookies, `bcryptjs`, Razorpay HMAC-SHA256 signature verification
- **Infrastructure & CI/CD:** Docker, Docker Hub, Amazon EKS, NGINX Ingress Controller, Cloudflare Tunnel (`cloudflared`), Argo CD GitOps, Vercel, GitHub Actions, SonarCloud, Jest, Supertest, Vitest

---

## Key Architecture Highlights

- **Stateless RS256 JWKS Authentication:** `auth-service` signs tokens using an RSA private key and exposes public keys via `/.well-known/jwks.json`. Downstream services (`catalog-service`, `order-service`, and `ws-service`) verify JWTs locally via `jwks-rsa` without per-request auth calls.
- **Event-Driven Catalog Sync (`productCache`):** `catalog-service` publishes product and pricing mutations to Kafka. `order-service` maintains a synchronized local `productCache` collection in MongoDB so checkout pricing remains fast and resilient to catalog service restarts.
- **Server-Authoritative Checkout & Idempotency:** Final order amounts and coupon discounts are resolved strictly server-side from `productCache`. Online orders transition to paid only after cryptographic Razorpay `HMAC-SHA256` signature and webhook verification.
- **Zero-ELB HTTPS Ingress:** Services run behind `ClusterIP` Services in Amazon EKS and receive public HTTPS traffic from Cloudflare edge through an in-cluster `cloudflared` tunnel routed into the NGINX Ingress Controller.
- **Automated Quality & Delivery Pipelines:** GitHub Actions workflows run ESLint, unit/integration tests (including ephemeral PostgreSQL containers), TypeScript compilation, SonarCloud static analysis, and multi-stage Docker Hub image builds on push to `main`.

---

## `client-ui` Routes

- `/` — Storefront home (categories, featured catalog, client reviews, project stories)
- `/shop` — Filterable & sortable product catalog
- `/products/[id]` — Product detail, variant selection, pack pricing
- `/about` — Brand story, mission, manufacturing values
- `/careers` — Workplace overview, benefits, and open roles
- `/checkout` & `/payment` — Address management, Cash on Delivery, Razorpay checkout
- `/orders` & `/orders/[orderId]` — Live order tracking via Socket.IO
- `/account`, `/account/login`, `/account/register` — Customer profile and session management

---

## Running `client-ui` Locally

### Prerequisites

- Node.js 20+ and npm
- Running backend gateway/services or deployed API endpoint

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   Configure environment variables:

   ```env
   NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000
   NEXT_PUBLIC_SOCKET_SERVICE_URL=http://localhost:5004
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

### Scripts

```bash
npm run dev     # Start local Next.js dev server
npm run lint    # Run ESLint checks
npm run build   # Build production bundle
npm run start   # Start production server
```
