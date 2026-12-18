# Rejected Opportunities (`REJECTED_OPPORTUNITIES.md`)

> Per Section 15 of the PINCUP Master Execution Directive, any opportunity scoring **below 75/100** or failing the solo-founder sustainability / structural conflict test is explicitly rejected from the core roadmap.

---

## 1. OPP-08: Native Voice / Telephony & Call-Center IVR (Score: 53/100 — REJECTED)
- **Why rejected:** Low solo-founder feasibility (4/15) due to telecom carrier compliance (STIR/SHAKEN, A2P, E911), PSTN latency debugging, and high support burden. Furthermore, competitors (Zendesk, LiveAgent, Aircall) already solve this without structural commercial conflict (5/20).
- **Decision:** Do not build native telephony. Support webhook/API integration in `PINCUP Connect` if customers bring their own voice provider.

## 2. OPP-09: Day-1 Native Meta / WhatsApp / Instagram Omnichannel Suite (Score: 54/100 — REJECTED)
- **Why rejected:** Chatwoot already excels at Meta/WhatsApp omnichannel (zero structural conflict: 4/20), and Meta Business API approval/webhook maintenance consumes disproportionate solo-founder bandwidth (6/15).
- **Decision:** Defer to Phase 5 community/extension connectors via `PINCUP Connect`. Focus Day-1 on Web Chat Widget, REST/Webhook API, and Email/Slack bridges.

## 3. OPP-10: Full Marketing CRM & Outbound Drip Campaigns (Score: 46/100 — REJECTED)
- **Why rejected:** Competes directly with HubSpot/Customerly/Crisp in a crowded, low-differentiation market (6/20 conflict, 4/10 defensibility) and bloats the modular monolith.
- **Decision:** Keep PINCUP focused on **support infrastructure + voluntary Revenue Inbox lead capture**, not outbound marketing automation.

## 4. OPP-07: Standalone Feedback Portal as Primary Commercial Wedge (Score: 66/100 — REJECTED as Wedge)
- **Why rejected as primary wedge:** Featurebase, Canny, and Plain already serve feedback portals well (10/20 conflict). Customers rarely switch their entire support desk solely for a public roadmap.
- **Decision:** Implement `PINCUP Feedback` as a **lightweight built-in accountability module** (public roadmap, changelog, known issues, request states) rather than competing as a standalone Canny clone.
