# PINCUP Customer Validation Plan (`VALIDATION_PLAN.md`)

> **Rule:** Do not contact customers or send outreach without explicit founder approval. Validate willingness to pay before building non-core enterprise modules.

---

## 1. Initial Target Segments (Prioritized)
1. **Self-hosting teams with 10–50 agents** hitting Chatwoot's $19–$99/agent/mo self-hosted paywall (`CW-001`, `CW-002`).
2. **Developer-focused SaaS & privacy-sensitive companies** needing EU/on-prem data residency, BYOK AI, and non-PII cohort analytics (`IC-002`).
3. **Small software teams & agencies** migrating off Help Scout, Intercom, Crisp, or Zendesk due to per-seat/per-resolution bills or contract lock-in (`ZD-001`, `HS-001`).

## 2. Validation Protocol (No-Fabrication Standard)
1. **Discovery Interviews (Target: 10–15 teams):**
   - Verify current monthly spend (seats + AI outcomes + add-ons).
   - Identify manual workarounds (e.g., exporting CSVs for unique user counts, custom scripts to export Crisp/Tidio chats).
   - Quantify migration switching cost.
2. **Pricing & Willingness-to-Pay Test:**
   - Present the $49/mo Self-Hosted Pro instance vs. $29/mo Managed Cloud vs. $99/mo Agency.
   - Measure conversion intent (explicit pre-order / paid pilot commitment).
3. **Authorized Paid Pilots (Target: 3–5 design partners):**
   - Run `PINCUP Move` preview & migration on real exported data.
   - Measure time-to-first-value (widget install + first verified resolution).
   - Track retention at Day 30 and Day 60, plus reasons any prospect rejects PINCUP.
