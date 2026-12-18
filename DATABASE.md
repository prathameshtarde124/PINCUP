# Database Schema (`DATABASE.md`)

Managed via Prisma (`backend/prisma/schema.prisma`). Uses SQLite (`file:./dev.db`) for zero-config local development and supports PostgreSQL (`infrastructure/docker-compose.yml`) in production.

## Core Models
- `Workspace`: Multi-tenant root (`plan`, `aiMode`, `aiMonthlyCredits`, `aiCreditsUsed`, `byokOpenAiKey`).
- `User`: Workspace team members (`owner`, `admin`, `agent`).
- `Website`: Registered customer domains + `widgetLastPingAt` install verification.
- `Visitor`: Website visitors with browser, OS, current URL, and online presence.
- `WidgetConfig`: Per-workspace widget title, colors, position, branding, and feature toggles.
- `Conversation`: Thread state (`open|pending|resolved`), `aiPaused` (human takeover), `needsHuman`, `aiConfidence`.
- `Message`: `senderType` (`visitor|ai|agent`), `isInternalNote`, `seenAt`.
- `AnswerReceipt`: Linked 1:1 to AI `Message` (`model`, `confidence`, `sourcesJson`, `estimatedCostUsd`, `humanCorrection`).
- `KnowledgeSource`: Approved docs/FAQs/URLs indexed per workspace.
- `KnowledgeGap`: Clustered unanswered questions + draft FAQ awaiting human approval.
- `Lead`: Voluntary lead capture with `intentScore` & `intentLabel`.
- `ProductInsight`: Clustered feedback themes linked to `conversationIdsJson`.
- `AutomationRule`: Event-condition-action rules + execution counters.
- `AuditLog`: Security & billing event trail.
