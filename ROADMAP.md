# PINCUP Implementation Roadmap (`ROADMAP.md`)

## Phase 0 — Repository Audit, License Review & Baseline (Completed)
- Audited `papercups-io/papercups` and `papercups-io/chat-widget` (MIT License).
- Documented security gaps (`ConversationChannel` auth, hardcoded compose secret, unprotected public endpoints, outdated CRA/AntD stack).
- Researched 8 competitors (Intercom, Crisp, Chatwoot, Tidio, tawk.to, Zendesk, Freshdesk, Help Scout) in `COMPETITORS.md`.
- Established monorepo structure (`apps/web`, `apps/widget`, `apps/help-center`, `backend`, `packages/*`, `infrastructure`, `tests`, `docs`).

## Phase 1 — Brand Identity, Core Backend & Modern Frontend Foundation (In Progress)
- Original PINCUP brand identity: 5 interactive SVG logo concepts, selected Ember (`#EF623E`) + Ink (`#212321`) + Paper (`#F8F6F0`) + Sage (`#A9C5A0`) warm editorial + obsidian dark mode design system (`DESIGN_SYSTEM.md`).
- Shared TypeScript contracts (`packages/types`), UI primitives (`packages/ui`), JS SDK (`packages/sdk`).
- Fastify + WebSocket + Prisma backend (`backend/`) with JWT auth, workspace isolation, rate limiting, and seeded demo data.
- Next.js 15 marketing site (`/apps/web`) with required pages, interactive live demo, and responsive dark/light dashboard shell.

## Phase 2 — Live Chat, Shared Inbox, Widget Studio & Onboarding
- Shadow DOM embeddable widget (`/apps/widget` → single `pincup.js` bundle `<30KB` gzipped) with launcher, welcome message, business hours, offline form, help search, lead capture, and installation verification.
- Real-time 3-pane Shared Inbox with human takeover (immediately pausing AI), internal notes, saved replies, tags, priority, assignment, typing indicators, and unread counts.
- Widget Studio with live preview, copyable `<script>` snippet, framework guides (HTML, React, Next.js, WordPress, Shopify), and install-check ping.

## Phase 3 — AI Agent, Answer Receipts & Knowledge Gaps
- Tenant-isolated RAG pipeline: SSRF-safe URL ingestion, text/FAQ/PDF parsing, chunking, retrieval, prompt-injection guards, grounded answer generation, and model adapter (OpenAI + deterministic local fallback + BYOK).
- **Answer Receipts:** Per-message audit record of sources, chunks, model, cost, and human corrections.
- **Knowledge Gaps:** Automatic clustering of unanswered questions + AI-drafted FAQ articles with human-approval publishing.

## Phase 4 — Revenue Inbox, Product Intelligence & Automation Engine
- **Revenue Inbox:** Voluntary lead capture, qualification rules, purchase-intent scoring, follow-up reminders, and CSV/JSON export.
- **Product Intelligence:** Feedback theme clustering (feature requests, bugs, pricing objections, doc gaps) backed by real conversation links.
- **Automation Engine:** Event-condition-action rules with execution history, idempotency, and retry policies.

## Phase 5 — Monetization, Billing & Server-Side Entitlements
- Plans: Free ($0), Starter ($9/mo), Growth ($29/mo), Agency ($79/mo).
- Server-side entitlement enforcement, usage meters (conversations, AI credits, websites, seats), checkout/upgrade/downgrade/cancel flows, and signed webhook verification.

## Phase 6 — Security, Performance, Documentation & Full E2E Verification
- Complete security hardening (SSRF, rate limits, RBAC, audit logs, export/delete).
- Automated lifecycle tests covering all 13 acceptance criteria.
- Complete all 13 required documentation files and Docker Compose deployment setup.
