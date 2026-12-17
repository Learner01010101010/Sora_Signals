# SoraSignals Website Analysis

Scope: code/documentation review of this assignment project. Claims below are based on the inspected implementation. Items marked "manual verification required" were not validated by an automated browser run in this session.

## Pros

- The interface has a consistent premium editorial-fintech visual language rather than a generic dashboard template.
- Static/demo data is repeatedly labeled as illustrative, and the FAQ and section notices distinguish it from live market data.
- Navigation covers the major product sections, and the mobile navigation uses a native dialog drawer.
- The opportunity scanner combines search, route-direction/exchange filters, sizing, profitable-only filtering, sorting, selection, and calculator handoff.
- The profitability calculator exposes fee, slippage, gas, sizing, and computed output in one workflow.
- SoraPilot is routed through a backend rather than embedding Gemini credentials in the frontend.
- Light/dark theme persistence and `prefers-reduced-motion` handling are present.

## Cons

- The original README is a Vite template and does not describe this project, so setup/deployment context is incomplete.
- The frontend SoraPilot request uses a fixed `localhost:3001` URL, preventing simple configuration for deployed separate frontend/backend hosts.
- Opportunity table rows are primarily click-actuated; keyboard use may rely on the nested pair selection button rather than an explicit row-level keyboard affordance.
- Some sections are dense at tablet/mobile widths and require manual verification for clipping and overflow.
- The alerts/watchlist workflow is explicitly conceptual, but “Telegram” presentation can be mistaken for a real integration unless the surrounding disclaimer is read.
- The project does not contain automated interaction or responsive layout tests.

## Improvements

1. Keep backend API configuration environment-driven and document deployed origins.
2. Add automated browser tests for scanner filters, row selection, calculator handoff/reset, theme persistence, alert preview, and SoraPilot loading/error states.
3. Audit every dense table/card at 320–375 px, 768 px, and desktop widths for overflow and text clipping.
4. Make table-row selection fully equivalent for keyboard and pointer users, and verify dialog/menu focus behavior.
5. Separate production copy more clearly from conceptual integrations (Telegram, alerts, live-looking labels) to avoid trust confusion.
6. Add a visible, consistent “illustrative data” badge in all market-like views.

## Top five improvements ranked by impact

1. **Trust and demo/live clarity (high impact)**: The UI and FAQ already make strong disclaimers, but market-like tables and “Live Net Profitability Ledger” wording may still create avoidable ambiguity. Add consistent static/demo labeling across every data view.
2. **Responsive and keyboard QA (high impact)**: Dense tables and split workspaces are the most likely areas for mobile overflow or unusable interactions. Manual viewport and keyboard verification is required.
3. **Backend configurability and deployed operation (high impact)**: A configurable frontend API origin is necessary for separate frontend/backend deployment and to avoid environment-specific assumptions.
4. **Automated functional coverage (medium-high impact)**: No test suite is present for the assignment's main interactions, so regressions could go unnoticed.
5. **Trust-visible sign-up/onboarding (medium impact)**: This project has no sign-up flow in the inspected implementation; manual verification of any externally hosted or future sign-up flow cannot be made.

## Area analysis

### First impression

The inspected app presents a coherent editorial fintech identity and immediately describes data as illustrative in major preview areas. A manual browser check is required to verify hero hierarchy, above-the-fold density, and whether the first impression remains clear at small widths.

### Design/UI

The project uses restrained typography, section markers, cards, and theme variables to create a premium visual style. Specific consistency and clipping checks across all breakpoints require manual verification.

### User experience and sign-up flow

Navigation, filters, selection, and calculator workflows are represented in code. Sign-up flow: **not present in the inspected project**, so no sign-up observations or tests can be claimed. If a deployment or another product page contains sign-up, that flow requires separate manual verification.

### Mobile

The CSS includes desktop/mobile breakpoints and a native dialog menu. A browser/device check is required to confirm 320 px behavior, table usability, drawer sizing, and no horizontal overflow.

### Content/trust

The code contains explicit fictional/static-data disclaimers and FAQ answers stating that live feeds and execution are absent. Telegram is described as conceptual. Manual copy review is still needed to ensure no live-looking labels or generated Gemini copy are presented ambiguously.

### Performance

No runtime performance measurements or Lighthouse-style tests were performed. The production bundle can be assessed only after deployment or a manual/local run; a browser/network check is required for Core Web Vitals and image/font loading.
