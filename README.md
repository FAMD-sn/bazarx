# BAZARX

International catalog platform of verified stores in **Uzbekistan (UZS)** and **Tajikistan (TJS)** with **0% sales commission**, 5 strictly separated languages (`ru`, `tg`, `uz-Latn`, `uz-Cyrl`, `en`), SKU/article auto-generation, server-side Gemini AI (search, translation, moderation, catalog assistant), real-time WebSocket chat, Seller Portal, BAZARX Ads, and RBAC Admin Console.

## Quick Start
1. Copy `.env.example` to `.env` and fill values as needed:
   - `GEMINI_API_KEY` — Enables AI Search, Auto-Translation, AI Moderation, and Catalog Assistant. When unset, the app explicitly reports unavailability and queues new listings for `PENDING_MANUAL_REVIEW`.
   - `ADMIN_EMAIL` / `ADMIN_PASSCODE` — Optional bootstrap credentials for `SUPER_ADMIN`. If omitted, visit `/admin` to use the one-time First-Run Admin Setup form.
   - `PAYMENT_PROVIDER_KEY` / `PAYMENT_WEBHOOK_SECRET` — Leave empty for honest unconfigured/sandbox invoicing mode.
2. Run `npm install` and `npm run dev` (starts Express + WebSocket + Vite on port `3000`).
3. Run `npm run build` and `npm run lint` to verify production bundling and TypeScript checks.

## Key Directories
- `server.ts`, `server/` — Express API, WebSocket chat (`/ws/chat`), persistent store (`data/bazarx-db.json`), Gemini AI integration, and payment adapter.
- `src/` — React 19 SPA with Tailwind v4, 5-language i18n, buyer storefront, seller portal, and admin console.
- `docs/` — Architecture blueprint, ER diagram, cost comparison, payment provider matrix, and legal checklist.

## Backup & Restore
- Sellers can export their catalog to JSON and restore items inside `/seller` → **JSON Backup**. Restored listings always re-enter `PENDING_MANUAL_REVIEW`.
- Server data persists atomically in `data/bazarx-db.json` (back up this file or migrate to PostgreSQL for multi-node production deployments).
