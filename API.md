# REST & WebSocket API Reference (`API.md`)

Base URL: `/api/v1`

## Authentication
- `POST /api/v1/auth/register` — Create owner + workspace + default widget config.
- `POST /api/v1/auth/login` — Returns JWT `token`.
- `GET /api/v1/auth/me` — Authenticated user & workspace.

## Public Widget Endpoints
- `GET /api/v1/public/widget-config/:workspaceId` — Public widget styling & feature flags.
- `POST /api/v1/public/widget-ping` — Installation verification ping.
- `POST /api/v1/public/sessions` — Issues signed `visitorToken` + resumes active conversation.
- `POST /api/v1/public/messages` — Requires `Bearer <visitorToken>`. Saves message, triggers AI + Answer Receipt + Knowledge Gap.
- `GET /api/v1/public/help-search/:workspaceId?q=` — Searches approved knowledge sources.
- `POST /api/v1/public/leads` — Voluntary lead capture with intent scoring.

## Workspace Endpoints (`Bearer <agentToken>`)
- `GET/PATCH /api/v1/conversations`, `GET /api/v1/conversations/:id`, `POST /api/v1/conversations/:id/messages`
- `GET /api/v1/visitors`, `GET/POST /api/v1/websites`, `GET/PUT /api/v1/widget-config`
- `GET/POST/DELETE /api/v1/knowledge`, `POST /api/v1/knowledge/ingest-url`
- `GET /api/v1/answer-receipts`, `POST /api/v1/answer-receipts/:id/correct`
- `GET /api/v1/knowledge-gaps`, `POST /api/v1/knowledge-gaps/:id/approve`
- `GET/PATCH /api/v1/leads`, `GET /api/v1/leads/export`
- `GET /api/v1/insights`, `POST /api/v1/insights/analyze`
- `GET/POST /api/v1/automations`
- `GET /api/v1/billing`, `POST /api/v1/billing/change-plan`, `POST /api/v1/billing/webhook`
- `GET /api/v1/export` — Full workspace JSON export.

## WebSocket (`/ws`)
- Query params: `token`, `role=agent|visitor`, `conversationId` (required for visitors).
- Events: `connected`, `message:created`, `conversation:updated`, `lead:created`.
