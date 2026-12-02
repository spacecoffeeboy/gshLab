> SUPERSEDED: White-background exploration only. Do not integrate. Current approved dark implementation: root content-design.md v0.12 and components/almenge-hero.tsx.

# Almenge core hero — integration handoff

2026-12-03. Deliverable only; not installed or deployed. Latest supplied screenshot is the composition reference; no new .fig source was available or imported. Existing vector assets are reused. White chosen to separate primary mascot and CTA and connect to existing light quiz UI.

## Files
- `index.html`: standalone responsive visual reference; open locally without a server. `/start` requires the real app.
- `AlmengeHero.tsx` + `hero.module.css`: Next server component; no state or package changes.
- `assets/`: original wordmark/mascot plus editable WiFi and metro SVGs; bundled locally installed Roboto for offline visual review.
- `desktop.png`, `mobile.png`: only two current captures, not a screen inventory.

## Apply in Codex
1. Read root `brand.md`, `content-design.md` v0.11. Preserve the archived bird originals; do not deploy them in the new hero.
2. Copy SVGs from assets to `public/brand/almenge-core/` (font copy unnecessary; app already bundles Roboto).
3. Place TSX and CSS together in components. Import and render the component only in the approved landing route, preserving main#main-content, metadata and shared header. Do not nest mains.
4. Remove that route's previous hero/birds/stone scene rather than appending duplicate heroes. This package does not choose between `/` and `/landing-b` or modify redirects.
5. Keep Link `/start`; retain `/start`, `/test`, `/report`, `/discover` behavior. Leave header BI/favicon untouched.
6. Check mobile320/390,768,1440, landscape and200% zoom; CTA visible and no artwork intersections or horizontal overflow. Use actual app build/browser regression after integration.

## Changes from screenshot
White canvas, dark MN and text use existing assets/tokens. Standardized H1 and control sizes rather than scaled screenshot pixels. Cyan WiFi and bright metro retained as non-functional art colors. No eyes on supporting decoration: only the original primary mascot has eyes. No birds, no scroll animation. No extra section or repeated story paragraph in the hero.

## Ownership
All markup/text/CTA remain real editable elements. SVG assets are vectors, not a flattened screenshot. Captures are reference images only. No main push, live URL change or Figma upload in this task.

## Validation performed
`npm run typecheck` passed, including TSX artifact. Headless Chromium checked320/390/768/1440 widths: all images loaded, no horizontal overflow, one H1, CTA /start and >=48px, keyboard focus. Desktop/mobile captures were inspected. Standalone validation does not exercise the real quiz flow; app integration and end-to-end testing remain for the integration task. `verify.mjs` can be run from repo root with Node; it starts and closes a temporary local HTTP server on3051.
