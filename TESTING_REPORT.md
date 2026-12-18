# PINCUP Testing & Verification Report (`TESTING_REPORT.md`)

> **Verification Standard:** All results below were directly observed after the final edits on `2026-12-18`.

---

## 1. Monorepo Build Verification (`pnpm build`)

| Package | Command | Result | Observed Output |
|---|---|---|---|
| `@pincup/types` | `tsc -p tsconfig.json` | **PASS** | Exit code 0 |
| `@pincup/sdk` | `tsc -p tsconfig.json` | **PASS** | Exit code 0 |
| `@pincup/widget` | `vite build` | **PASS** | `dist/pincup.js` `32.22 kB` (`11.90 kB` gzipped) |
| `@pincup/backend` | `tsc -p tsconfig.json` | **PASS** | Exit code 0 |
| `@pincup/web` | `next build` | **PASS** | Exit code 0; 21/21 static pages & routes compiled and typechecked |

---

## 2. Backend Automated Test Suite (`vitest run`)

Ran with SQLite (`DATABASE_URL="file:./dev.db"`):

- **Test Files:** `2 passed (2)`
- **Total Tests:** `10 passed (10)`

### 2.1 `backend/tests/lifecycle.test.ts` (6/6 Passed)
1. Registers founder, creates `community` workspace, seeds default knowledge, and verifies multi-tenant registration.
2. Enforces `community` plan 1-website limit (`402`) and branding lock (`showBranding: true`).
3. Visitor starts session, receives grounded AI reply + `AnswerReceipt`.
4. Unknown question flags `needsHuman` and creates `KnowledgeGap`; 1-click approve converts gap into indexed knowledge and resolves subsequent query.
5. Human takeover immediately sets `aiPaused: true` (no AI reply on follow-up) and enforces cross-tenant `404` isolation.
6. Blocks SSRF internal URLs (`http://127.0.0.1:4000/...` -> `400`), scores purchase-intent leads (`high`), runs product insights analysis, and upgrades plan (`growth` -> `professional` with `hasAutomations: true`).

### 2.2 `backend/tests/pincup-modules.test.ts` (4/4 Passed)
1. **PINCUP Verify:** AI reply records `unverified_ai_response` (never `customer_confirmed` on silence); duplicate `clientMessageId` retries are deduplicated; explicit visitor confirmation via `POST /api/v1/public/verify-confirm` records `customer_confirmed`; `GET /api/v1/verify/ledger` confirms hash-chain integrity (`integrity.valid === true`).
2. **PINCUP Control:** `PUT /api/v1/control/ai-settings` encrypts `byokOpenAiKey` at rest (`enc:v1:...` in SQLite, omitted from API responses); `aiMode: 'suggested'` creates internal draft notes instead of replying to visitors; `GET /api/v1/control/audit-logs` is accessible on `community`.
3. **PINCUP Move:** `GET /api/v1/move/export?format=csv` neutralizes CSV formula injection (`=cmd|...` -> `'=cmd|...`); `format=json` exports `pincup.portability.v1` with secrets redacted; `POST /api/v1/move/preview` & `POST /api/v1/move/import` restore into a fresh workspace and skip duplicates on re-import.
4. **PINCUP Insights & Feedback:** `GET /api/v1/insights/analytics` returns privacy-preserving `uniqueCustomers` count without PII; `PATCH /api/v1/feedback/:id` rejects `status: 'declined'` without an `explanation` (`400`) and succeeds with an explanation (`200`); `DELETE /api/v1/control/workspace` deletes workspace when `confirmSlug` matches.

---

## 3. Known Scope Limitations
- Live browser E2E against a running PostgreSQL 16 Docker container was not executed in this environment because Docker/PostgreSQL are not installed locally; all backend tests ran against SQLite via Fastify `app.inject()`.
- `@pincup/web` `pnpm test` script is a build/typecheck verification placeholder (`echo "Web build & typecheck verified"`).
