# PINCUP Product Roadmap (`PRODUCT_ROADMAP.md`)

> Aligned with Part H of the PINCUP Master Execution Directive and `OPPORTUNITY_SCORES.md`.

## Phase 1: Research, Postmortem & Repository Audit (Completed)
- Investigated Papercups history (`PAPERCUPS_POSTMORTEM.md`).
- Verified all Part A complaints and expanded Part B research to 29+ competitors (`COMPETITOR_RESEARCH.md`, `COMPETITOR_COMPLAINTS.csv`, `COMPETITOR_MATRIX.md`).
- Applied 12-question Structural Weakness Test (`STRUCTURAL_WEAKNESSES.md`) and 100-point scoring (`OPPORTUNITY_SCORES.md`, `REJECTED_OPPORTUNITIES.md`).
- Audited existing codebase (`AUDIT.md`), identifying security gaps and missing modules.

## Phase 2: Brand Identity, Security Hardening & Core Inbox Reliability (Current Execution)
- Expand logo system to 10 distinct vector concepts with interactive previews (`/brand`, `BRAND_GUIDELINES.md`, `DESIGN_SYSTEM.md`).
- Fix all security gaps: CORS allowlist, WebSocket visitor ownership check, encrypted BYOK storage, Stripe HMAC verification, CSV formula escaping, entitlement enforcement.
- Fix Inbox & Widget bugs: WS reconnect loop, `Visitor.isOnline` disconnect cleanup, session-resume Answer Receipt hydration, idempotent `clientMessageId`, `widgetConfig.aiEnabled` enforcement.

## Phase 3: Structural Differentiators (Current Execution)
- **PINCUP Verify:** Hash-chained `ResolutionEvent` ledger, 8-state outcome taxonomy, customer confirmation in Widget, separated AI cost accounting.
- **PINCUP Move:** Open Portability Format v1.0 (JSON/CSV/Markdown export + restore) and read-only preview + importers for Papercups, Chatwoot, Intercom, Crisp, Zendesk, Tidio.
- **PINCUP Control:** Instance-based pricing tiers (`community`, `professional`, `managed`, `agency`, `enterprise`), BYOK + custom OpenAI-compatible endpoint + spend limits, `suggested`/`supervised` AI modes, RBAC, audit log viewer, workspace deletion.
- **PINCUP Insights:** Privacy-preserving cohort & SLA analytics without PII exports.
- **PINCUP Feedback:** Public roadmap, changelog, known-issues, and request state machine.

## Phase 4: Commercialization, Documentation & Validation
- Publish public marketing pages (`/pricing`, `/migration`, `/self-hosting`, `/security`, `/roadmap`, `/changelog`, `/docs`).
- Complete all 21 mandatory documents and `TESTING_REPORT.md`.
- Execute `VALIDATION_PLAN.md` (founder-approved customer interviews & paid pilots).

## Phase 5: Ecosystem Expansion (Post-Revenue)
- Community extension hooks (`PINCUP Connect`).
- Additional migration connectors based on paying customer demand.
- Scale managed infrastructure only when paid ARR justifies it.
