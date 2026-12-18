# PINCUP Design System (`DESIGN_SYSTEM.md`)

## 1. Color Tokens
- **Ink (`#212321`):** Light-mode primary text, dark-mode obsidian surface (`#111114`, `#09090B`).
- **Ember (`#EF623E`):** Primary interactive accent, brand pinhead, focus rings.
- **Paper (`#F8F6F0`):** Warm editorial light-mode background.
- **Sage (`#A9C5A0`):** Verified resolution badges, grounded Answer Receipt confidence, positive health.

## 2. Logo System (10 Vector Concepts)
All 10 concepts live in `packages/ui/src/brand/logos.tsx` and are interactively previewed at `/brand`:
1. `PinnedCupLogo` (Selected primary identity)
2. `SignalPinCupLogo`
3. `WarmthBridgeLogo`
4. `BookmarkVesselLogo`
5. `MonogramPCupLogo`
6. `FoldedReceiptLogo`
7. `DualOrbitLogo`
8. `CornerstoneLogo`
9. `ThreadKeyLogo`
10. `PulseVesselLogo`

## 3. Interface Architecture
- **Marketing Site (`apps/web`):** Clean editorial surfaces, zero decorative gradients or stock SaaS illustrations. Routes: `/`, `/pricing` (instance-based + TCO calculator), `/migration`, `/roadmap`, `/brand`, `/docs`, `/demo`.
- **Dashboard (`/dashboard`):** 3-pane Shared Inbox, `Cmd/Ctrl+K` command palette, Widget Studio, Knowledge & Answer Receipts, Growth & Operations.
- **Widget (`apps/widget`):** Shadow DOM isolated (`pincup.js`, 11.90 kB gzipped) with Chat, Help search, Contact/Lead capture, and explicit customer resolution confirmation (`Solved` / `Need human`).
