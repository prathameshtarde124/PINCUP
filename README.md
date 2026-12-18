# PINCUP — Customer Communication & Intelligence Platform

PINCUP is an independent, commercially viable customer communication platform combining real-time live chat, a shared team inbox, grounded AI support with **Answer Receipts**, automated **Knowledge Gaps**, **Revenue Inbox**, and **Product Intelligence**.

## Monorepo Structure

```text
pincup/
├── apps/
│   ├── web/              # Next.js 15 App Router (Marketing Site, Brand Studio & Founder Dashboard)
│   └── widget/           # Vite + Preact Shadow DOM embeddable chat widget (<30KB gzipped pincup.js)
├── backend/              # Fastify + WebSocket + Prisma REST/WS API & AI RAG Engine
├── packages/
│   ├── types/            # Shared strict TypeScript domain contracts
│   ├── ui/               # Pincup brand marks (5 concepts + selected Pinned Cup)
│   ├── sdk/              # Pincup JS/TS client SDK
│   └── config/           # Shared TypeScript base config
├── infrastructure/       # Docker Compose for PostgreSQL
└── *.md                  # Full product, architecture, security, audit, and unit economics docs
```

## Quick Local Setup

```bash
pnpm install
copy .env.example backend\.env
pnpm --filter "@pincup/types" build
pnpm --filter "@pincup/sdk" build
pnpm --filter "@pincup/widget" build
pnpm --filter "@pincup/backend" prisma:generate
pnpm --filter "@pincup/backend" prisma:push
pnpm --filter "@pincup/backend" seed
pnpm dev
```

- **Web App:** http://localhost:3000 (Demo founder login: `founder@pincup.app` / `demo12345`)
- **Backend API & Widget:** http://localhost:4000 (`GET /pincup.js`)

## Verification

```bash
pnpm test
pnpm build
```
