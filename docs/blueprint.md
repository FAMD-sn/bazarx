# BAZARX — Architecture Blueprint

## 1. Stage 0 Audit & Design Scope
- **Unified platform**: Combines the DOROShop dedicated-route catalog & SKU/article convention (`prefix + sequential number`, e.g., `doriush1`) with the full **BAZARX** multi-country (UZ/TJ), 5-language, 0%-commission verified-store catalog platform.
- **No fake checkout**: Buyers never pay for physical goods through BAZARX; all product pages route to **"Связаться с продавцом"** (real-time WebSocket chat + direct phone/Telegram/WhatsApp/Instagram).
- **Security baseline**: No legacy Firebase keys carried over; server-side `scrypt` password hashing, in-memory Bearer sessions, `zod` input validation, strict RBAC, tenant isolation, safe URL checks, and server-side-only `@google/genai`.

## 2. Modular Monolith Architecture
- **HTTP + WebSocket Server**: `/server.ts` (Express + `ws` on port `3000` + `vite.middlewares` in dev).
- **Domain Modules**:
  - `server/types.ts` — Normalized domain types
  - `server/db.ts` — Atomic file-backed persistent store (`data/bazarx-db.json`), SKU allocation/backfill, quota checks, ad slot conflict detection
  - `server/auth.ts` — `scrypt` hashing, SHA-256 token hashing, RBAC guards, rate limiter
  - `server/gemini.ts` — Server-side Gemini (`gemini-helium`, `ai.interactions.create`) for translation, moderation, AI search, and catalog assistant
  - `server/payments.ts` — Provider-agnostic `PaymentAdapter` for BAZARX subscriptions & ads
  - `server/ws.ts` — Room-isolated real-time chat server (`/ws/chat`)

## 3. Entity Relationship Diagram (Target Production Schema)
```mermaid
erDiagram
  USERS ||--o| BUSINESS_ACCOUNTS : owns
  BUSINESS_ACCOUNTS ||--o| STORES : operates
  STORES ||--o{ PRODUCTS : lists
  STORES ||--o{ STORE_SUBSCRIPTIONS : holds
  SUBSCRIPTION_PLANS ||--o{ STORE_SUBSCRIPTIONS : defines
  STORES ||--o{ AD_BOOKINGS : books
  AD_FORMATS ||--o{ AD_BOOKINGS : configures
  CATEGORIES ||--o{ PRODUCTS : classifies
  USERS ||--o{ CONVERSATIONS : participates
  STORES ||--o{ CONVERSATIONS : receives
  CONVERSATIONS ||--o{ CHAT_MESSAGES : contains
  USERS ||--o{ REPORTS : submits
  BUSINESS_ACCOUNTS ||--o{ FINANCIAL_LEDGER : billed
```

## 4. API Summary
- **Public**: `GET /api/meta`, `GET /api/products`, `GET /api/products/:slug`, `POST /api/products/:id/contact-click`, `GET /api/stores`, `GET /api/stores/:slug`, `GET /sitemap.xml`, `GET /robots.txt`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/preferences`, `POST /api/auth/admin-setup`
- **AI (Server-Side)**: `POST /api/ai/search`, `POST /api/ai/catalog-assistant`, `POST /api/ai/translate`
- **Buyer**: `POST /api/favorites/products/:id`, `POST /api/favorites/stores/:id`, `POST /api/saved-list/:id`, `GET /api/favorites`, `POST /api/reports`, `POST /api/users/:id/block`
- **Chat**: `GET /api/conversations`, `POST /api/conversations`, `GET /api/conversations/:id/messages`, `WS /ws/chat`
- **Seller**: `GET /api/seller/overview`, `POST /api/seller/onboarding`, `POST /api/seller/products`, `PATCH /api/seller/products/:id`, `DELETE /api/seller/products/:id`, `GET /api/seller/backup`, `POST /api/seller/restore`, `POST /api/seller/subscriptions/subscribe`, `POST /api/seller/ads/book`
- **Admin (RBAC)**: `GET /api/admin/overview`, `PATCH /api/admin/businesses/:id/verify`, `PATCH /api/admin/products/:id/moderate`, `PATCH /api/admin/ads/:id/review`, `PATCH /api/admin/plans/:id`, `PATCH /api/admin/ad-formats/:id`, `PATCH /api/admin/reports/:id`, `PATCH /api/admin/settings`

## 5. RBAC Matrix
| Role | Catalog Read | Own Store CRUD | Verify Business | Moderate Products/Ads | Edit Plans/Pricing | Audit/Ledger |
| --- | --- | --- | --- | --- | --- | --- |
| BUYER | Yes | No | No | No | No | No |
| SELLER | Yes | Yes (if Verified) | No | No | No | Own invoices |
| MODERATOR | Yes | No | Yes | Yes | No | Read |
| FINANCE | Yes | No | No | No | Yes | Full |
| SUPPORT | Yes | No | No | Reports | No | Read |
| ANALYST | Yes | No | No | No | No | Read |
| ADMIN / SUPER_ADMIN | Yes | No | Yes | Yes | Yes | Full |
