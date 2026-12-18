# PINCUP Product Requirements Document (`PINCUP_PRD.md`)

> **Category Positioning:** Customer-Owned Support Infrastructure  
> **Brand Promise:** *Your conversations. Your intelligence. Your control.*  
> **Architecture:** Single TypeScript Modular Monolith (Fastify + WebSocket + Prisma/SQLite+PostgreSQL + Next.js 15 + Shadow DOM Preact Widget)

---

## 1. Strategic Thesis & Traceability

Every core capability in PINCUP is traced directly to verified competitor structural weaknesses (`COMPETITOR_COMPLAINTS.csv`) and accepted opportunities (`OPPORTUNITY_SCORES.md` >= 75/100):

| PINCUP Module | Opportunity ID | Verified Market Pain | Core Requirement |
|---|---|---|---|
| **PINCUP Control** | OPP-01 (90) | `CW-001`, `CW-002`, `ZD-001`, `HS-001` | Instance-based self-hosted pricing ($0 Community / $49/mo Pro instance), transparent entitlements, self-serve cancel/downgrade, RBAC, audit logs, workspace deletion. |
| **PINCUP Verify** | OPP-02 (88) | `IC-001`, `FR-001`, `FB-001`, `GO-001` | Independent resolution-verification ledger. Separates `customer_confirmed`, `business_action_verified`, `human_confirmed`, `unverified_ai_response`, `customer_abandoned`, `escalated`, `reopened`, `unknown`. Silence NEVER counts as verified success. |
| **PINCUP Move** | OPP-03 (87) | `CR-002`, `TD-001`, `ZD-002`, `TW-002` | Open PINCUP Portability Format v1.0 (JSON/CSV/Markdown) export + restore, plus read-only preview & idempotent importers for Papercups, Chatwoot, Intercom, Crisp, Zendesk, Tidio. |
| **PINCUP Agent** | OPP-04 (83) | `IC-001`, `TD-002`, `PL-001`, `PY-001` | Provider-independent AI (OpenAI, OpenAI-compatible, BYOK, deterministic local fallback), `disabled`/`suggested`/`supervised`/`auto` modes, prompt-injection guards, hard monthly spend limits. |
| **PINCUP Insights** | OPP-05 (77) | `IC-002`, `TW-001`, `KM-001` | Privacy-preserving analytics without PII exports: unique customers, first-time vs repeat contacts, recurring demand themes, SLA response times, verified vs unverified resolution rates. |
| **PINCUP Knowledge** | OPP-06 (75) | `TD-001`, `CR-001` | Markdown/URL/FAQ/imported-conversation knowledge with SSRF-safe ingestion, versioning, freshness, gap clustering across all open gaps, and 1-click human-approved FAQ drafting. |
| **PINCUP Inbox** | Core | Papercups baseline + `CR-003` | Reliable real-time 3-pane inbox, idempotent message delivery (`clientMessageId`), collision/assignment, internal notes, human takeover pausing AI, and customer confirmation widget prompt. |
| **PINCUP Automate** | Core | `FS-001`, `FD-001` | Unified event-condition-action automation engine (`message.created`, `ai.uncertain`, `lead.intent_high`, `knowledge_gap.detected`) with execution logs & idempotency. |
| **PINCUP Feedback** | Core Trust | `CR-001` | Public roadmap, changelog, known-issues page, and request state tracking (`received` → `investigating` → `accepted` → `planned` → `in_development` → `released` / `declined` with explanation). |
| **PINCUP Connect** | Core | `KM-001` | Signed webhooks, REST API, JS SDK (`@pincup/sdk`), and embeddable Shadow DOM widget (`pincup.js`). |

---

## 2. Functional Requirements by Module

### 2.1 PINCUP Inbox & Reliability
- **Idempotent Message Lifecycle:** Visitor sends message with optional `clientMessageId` → backend persists atomically (deduplicating retries) → WebSocket broadcasts to workspace agents → agent responds → visitor receives response.
- **Human Takeover:** Any non-note agent reply immediately sets `aiPaused = true`, `needsHuman = false`, and records a `human_confirmed` or `escalated` transition in `PINCUP Verify`.
- **Presence & Collision:** Accurate `Visitor.isOnline` updated on WebSocket connect and cleared on disconnect.

