# BAZARX — Cost Comparison, Payment Providers & Legal Readiness

## 1. Estimated Monthly Infrastructure Costs (USD, Assumptions)
Assumptions: avg 40 active SKUs/store, 3 compressed JPEG images/SKU (~150 KB each), 100k–10M catalog views/month, WebSocket chat load scaling linearly.

| Active Stores | Current Modular Monolith + R2 + Managed Postgres | Firebase (Firestore + Storage + Auth) |
| --- | --- | --- |
| 100 | ~$25–45/mo (1 small compute + Postgres + R2) | ~$10–30/mo (near free tier, low reads) |
| 500 | ~$55–95/mo | ~$60–160/mo (search/read fan-out rises) |
| 1,000 | ~$110–180/mo | ~$180–450/mo |
| 5,000 | ~$320–550/mo (replicas + Redis + CDN) | ~$900–2,200+/mo |
| 10,000 | ~$650–1,100/mo | ~$2,000–4,800+/mo |

*Takeaway*: Moving product catalog and search off Firestore to PostgreSQL (`pg_trgm` / full-text search) + Cloudflare R2 object storage avoids exponential read/egress billing past ~500 stores.

## 2. External Payment Providers (BAZARX Service Billing Only)
All providers below are **REQUIRES EXTERNAL ACTION** — they cannot be live until a legal entity signs merchant agreements and sets server env vars (`PAYMENT_PROVIDER_KEY`, `PAYMENT_WEBHOOK_SECRET`).

| Provider | Country | Integration Status | Required Action |
| --- | --- | --- | --- |
| Payme | UZ | REQUIRES EXTERNAL ACTION | UZ legal entity, merchant contract, API key |
| Click | UZ | REQUIRES EXTERNAL ACTION | Merchant ID, Service ID, Secret Key |
| Uzum Bank | UZ | REQUIRES EXTERNAL ACTION | Corporate contract & webhook setup |
| Alif Bank / Mobi | TJ | REQUIRES EXTERNAL ACTION | TJ merchant contract & signing key |
| Dushanbe City (DC) | TJ | REQUIRES EXTERNAL ACTION | Acquiring agreement & API credentials |

## 3. Legal Readiness Checklist (Not Legal Advice)
- [ ] Register legal entity(ies) in Uzbekistan and/or Tajikistan (or cross-border holding structure).
- [ ] Have local counsel review `/legal` drafts: Terms of Service, Privacy Policy, Seller Agreement, Advertising Terms, Refund Policy (BAZARX services only).
- [ ] Confirm cross-border data localization obligations (e.g., UZ personal data storage requirements).
- [ ] Configure tax invoicing / electronic receipts for subscription & ad revenue.
- [ ] Establish trademark clearance and prohibited-goods moderation policy per jurisdiction.
