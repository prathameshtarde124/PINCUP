# Third-Party & Upstream License Notices

PINCUP is an independent customer communication platform that began by auditing and modernizing architectural concepts from the open-source Papercups ecosystem. PINCUP is not affiliated with, endorsed by, or claiming ownership of the original Papercups business.

## Upstream Projects Audited & Referenced

1. **Papercups (`papercups-io/papercups`)**
   - Repository: https://github.com/papercups-io/papercups
   - License: MIT License
   - Copyright: `Copyright (c) 2020 Papercups`
   - Usage: Domain modeling reference (`Account`, `Customer`, `Conversation`, `Message`, `WidgetSetting`), REST/WebSocket channel protocol patterns, and architectural baseline audit.

2. **Papercups Chat Widget (`papercups-io/chat-widget`)**
   - Repository: https://github.com/papercups-io/chat-widget
   - License: MIT License
   - Copyright: `Copyright (c) 2020 Papercups`
   - Usage: Embeddable widget lifecycle and configuration reference.

## Core Open-Source Dependencies

All runtime dependencies in `apps/web`, `apps/widget`, `backend`, and `packages/*` use permissive open-source licenses (MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause). Run `pnpm licenses list` after installation to generate a full SBOM license report.
