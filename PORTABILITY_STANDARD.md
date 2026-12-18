# Open PINCUP Portability Standard v1.0 (`PORTABILITY_STANDARD.md`)

> **Guarantee:** Authorized workspace owners/admins can export and restore their complete support history, knowledge, and configuration in documented, human-readable formats on **every tier (including Community Free)**.

---

## 1. JSON Bundle Format (`pincup.portability.v1`)

```json
{
  "format": "pincup.portability.v1",
  "exportedAt": "2026-12-18T00:00:00.000Z",
  "workspace": {
    "id": "...",
    "name": "...",
    "slug": "...",
    "plan": "community",
    "aiMode": "auto",
    "aiModel": "gpt-4o-mini"
  },
  "websites": [],
  "widgetConfig": {},
  "users": [{ "id": "...", "name": "...", "email": "...", "role": "owner" }],
  "visitors": [],
  "conversations": [
    {
      "id": "...",
      "externalId": "...",
      "sourcePlatform": "pincup",
      "resolutionCategory": "customer_confirmed",
      "messages": []
    }
  ],
  "answerReceipts": [],
  "resolutionEvents": [],
  "knowledgeSources": [],
  "knowledgeGaps": [],
  "leads": [],
  "productInsights": [],
  "automations": [],
  "feedbackItems": [],
  "auditLogs": []
}
```

### Security & Redaction Rules
- **Never exported:** `passwordHash`, `byokOpenAiKey`, `stripeCustomerId`, `jwtSecret`.
- **CSV Export:** All string cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` are neutralized with a leading `'` to prevent spreadsheet formula injection.
- **Markdown Export:** Conversations and Knowledge Sources can be exported as clean Markdown documents for direct reuse in static docs or LLM context.

---

## 2. Restore Verification
- Importing a `pincup.portability.v1` JSON bundle into a fresh PINCUP deployment (`POST /api/v1/move/import`) is **idempotent** via `externalId` / `id` matching, preserves timestamps and `ResolutionEvent` evidence chains, and outputs a machine-readable verification report (`created`, `skippedDuplicates`, `warnings`).
