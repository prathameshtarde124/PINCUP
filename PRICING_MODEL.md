# PINCUP Commercial & Pricing Model (`PRICING_MODEL.md`)

> **Core Principle:** No per-agent penalty on self-hosted installations. No per-resolution AI tax where vendor silence counts as success. Transparent, monthly, self-serve cancellation and downgrades.

---

## 1. Proposed Plan Architecture

| Plan | Price | Deployment | Seats | Websites | Monthly Conversations | AI & Governance |
|---|---:|---|---|---|---|---|
| **Community** | **$0 / mo** | Self-hosted (MIT Core) | Unlimited | 1 | Unlimited (local DB) | BYOK / Local AI, Full Data Export (`PINCUP Move`), Audit Logs, RBAC |
| **Professional (Self-Hosted)** | **$49 / mo per instance** | Self-hosted (Customer Infra) | **Unlimited** | 10 | Unlimited | All Community + `PINCUP Verify` Ledger, `PINCUP Insights` Cohorts, Knowledge Gaps, Revenue Inbox, Automations, Custom Branding |
| **Managed Cloud** | **From $29 / mo** | PINCUP Managed Cloud | 5 included (+$5/seat or flat) | 3 | 2,500 / mo | Managed DB/backups, 500 managed AI credits (or BYOK), Verify, Insights, Knowledge Gaps, Automations |
| **Agency** | **From $99 / mo** | Managed or Multi-Client | Unlimited | 25 | 15,000 / mo | Multi-workspace / client deployments, white-label branding, priority migration |
| **Enterprise** | **Custom** | Dedicated / VPC | Unlimited | Unlimited | Custom | Dedicated infra, custom migration engineering, SLA contract |

*Note: Essential security (RBAC, audit logs, authorized data export/delete) is **never** withheld behind an enterprise paywall.*

---

## 2. Total Cost of Ownership (TCO) Comparison: 1 to 100 Agents (Monthly USD)

Assumptions for equivalent usage:
- **AI volume:** 500 AI-handled conversations/month.
- **Self-hosted infra cost:** ~$12/mo VPS for PINCUP/Chatwoot; ~$25/mo VPS for Zammad (6GB+ RAM).
- **BYOK LLM API cost:** ~$2–$5/mo for 500 conversations on `gpt-4o-mini` / open-weight APIs.
- **Competitor rates:** Based on verified 2025/2026 published pricing (`COMPETITOR_RESEARCH.md`).

| Team Size | **PINCUP Pro (Self-Hosted)** | **PINCUP Managed Cloud** | **Chatwoot Self-Hosted Premium ($19/ag)** | **Chatwoot Self-Hosted Enterprise ($99/ag)** | **Intercom Essential + Fin ($29/seat + $0.99/res)** | **Zendesk Suite Team ($55/ag + $1.50/res)** | **Help Scout Standard ($25/user)** | **Crisp Essentials ($95/ws)** |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **1 Agent** | $49 + $15 infra/BYOK = **$64** | **$29** | $19 + $12 = **$31** | $99 + $12 = **$111** | $29 + $495 = **$524** | $55 + $750 = **$805** | **$25** (+AI) | **$95** |
| **5 Agents** | $49 + $15 = **$64** | **$29** | $95 + $12 = **$107** | $495 + $12 = **$507** | $145 + $495 = **$640** | $275 + $750 = **$1,025** | **$125** | **$95** |
| **20 Agents** | $49 + $20 = **$69** | $99 (Agency) = **$99** | $380 + $20 = **$400** | $1,980 + $20 = **$2,000** | $580 + $495 = **$1,075** | $1,100 + $750 = **$1,850** | **$500** | **$95** (4 seats) / **$295** (Plus) |
| **50 Agents** | $49 + $25 = **$74** | $99 (Agency) = **$99** | $950 + $25 = **$975** | $4,950 + $25 = **$4,975** | $1,450 + $495 = **$1,945** | $2,750 + $750 = **$3,500** | **$1,250** | **$295+** (seat limits apply) |
| **100 Agents** | $49 + $40 = **$89** | Custom / Pro Self-Hosted | $1,900 + $40 = **$1,940** | $9,900 + $40 = **$9,940** | $2,900 + $495 = **$3,395** | $5,500 + $750 = **$6,250** | **$2,500** | Enterprise Custom |

### Key Commercial Insight
- At **20+ agents**, **PINCUP Pro Self-Hosted ($49/mo instance)** saves **$331–$1,931/mo** vs. Chatwoot Self-Hosted and **$1,000–$1,780/mo** vs. Intercom/Zendesk.
- At **50–100 agents**, PINCUP's instance model eliminates the exponential "seat tax" that drives teams to FreeScout/Zammad, while delivering modern AI verification, portability, and cohort analytics.

---

## 3. Contractual Commitments (Commercial Accountability)
1. **Monthly by default:** Self-serve cancel and downgrade from `PINCUP Control` with explicit effective dates.
2. **Versioned entitlements:** Every plan displays its exact feature contract in-app; existing customers retain grandfathered entitlements or receive 60-day advance notice for material changes.
3. **Hard spend caps:** Customers set a `aiMonthlySpendLimitCents` ceiling; PINCUP never generates surprise overage invoices.
