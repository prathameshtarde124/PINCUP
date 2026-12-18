# PINCUP Security Architecture (`SECURITY.md`)

> **Commitment:** Essential security (RBAC, audit logs, authorized data export/delete) is included on **every tier**. PINCUP does not advertise compliance certifications it has not obtained.

---

## 1. Implemented Security Controls

1. **Strict Multi-Tenant Isolation:**
   - Every authenticated query is scoped by `workspaceId` extracted from the verified agent JWT (`requireAgentAuth`).
   - WebSocket visitor connections verify `Conversation.visitorId === claims.visitorId` and `Conversation.workspaceId === claims.workspaceId` before subscribing to `conversationId`.
2. **Encryption & Secret Redaction:**
   - `Workspace.byokOpenAiKey` is encrypted at rest using **AES-256-GCM** (`backend/src/lib/crypto.ts`) and stripped from all API responses and `PINCUP Move` exports via `sanitizeWorkspace`.
   - Passwords hashed with `bcryptjs`; agent/visitor sessions use signed JWTs.
3. **CORS & Rate Limiting:**
   - `@fastify/cors` enforces `CORS_ORIGINS` allowlist in production.
   - `@fastify/rate-limit` caps requests at 180 req/min per IP.
4. **SSRF Protection (`backend/src/lib/ssrf.ts`):**
   - URL ingestion blocks `localhost`, `.local`, `.internal`, and private/loopback/link-local IPv4/IPv6 ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, `::1`, `fc00::/7`), disables automatic redirects, and caps body size at 512 KB.
5. **Webhook & Export Safety:**
   - Stripe/billing webhooks validate `t=...,v1=...` HMAC-SHA256 signatures using `crypto.timingSafeEqual`.
   - CSV exports (`leads/export` and `move/export?format=csv`) neutralize formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
6. **Tamper-Evident Ledgers:**
   - Both `ResolutionEvent` (`PINCUP Verify`) and `AuditLog` (`PINCUP Control`) compute `entryHash = SHA256(prevHash | payload)` chained from `GENESIS`.
7. **Prompt-Injection & Spend Safeguards:**
   - User queries are sanitized before RAG synthesis; `aiMonthlySpendLimitCents` enforces a hard ceiling on AI spend.