### 2.2 PINCUP Verify (Evidence-Based Resolution Engine)
- **Strict Outcome Taxonomy:**
  - `customer_confirmed`: Visitor explicitly clicked "Yes, this solved it" or confirmed resolution.
  - `business_action_verified`: Verified business/API action completed.
  - `human_confirmed`: Human agent marked conversation resolved.
  - `unverified_ai_response`: AI replied, no confirmation yet. **Never counted as verified success.**
  - `customer_abandoned`: Visitor left without confirmation.
  - `escalated`: Handed off to human.
  - `reopened`: Previously resolved conversation reopened by visitor.
  - `unknown`: Insufficient signal.
- **Tamper-Evident Ledger:** Each `ResolutionEvent` stores `prevHash` and `entryHash = SHA256(prevHash + payload)`, creating an auditable chain per workspace.
- **Cost Separation:** AI model/token cost (`estimatedCostUsd`, `model`) is tracked separately from customer outcome success rates.

### 2.3 PINCUP Move (Portability & Migration)
- **Export:** Full workspace export in JSON (PINCUP Portability Format v1.0), CSV, and Markdown knowledge/transcript bundle. Redacts raw `byokOpenAiKey` and `passwordHash`.
- **Preview & Import:** `POST /api/v1/move/preview` performs a read-only dry run returning entity counts, field mappings, unsupported-field warnings, and duplicate counts. `POST /api/v1/move/import` executes idempotent import with reconciliation report.
- **Supported Sources:** `pincup` (full backup/restore), `papercups`, `chatwoot`, `intercom`, `crisp`, `zendesk`, `tidio`.

### 2.4 PINCUP Agent & Control
- **AI Modes:** `disabled`, `suggested` (drafts internal note for agent review, does not send to visitor), `supervised` (drafts + flags for approval), `auto` (replies when grounded confidence >= threshold).
- **BYOK & Custom Endpoints:** Encrypted at rest (`AES-256-GCM`); masked in all API responses (`sk-...xxxx`). Supports custom OpenAI-compatible base URLs (e.g., Ollama, vLLM, OpenRouter, Together) and hard `aiMonthlySpendLimitCents`.
- **Server-Side Entitlements:** Strictly enforce `maxWebsites`, `maxMonthlyConversations`, `maxSeats`, `canRemoveBranding`, `hasAutomations`, `hasKnowledgeGaps`, `hasRevenueInbox`, `hasProductIntelligence`.
- **Security Controls:** Strict `CORS_ORIGINS` allowlist, WebSocket visitor-ownership verification, signed Stripe/billing webhook verification (`t=...,v1=...` + `timingSafeEqual`), CSV formula-injection escaping, DNS-rebinding-hardened SSRF guard, RBAC (`owner`, `admin`, `agent`), and full workspace deletion (`DELETE /api/v1/control/workspace`).

### 2.5 PINCUP Insights (Privacy-Preserving Analytics)
- Computes aggregate metrics directly from the database without exporting raw PII:
  - Unique visitors contacting support (`distinct visitorId`).
  - First-time contacts vs. repeat visitors (`conversations > 1`).
  - Verified resolution rate (`customer_confirmed + business_action_verified + human_confirmed`) vs. unverified AI response rate vs. reopened/escalated/abandoned rates.
  - Ticket-level SLA metrics (First Response Time avg/p95, Resolution Time avg) from timestamped events.
  - Demand theme clusters (`feature_request`, `bug`, `pricing_objection`, `documentation_gap`).

### 2.6 PINCUP Feedback (Accountability)
- Publicly accessible workspace/product roadmap and changelog with explicit states (`received`, `investigating`, `accepted`, `planned`, `in_development`, `released`, `declined`, `duplicate`, `insufficient_information`) and required `explanation` when declining.

---

## 3. Non-Negotiable Acceptance Criteria

1. Zero cross-tenant data leakage across REST and WebSocket endpoints.
2. Customer silence never increments verified resolution metrics.
3. Full export → fresh workspace restore preserves conversations, messages, knowledge, receipts, and leads without exposing secrets.
4. `pnpm build` and `pnpm test` pass end-to-end with real database and app assertions.
