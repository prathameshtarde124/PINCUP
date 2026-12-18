# PINCUP System Architecture (`ARCHITECTURE.md`)

> **Design Principle:** One coherent TypeScript **modular monolith** suitable for a solo founder — zero Kubernetes, zero Elasticsearch, zero premature microservices.

---

## 1. Monorepo Structure

- **`apps/web`** — Next.js 15 App Router marketing site (`/`, `/pricing`, `/migration`, `/roadmap`, `/brand`, `/docs`, `/demo`) + authenticated 9-tab founder workspace (`/dashboard`).
- **`apps/widget`** — Standalone Vite + Preact Shadow DOM embeddable widget (`dist/pincup.js`), isolated from host CSS, supporting live chat, help search, lead capture, and explicit customer resolution confirmation.
- **`backend`** — Fastify 5 + `@fastify/websocket` + Prisma 6 modular monolith:
  - `routes/auth.ts`, `routes/public.ts`, `routes/inbox.ts`, `routes/intelligence.ts`
  - `routes/verify.ts` (PINCUP Verify hash-chained resolution ledger)
  - `routes/move.ts` (PINCUP Move portability export & multi-platform migration)
  - `routes/control.ts` (PINCUP Control RBAC, encrypted BYOK, spend limits, audit logs, deletion)
  - `routes/feedback.ts` (PINCUP Feedback public accountability state machine)
  - `ai/rag.ts` (Provider-independent RAG + OpenAI-compatible BYOK + deterministic fallback)
  - `ws/hub.ts` (Tenant-isolated real-time WebSocket hub)
- **`packages/types`**, **`packages/sdk`**, **`packages/ui`** — Shared TypeScript contracts, browser SDK, and 10 vector brand concepts.

---

## 2. Database & Portability

- **Development / Zero-Config:** SQLite (`file:./dev.db`) via Prisma.
- **Production:** PostgreSQL 16 via Docker Compose (`infrastructure/docker-compose.yml`).
- **Core Tables:** `Workspace`, `User`, `Website`, `Visitor`, `WidgetConfig`, `Conversation`, `Message` (with `clientMessageId` idempotency), `AnswerReceipt`, `ResolutionEvent` (SHA-256 hash-chained), `KnowledgeSource`, `KnowledgeGap`, `Lead`, `ProductInsight`, `AutomationRule`, `FeedbackItem`, `AuditLog` (SHA-256 hash-chained).
