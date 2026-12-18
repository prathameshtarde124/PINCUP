# PINCUP Migration Guide (`MIGRATION.md`)

> **PINCUP Move** treats migration as a first-class, low-risk workflow: **Read-Only Preview → Field Mapping & Warnings → Idempotent Import → Verification Report → Controlled Cutover**.

---

## 1. Supported Source Platforms (Prioritized)

| Priority | Source Platform | Supported Entities | Known Source Limitations |
|---:|---|---|---|
| 1 | **PINCUP (`pincup.portability.v1`)** | Full workspace restore (visitors, conversations, messages, knowledge, receipts, leads, automations, feedback) | Secrets (`byokOpenAiKey`, passwords) must be re-entered after restore |
| 2 | **Papercups** | Customers → Visitors, Conversations, Messages, Internal Notes | Upstream attachments require accessible URLs |
| 3 | **Chatwoot** | Contacts → Visitors, Conversations, Messages, Labels → Tags | Enterprise-only audit logs not present in Community exports |
| 4 | **Intercom** | Users/Contacts → Visitors, Conversations, Conversation Parts → Messages, Help Articles → Knowledge | Intercom CSV exports cap at 2 years unless API JSON is used |
| 5 | **Crisp** | Contact Profiles (CSV/JSON) + REST API Session Transcripts | Crisp UI lacks bulk transcript export (`CR-002`) |
| 6 | **Zendesk** | Users, Tickets → Conversations, Comments → Messages, Help Center → Knowledge | Zendesk truncates >1MB comments and excludes AI tickets in standard UI export (`ZD-002`) |
| 7 | **Tidio** | Contacts, Transcripts, Q&A → Knowledge | Tidio UI exports transcripts individually (`TD-001`) |

---

## 2. Safe Migration Workflow

1. **Read-Only Preview (`POST /api/v1/move/preview`):**
   - Upload exported JSON/CSV payload and select `sourcePlatform`.
   - Returns: `detectedCounts` (visitors, conversations, messages, knowledge), `fieldMappings`, `unsupportedFieldWarnings`, and `duplicateCount` against existing workspace records.
   - **Zero database mutations** occur during preview.
2. **Execute Import (`POST /api/v1/move/import`):**
   - Runs inside a database transaction with duplicate detection (`externalId` + `sourcePlatform`).
   - Records an `AuditLog` entry and returns a `verificationReport`.
3. **Controlled Cutover:**
   - Install PINCUP widget (`pincup.js`) on staging/production, verify ping in `Widget Studio`, and keep old widget disabled only after verifying live message delivery.
