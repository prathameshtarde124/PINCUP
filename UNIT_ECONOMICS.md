# PINCUP Unit Economics & Sustainability Model (`UNIT_ECONOMICS.md`)

> **Constraint:** Solo-founder operated with AI-assisted development. Infrastructure and support costs must remain lean, predictable, and profitable from customer #10 onward.

---

## 1. Monthly Infrastructure Cost Model (Managed Cloud)

| Cost Component | Baseline (0–50 Workspaces) | Growth (200 Workspaces) | Notes |
|---|---:|---:|---|
| **Compute (Backend + Web Monolith)** | $20 / mo (1x 4GB VPS) | $60 / mo (2x 8GB VPS) | Fastify + Next.js in single Docker Compose stack |
| **Managed PostgreSQL + Backups** | $15 / mo | $45 / mo | Shared multi-tenant DB with strict `workspaceId` isolation |
| **Object Storage (Exports/Attachments)** | $2 / mo | $10 / mo | S3-compatible (Cloudflare R2 / Backblaze B2) |
| **Transactional Email & Monitoring** | $0–$10 / mo | $20 / mo | Resend/Postmark + basic uptime/error logs |
| **Managed AI Credits (Non-BYOK)** | ~$0.001 / reply (`gpt-4o-mini`) | ~$0.50 / active workspace | 500 credits/mo ≈ $0.50–$1.00 COGS |
| **Total Fixed + Variable COGS** | **~$47 / mo** | **~$235 / mo** | Zero Kubernetes or Elasticsearch overhead |

---

## 2. Gross Margin by Plan

| Plan | Price | Variable COGS / Customer | Gross Profit | Gross Margin |
|---|---:|---:|---:|---:|
| **Community (Self-Hosted)** | $0 | $0 (customer infra) | $0 | N/A (acquisition funnel) |
| **Professional (Self-Hosted)** | $49 / mo | ~$0.50 (license check/support) | **$48.50** | **~99%** |
| **Managed Cloud** | $29 / mo | ~$2.50 (DB share + 500 AI credits) | **$26.50** | **~91%** |
| **Agency** | $99 / mo | ~$8.00 (multi-workspace + AI) | **$91.00** | **~92%** |

---

## 3. Break-Even & Solo-Founder Sustainability

- **Infrastructure Break-Even:** **2 Managed Cloud customers** ($58/mo) or **1 Professional Self-Hosted customer** ($49/mo) covers the $47/mo baseline infrastructure.
- **Target Sustainable Baseline ($5,000 MRR):**
  - Example mix: 50 Professional Self-Hosted ($2,450) + 55 Managed Cloud ($1,595) + 10 Agency ($990) = **$5,035 MRR** with **~$250/mo total COGS** (~95% gross margin).
- **Support Cost Control:** Self-serve migration preview (`PINCUP Move`), deterministic local/BYOK AI fallback, and public `PINCUP Feedback` + docs minimize manual ticket volume per customer.
