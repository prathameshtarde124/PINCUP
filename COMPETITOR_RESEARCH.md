# Expanded Competitor Research (`COMPETITOR_RESEARCH.md`)

> **Scope:** Verification of all Part A complaints (CW-001 through FR-001) and expansion across 29+ established and emerging customer support platforms (Part B), with special depth on **FreeScout**, **Zammad**, and **workspace-priced** competitors.

---

## 1. Part A Verification Summary

| ID | Competitor | Verification Result | Nuance / Caveat |
|---|---|---|---|
| **CW-001** | Chatwoot | **Verified — Explicitly Rejected Request** | Issue `chatwoot/chatwoot#12726` (opened Oct 24, 2025) was declined by maintainer `sojan-official` on Nov 15, 2025 and closed as not planned / locked because flat-fee self-hosted pricing conflicts with Chatwoot's cloud offering. |
| **CW-002** | Chatwoot | **Verified — Commercial Restriction** | `chatwoot.com/pricing/self-hosted-plans` gates Roles & Permissions, Custom Branding, Agent Capacity, and Captain AI to **$19/agent/mo** (Premium), and Audit Logs, SLA Policies, and SSO/SAML to **$99/agent/mo** (Enterprise). |
| **IC-001** | Intercom | **Verified — Commercial Restriction** | Intercom Article `8205718` confirms Fin AI ($0.99/chat outcome, $1.99/voice) bills for both **Confirmed Resolutions** and **Assumed Resolutions** (customer exits without asking for a human after Fin's answer). Escalations and inactivity loops are excluded. |
| **IC-002** | Intercom | **Verified — Confirmed Persistent Limitation** | Intercom Community Topic `6667` confirms no native report exists for unique customers contacting support; customers must export PII-heavy CSVs (2-year cap) or use the REST API. |
| **CR-001** | Crisp | **Verified (Single Account Allegation)** | G2 reviews include a 6-year user reporting scattered plugin settings and weak search/editing alongside praise for UI and AI pricing. Also corroborated by G2 reports of inability to merge duplicate threads. |
| **CR-002** | Crisp | **Verified — Confirmed Persistent Limitation** | Official docs (`help.crisp.chat`) confirm native CSV contact export (up to 500k contacts), while full chat transcript bulk export requires REST API scripting. |
| **TD-001** | Tidio | **Verified — Confirmed Persistent Limitation** | `help.tidio.com/articles/chat-transcripts/` documents individual transcript downloads rather than native UI bulk Q&A export. |
| **TD-002** | Tidio | **Verified (Mixed)** | Multiple 2025–2026 Shopify/Trustpilot reviews report compounding costs from Lyro AI conversation caps and annual tier restructuring; Tidio offered legacy grandfathering ahead of late-2026 updates. |
| **TW-001** | tawk.to | **Verified — Confirmed Persistent Limitation** | `community.tawk.to/t/workaround-for-sla/14282` confirms ticket-level SLA resolution reporting is unavailable. |
| **TW-002** | tawk.to | **Resolved (via API, Lacks No-Code UX)** | Manual UI exports are capped in small batches (50 messages), while bulk export is available via JSON ZIP/REST API (`help.tawk.to/article/exporting-messages`). |
| **ZD-001** | Zendesk | **Verified — Commercial Restriction** | Zendesk Customer Agreement prohibits mid-term downgrades/seat reductions and enforces 30-day advance written notice before renewal; higher tiers lack self-serve cancellation. |
| **ZD-002** | Zendesk | **Verified — Commercial Restriction** | Help Center (`4408886165402`) confirms graphical export tools are unavailable on Team plans, require support activation, exclude AI agent tickets, and truncate comments >1MB. |
| **HS-001** | Help Scout | **Resolved Historical Complaint** | Help Scout's shift to contact-based pricing caused Reddit backlash and migrations to FreeScout; Help Scout subsequently restored per-user plans (`Standard $25`, `Plus $45`) alongside legacy contact docs. |
| **GO-001** | Gorgias | **Verified (Single Account + Structural Pattern)** | Hybrid ticket-tier + AI resolution pricing ($1.00+/AI resolution) creates surprise overages; unblocked spam/voicemail can inflate ticket counts. |
| **FR-001** | Front | **Verified — Commercial Restriction** | Front's outcome-based automation pricing distinguishes human handoff vs. autonomous resolution based on teammate follow-up windows. |

---

## 2. Deep-Dive on Self-Hosted & Workspace-Priced Competitors (Why They Matter Most)

Because PINCUP targets **customer-owned support infrastructure**, our sharpest competition is NOT just Intercom/Zendesk — it is **FreeScout**, **Zammad**, **Chatwoot**, and **Crisp**:

### 2.1 FreeScout (PHP / Laravel, AGPL-3.0)
- **Strengths:** Ultra-lightweight (runs on cheap shared hosting/VPS), zero per-agent fees, Help Scout-like clean email inbox, strong Reddit word-of-mouth among anti-seat-tax teams.
- **Weaknesses:** Core is barebones; essential modern features (tags, saved replies, workflows, custom fields, knowledge base, API, mobile push) are sold as separate paid lifetime modules ($2–$24 each). No modern Shadow DOM live-chat + AI RAG + Evidence Ledger + Migration Studio out of the box; requires manual PHP/cron ops; AGPL-3.0 license deters some commercial modifiers.

### 2.2 Zammad (Ruby on Rails + PostgreSQL + Elasticsearch, AGPL-3.0)
- **Strengths:** **100% free self-hosted Community Edition with zero feature gating** (includes Audit Logs, RBAC, SAML/OpenID SSO, SLAs). Strong IT/helpdesk ticketing.
- **Weaknesses:** Heavy infrastructure footprint (**6 GB+ RAM minimum**, mandatory Elasticsearch + Rails + Postgres), brittle upgrades for non-DevOps teams, traditional IT ticketing UX rather than modern AI-verified SaaS support + embeddable widget + product intelligence.

### 2.3 Crisp (Flat Workspace Pricing)
- **Strengths:** Clean UI, flat per-workspace pricing (Free / Mini $45 / Essentials $95 / Plus $295), included Hugo AI credit buckets.
- **Weaknesses:** Closed-source SaaS only (no self-hosting), no native bulk transcript export in UI, no thread merging, no evidence-based AI verification ledger, scattered plugin settings.

### 2.4 Emerging B2B & AI-Native Competitors (2024–2026)
- **Plain (`plain.com`):** Modern developer/B2B support, Slack/Linear-native. *Weakness:* Effort-based Sidekick AI credits are hard to forecast; workflows/SLAs gated to $299/mo Horizon tier; closed SaaS.
- **Featurebase (`featurebase.app`):** Combines feedback, changelog, KB, and support. *Weakness:* Fibi AI billed at $0.49/resolution; routing and branding removal gated to higher tiers; closed SaaS.
- **Pylon (`usepylon.com`):** B2B Slack/Teams/Ticket support. *Weakness:* $89–$139/seat + AI credit bundles + expensive SSO/Account Intelligence add-ons; closed SaaS.
- **Missive (`missiveapp.com`):** Collaborative shared inbox ($24–$36/user/mo) with **BYOK AI** (Claude/GPT/Gemini). *Weakness:* Per-seat pricing, closed SaaS, no self-hosting, no evidence ledger or migration studio.
- **Other Researched Platforms (Part B Coverage):**
  - **Freshdesk / Zoho Desk / HubSpot Service Hub:** Strong CRM/enterprise suites; suffer from steep tier cliffs, per-agent gating, Freddy AI session fees, or clunky UI (Zoho).
  - **LiveChat / Userlike / Dixa / Kustomer / Re:amaze:** Per-agent or tiered conversation caps; Drift acquired/sunset by Salesloft/Clari causing forced migrations.
  - **Hiver / Trengo / HelpCrunch / Customerly / Kommunicate / LiveAgent / JivoChat / Enchant:** Seat blocks (Hiver), conversation-window overages (Trengo), gated integrations (Kommunicate $200+/mo), or lack of self-hosting & AI accountability.

---

## 3. Strategic Takeaway

No existing competitor combines all five of PINCUP's core pillars in a **lightweight, single-container/monolith TypeScript stack**:
1. **Self-hosted instance-based pricing** ($49/mo flat per instance, $0 Community) + Managed Cloud ($29/mo+).
2. **Evidence-based AI Resolution Ledger (PINCUP Verify)** where customer silence NEVER bills or counts as verified success.
3. **Zero-lock-in Open Portability & Migration Studio (PINCUP Move)** with read-only preview and restore verification.
4. **BYOK / Provider-Independent AI (PINCUP Agent)** with hard spend caps and human-in-the-loop modes.
5. **Privacy-Preserving Customer Cohort Analytics (PINCUP Insights)** without exporting PII.
