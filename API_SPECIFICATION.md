# PINCUP REST & WebSocket API Specification (`API_SPECIFICATION.md`)

> Base URL: `/api/v1` (REST) and `/ws` (WebSocket)

---

## 1. Authentication & Workspace (`auth.ts`)
- `POST /api/v1/auth/register` — Registers owner + creates workspace (`community` plan), default `WidgetConfig`, and starter `KnowledgeSource`. Returns `{ token, user, workspace }` (BYOK redacted).
- `POST /api/v1/auth/login` — Authenticates agent/owner and returns 7-day JWT.
- `GET /api/v1/auth/me` — Returns current authenticated user and sanitized workspace.

## 2. Public Widget API (`public.ts`)
- `GET /api/v1/public/widget-config/:workspaceId` — Public widget configuration (server enforces `showBranding: true` if `!entitlements.canRemoveBranding`).
- `POST /api/v1/public/widget-ping` — Installation verification ping.
- `GET /api/v1/public/help-search/:workspaceId?q=...` — Searches approved `KnowledgeSource`s.
- `POST /api/v1/public/sessions` — Creates/resumes `Visitor` + active `Conversation` with hydrated `answerReceipt.sources`, issues 30-day `visitorToken`.
- `POST /api/v1/public/messages` — Requires `visitorToken`. Supports `clientMessageId` for retry deduplication. Runs `PINCUP Agent` RAG if enabled and within spend/credit limits; records `unverified_ai_response` or `escalated` or `reopened` in `PINCUP Verify`.
- `POST /api/v1/public/leads` — Voluntary lead capture with intent scoring; validates `workspaceId` and `conversationId`.
- `POST /api/v1/public/verify-confirm` — Requires `visitorToken`. Records explicit `customer_confirmed` (`outcome: 'solved'`) or `escalated` (`outcome: 'not_solved'`) in `PINCUP Verify`.
- `GET /api/v1/public/feedback/:workspaceId` — Public roadmap/changelog items.

## 3. Shared Inbox (`inbox.ts`)
- `GET /api/v1/conversations` — Tenant-scoped list with search/status filter.
- `GET /api/v1/conversations/:id` — Full thread with messages and hydrated Answer Receipts.
- `PATCH /api/v1/conversations/:id` — Updates status, priority, tags, assignment; setting `status: 'resolved'` records `human_confirmed` in `PINCUP Verify`.
- `POST /api/v1/conversations/:id/messages` — Agent reply (`isInternalNote: false` immediately sets `aiPaused: true`, `needsHuman: false`, and sets `firstResponseAt`).
- `GET /api/v1/visitors`, `GET/POST /api/v1/websites`, `GET/PUT /api/v1/widget-config`.

## 4. PINCUP Verify (`verify.ts`)
- `GET /api/v1/verify/ledger` — Returns hash-chained `ResolutionEvent`s, outcome breakdown, and cryptographic `integrity: { valid, checkedCount, brokenAtId? }`.
- `POST /api/v1/verify/conversations/:id/confirm` — Agent classifies outcome (`human_confirmed`, `business_action_verified`, `escalated`, `reopened`, `customer_abandoned`, `unknown`).

## 5. PINCUP Move (`move.ts`)
- `GET /api/v1/move/export?format=json|csv|markdown` — Full workspace export (`pincup.portability.v1` JSON, formula-safe CSV, or Markdown) available on **every plan**.
- `POST /api/v1/move/preview` — Read-only dry-run migration preview (`pincup`, `papercups`, `chatwoot`, `intercom`, `crisp`, `zendesk`, `tidio`).
- `POST /api/v1/move/import` — Idempotent transaction import (`owner`/`admin` only) with duplicate skipping and verification counts.

## 6. PINCUP Control (`control.ts`)
- `GET /api/v1/control/entitlements` — Current plan contract, usage meters, and `PLAN_CATALOG`.
- `PUT /api/v1/control/ai-settings` — Configures `aiMode` (`disabled | suggested | auto | supervised`), encrypted `byokOpenAiKey`, custom `aiBaseUrl`, `aiModel`, and `aiMonthlySpendLimitCents`.
- `GET /api/v1/control/audit-logs` — Hash-chained security audit logs (available on every plan).
- `GET/POST/DELETE /api/v1/control/members` — RBAC team management (`maxSeats` enforced).
- `DELETE /api/v1/control/workspace` — Owner-only workspace deletion requiring `{ confirmSlug }`.

## 7. PINCUP Knowledge, Insights, Automate, Feedback & Billing (`intelligence.ts`, `feedback.ts`)
- `GET/POST/DELETE /api/v1/knowledge`, `POST /api/v1/knowledge/ingest-url` (SSRF-protected).
- `GET /api/v1/answer-receipts`, `POST /api/v1/answer-receipts/:id/correct`.
- `GET /api/v1/knowledge-gaps`, `POST /api/v1/knowledge-gaps/:id/approve`.
- `GET /api/v1/insights`, `POST /api/v1/insights/analyze`, `GET /api/v1/insights/analytics` (privacy-preserving cohort & SLA metrics).
- `GET/POST /api/v1/automations`, `GET/POST/PATCH /api/v1/feedback`, `GET /api/v1/billing`, `POST /api/v1/billing/change-plan`, `POST /api/v1/billing/webhook`.

## 8. WebSocket (`/ws`)
- Query params: `token` (JWT), `role` (`agent` | `visitor`), `conversationId` (verified against `Visitor.id` + `Workspace.id` for visitors).
- Events: `connected`, `message:created`, `conversation:updated`, `lead:created`.
