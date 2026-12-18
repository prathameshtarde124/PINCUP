# Repository Audit & Baseline Assessment (`AUDIT.md`)

## 1. Scope of Audit
Audited upstream repositories:
- `https://github.com/papercups-io/papercups` (`master`, MIT License, Copyright (c) 2020 Papercups)
- `https://github.com/papercups-io/chat-widget` (`master`, MIT License, Copyright (c) 2020 Papercups)

## 2. Baseline Environment & Execution Check
- **Local runtime check:** Node.js `v20.19.6`, npm `11.18.0`, pnpm `10.27.0`, Git `2.52.0`.
- **Missing local runtimes:** Elixir (`mix`), Erlang (`erl`), PostgreSQL (`psql`), and Docker are not installed on the host or WSL2 Ubuntu instance.
- **Architectural consequence:** While Papercups' Elixir/Phoenix backend (`lib/chat_api`, `lib/chat_api_web`, 92 Ecto migrations) is well-structured, it cannot be compiled or executed locally without Elixir + PostgreSQL. Therefore, PINCUP preserves the Papercups domain model and API/channel semantics while implementing a runnable, TypeScript-native **Fastify + WebSocket + Prisma** backend (`backend/`) with SQLite for zero-config local dev/testing and PostgreSQL for production Docker Compose deployments.

## 3. Upstream Architecture Findings

### 3.1 Reusable Domain Concepts
- **Data Model (`lib/chat_api/`):** `Account` (workspace), `User` (agent), `Customer` (visitor), `Conversation` (`open` / `closed`, `priority`, `source`, `metadata`), `Message` (`body`, `seen_at`, `private` internal notes, `customer_id` / `user_id`), `WidgetSetting` (`title`, `subtitle`, `color`, `greeting`, `is_branding_hidden`, `require_email_upfront`, `away_message`).
- **Real-time Channels (`lib/chat_api_web/channels/`):**
  - `ConversationChannel` (`conversation:<id>`): bi-directional `"shout"`, `"messages:seen"`, and `Presence` tracking.
  - `NotificationChannel` (`notification:<account_id>`): workspace-wide agent notifications, `"read"` receipts, and customer online presence.

### 3.2 Deprecated Dependencies
- **`assets/package.json`:** React `16.13.1`, `react-scripts` `3.4.1`, `antd` `4.3.5`, `theme-ui` `0.3.1`, `typescript` `~3.9.7`, `superagent` `5.3.1`, `sanitize-html` `2.4.0`.
- **`assets/public/widget.js`:** ~385 KB prebuilt React 16 bundle without Shadow DOM CSS isolation.
- **`chat-widget/package.json`:** `microbundle-crl` `0.13.10`, `react-scripts` `3.4.1`, `theme-ui` `0.3.1`, `typescript` `3.7.5`, `@papercups-io/browser` `0.0.4-beta.0`.

### 3.3 Security Vulnerabilities & Gaps Identified
1. **Unauthenticated Channel Authorization (`lib/chat_api_web/channels/conversation_channel.ex`):**
   - `authorized?(_payload, conversation_id)` only checks if a conversation record exists for `conversation_id` without verifying customer session ownership or workspace membership. Any client guessing or enumerating a UUID could join a conversation.
   - **PINCUP Fix:** Signed visitor session tokens (`visitor_token`) and JWT workspace member auth enforced on both REST and WebSocket handshakes.
2. **Hardcoded Secret in `docker-compose.yml`:**
   - Upstream `docker-compose.yml` contains a static `SECRET_KEY_BASE` literal.
   - **PINCUP Fix:** Strict env-var configuration with fail-fast startup validation in production and `.env.example` placeholders only.
3. **Unprotected Public Creation Endpoints (`lib/chat_api_web/router.ex`):**
   - Upstream notes `# TODO: figure out a way to secure these methods so they aren't abused` above public `POST /api/accounts`, `POST /api/conversations`, `POST /api/customers`.
   - **PINCUP Fix:** Per-IP and per-workspace rate limiting, origin validation against configured website domains, strict Zod input schemas, and authenticated workspace/account creation.
4. **No SSRF Protection for URL Ingestion (New AI Surface):**
   - **PINCUP Fix:** URL fetcher blocks private/loopback/link-local IPv4/IPv6 ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, `::1`, `fc00::/7`), enforces HTTP/HTTPS only, caps response size, and validates redirects.
5. **No Server-Side Plan Entitlements:**
   - **PINCUP Fix:** All plan limits (websites, monthly conversations, branding removal, AI credits, Answer Receipts, Knowledge Gaps, Revenue Inbox, Product Intelligence, Automations) are enforced server-side in `backend/`.

## 4. Modernization Decision Summary
- **Strip completely:** Legacy CRA + Ant Design + `theme-ui` frontend (`/assets`) and `microbundle-crl` widget.
- **Build fresh:** Next.js 15 App Router (`/apps/web`), standalone Shadow DOM Vite+React widget (`/apps/widget`, `<30KB` gzipped target), shared `/packages/*`, and Fastify + `ws` + Prisma `/backend`.
