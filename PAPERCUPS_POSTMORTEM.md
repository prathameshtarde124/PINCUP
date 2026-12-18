# Papercups Postmortem & Historical Investigation (`PAPERCUPS_POSTMORTEM.md`)

> **Methodology:** Every claim below explicitly separates **Verified Evidence** (from GitHub, Hacker News, Y Combinator, and founder/community records) from **Analytical Hypotheses**. No revenue figures, customer counts, or unconfirmed internal reasons are fabricated.

---

## 1. Executive Summary

**Papercups** (`papercups-io/papercups`) is an open-source, MIT-licensed live customer chat and messaging platform built in **Elixir / Phoenix** with a React frontend and embeddable chat widget. Co-founded by **Alex Reichert** and **Kam Leung** and backed by **Y Combinator (Summer 2020 batch)**, Papercups launched in mid-2020 as an open-source, privacy-friendly alternative to Intercom, Drift, and Zendesk.

After roughly 18 months of active full-time development, the founders scaled back active feature development and placed the repository into **maintenance mode** (discussed on Hacker News in 2022, item `30313260`), shifting focus to other ventures while leaving the MIT-licensed codebase open to community pull requests and third-party hosting.

---

## 2. Verified Facts vs. Hypotheses

| Dimension | Verified Evidence | Analytical Hypothesis (Unconfirmed) |
|---|---|---|
| **Founders & Batch** | Co-founded by **Alex Reichert** and **Kam Leung**; participated in **Y Combinator S20** (`news.ycombinator.com/item?id=24133719`, `alexreichert.com`). | — |
| **Launch & Positioning** | Launched via *Show HN: Papercups – Open-source alternative to Intercom* (`id=24133719`). Positioned around privacy, self-hosting in your own PostgreSQL database, and developer friendliness. | — |
| **Original Business Model** | Dual model: (1) Free MIT-licensed self-hosted core on GitHub; (2) Managed SaaS cloud (`app.papercups.io`) with low-cost/starter tiers vs. Intercom's enterprise pricing. | Converting developer/self-hosted users into high-LTV managed cloud customers was likely difficult without enterprise governance or vertical differentiation. |
| **Original Target Market** | Startups, developers, and privacy-conscious teams seeking an Intercom/Drift alternative without third-party data routing. | Early adopters were heavily skewed toward technical hobbyists and cost-sensitive startups who preferred free self-hosting over paid SaaS. |
| **Product Differentiation** | Open-source MIT license, Elixir/Phoenix real-time backend, Slack/Mattermost/Gmail/SMS (Twilio) integrations, embeddable HTML/React/React Native/Flutter widgets. | Lacked deep helpdesk workflows (SLAs, knowledge base, structured analytics, AI verification, migration tooling) needed to displace Intercom/Zendesk in mid-market teams. |
| **Current Repository Status** | `github.com/papercups-io/papercups` explicitly states it is in **maintenance mode**; core team stopped major feature development, accepting community PRs and major bug fixes (`id=30313260`). | Founders likely concluded that an open-source Intercom clone had constrained venture-scale unit economics or intense competition from Chatwoot (also YC-backed, faster omnichannel velocity). |
| **Continued Usage** | Third-party PaaS/DevOps providers (e.g., Elestio, RepoCloud) still offer one-click managed deployments of Papercups, indicating ongoing niche self-hosted usage. | Active commercial market share is minimal compared to Chatwoot, Crisp, and Intercom. |
| **Competitors That Succeeded** | **Chatwoot** (YC-backed open-source omnichannel support), **Crisp** (flat workspace pricing), **Intercom** (Fin AI outcome pricing), **FreeScout** (lightweight self-hosted PHP helpdesk), **Plain** / **Pylon** (modern B2B/dev support). | Chatwoot captured the open-source omnichannel market; Crisp captured flat-priced SMBs; FreeScout captured anti-seat-tax self-hosters. |

---

## 3. Technical & Architectural Audit of Upstream Papercups

Based on direct inspection of the Papercups domain model and security posture (documented in `AUDIT.md`):

### 3.1 Strengths Worth Retaining
1. **Clean Domain Model:** `Account` (workspace), `User` (agent), `Customer` (visitor), `Conversation` (status, priority, source, metadata), `Message` (body, `seen_at`, `private` internal notes), `WidgetSetting`.
2. **Real-Time Semantics:** Bi-directional conversation channels (`conversation:<id>`) and workspace-wide agent notifications (`notification:<account_id>`).
3. **Permissive MIT License:** Allows clean commercial evolution with proper upstream copyright attribution (`Copyright (c) 2020 Papercups`).

### 3.2 Unresolved Technical & Security Gaps in Upstream
1. **Unauthenticated Channel Authorization (`conversation_channel.ex`):** Joining a conversation channel checked only whether the `conversation_id` existed, without verifying visitor session ownership or workspace membership.
2. **Unprotected Public Creation Endpoints (`router.ex`):** Upstream included `# TODO` comments noting that `POST /api/accounts`, `POST /api/conversations`, and `POST /api/customers` lacked abuse protection.
3. **Hardcoded `SECRET_KEY_BASE` in `docker-compose.yml`:** Static secret literal committed in compose configuration.
4. **Severely Outdated Frontend & Heavy Widget:** Legacy Create React App (`react-scripts 3.4.1`), React 16, Ant Design 4, `theme-ui`, and a ~385 KB prebuilt `widget.js` without Shadow DOM CSS isolation.
5. **Infrastructure Requirements:** Requiring Elixir/OTP + Erlang + PostgreSQL (plus optional Redis/Node asset pipeline) raised the barrier for solo founders and lightweight VPS deployments compared to single-runtime or Docker Compose stacks.

---

## 4. Strategic Lessons for PINCUP (What We Will NOT Repeat)

1. **Do NOT launch as "just an open-source Intercom clone."** Open-source cloning alone attracts price-sensitive self-hosters who contribute little revenue while demanding support.
2. **Do NOT rely on a single vague cloud tier.** PINCUP must offer clear **instance-based self-hosted commercial licensing** ($49/mo per instance) alongside **Managed Cloud** ($29/mo+) and **Agency** ($99/mo+) tiers, solving the exact per-agent penalty that Chatwoot's self-hosted customers complain about.
3. **Solve structural competitor conflicts, not cosmetic UI parity.** PINCUP targets problems incumbents *cannot* easily fix without cannibalizing their revenue:
   - Intercom's customer-silence-as-billable-AI-resolution conflict (**PINCUP Verify**).
   - Chatwoot/Zendesk/HubSpot's per-agent seat tax (**PINCUP Control** instance pricing).
   - Crisp/Tidio/Zendesk/Tawk.to's locked-in conversation export friction (**PINCUP Move**).
   - Intercom's missing privacy-preserving unique-customer analytics (**PINCUP Insights**).
4. **Keep operations solo-founder sustainable.** Use a single modular monolith (TypeScript Fastify + Prisma + Next.js + Shadow DOM Preact widget) rather than microservices, Kubernetes, or heavy Elasticsearch clusters (which plague Zammad).
