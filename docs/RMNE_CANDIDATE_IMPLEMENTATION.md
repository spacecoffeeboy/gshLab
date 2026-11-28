> Historical scope note: the user subsequently authorized subpage unification and changed Time Attack submission behavior. Current decisions and verification are in `docs/UI_SYSTEM_APPLICATION.md`; `content-design.md` v0.5 is current. Earlier scope/behavior statements below describe the prior iteration.

# R·MN·E candidate landing: implementation / PR notes

## Scope

Latest request: apply the supplied ZIP README against brand.md and content-design.md to the candidate landing, preserving URLs and quiz start behavior. `/landing-b` is the candidate. `/`, `/start`, `/test`, `/report`, `/discover` and the production `/preview` guard remain unchanged. Earlier subpage rebranding work is deferred by this narrower request. Do not merge to main or publish production without approval.

## Source handling

The two uploaded files each contain both Brand and Content Design v0.4, in opposite order. Their corresponding sections were compared and are identical after normalizing line endings. Root brand.md now contains the Brand section; root content-design.md contains the Content Design section. The previous untracked Brand Brief v0.2 is preserved in docs/brand-v0.2.md.

ZIP README, draft and exported JSX are archived under docs/reference/rmne-hero-handoff/. Exported JSX is a layout reference, not executable application code. Existing Next.js/React stack is retained; only local Fontsource font packages were added.

## Applied precedence and differences

| Topic | ZIP/Figma export | Documents | Applied decision |
| --- | --- | --- | --- |
| Primary | #4038EF | Confirmed #3155E7 | Use #3155E7 for CTA and all matching SVG fills, including favicon/wordmark/seed |
| Stones | Grey #B3B6BE / #C6C9D0 | Indigo environmental shapes | Recolor supplied stone paths to #3155E7; preserve geometry |
| Ripples | Blue #526BD4 | Black ink ripples | Recolor supplied ripple paths black; preserve geometry |
| Birds | Existing near-black vector ink | Black drawing; no colored fills | Use supplied SVG artwork without geometry or pose edits |
| Typeface | Roboto | Roboto / Noto Sans KR | Self-host both; candidate uses Roboto 400/700, Noto fallback |
| H1 / CTA | 44/52px H1, 18px CTA, 208x60 pill | Smaller general control proposals | Hero-specific README metrics win; keep 60px CTA with 30px radius |
| Service identity | R·MN·E visual identity | Formal English rename undecided | Candidate BI uses R·MN·E; preserve Almeng-E as service identity/home accessible name |
| Duration | About 3 min | Approximate duration; separate from timer | Display About 3 min as editorial estimate, not enforced duration; do not alter 15/15/7 sets or 180s Time Attack |
| Quiz policy | Preserve existing behavior | Proposed/recorded different Time Attack answer/explanation policy | User explicitly says preserve quiz behavior; no grading, choice, feedback, explanation or timer changes |
| Mobile | No reference | Flow/reflow and alignment rules | Responsive centered lockup/H1/CTA/details; separately proportioned bird scene, no clipping or metadata overlap |
| Shared layout | Candidate-specific BI | Visual system proposal | Route-aware shared SiteHeader renders new BI only on /landing-b; original header markup elsewhere |
| Footer | Single hero, no footer in reference | No required extra section | Hide shared footer only while /landing-b is present; keep other pages unchanged |

All illustrations are discrete supplied SVG assets. Wordmark/seed/scene are decorative; one real H1 and one real Start quiz link remain. No root CTA uses raster text. Main link remains /start, header home remains /.

## Validation

- npm run build (content validation + TypeScript + production build).
- npm test.
- tests/browser/rmne-landing.mjs: 320/390/768/1024/1440, assets, font/color, H1 count, keyboard/CTA/home, metadata separation, desktop H1 y=342, reduced motion, 200% reflow, redirects/404s and empty test/report states.
- Existing tests/browser/level-test.mjs: full quiz/report/timer flow on six widths, English/Korean content, restart and state reset.
- Existing tests/browser/rolling-hero.mjs: original landing A retained.

Screenshots: ignored test-results/rmne-390.png and rmne-1440.png, plus zoom capture. Preview/PR status must be reported from actual tool responses, not guessed URLs.

## Final verification and publication status

- Production build and unit suite passed.
- Candidate browser checks passed at all five widths, including desktop coordinate verification, 200% reflow and route/CTA checks.
- Original landing regression passed.
- Existing full quiz/browser suite passed at six widths. Its inline-explanation layout assertion now reads both rectangles in the same frame, instead of comparing coordinates from before and after browser auto-scroll. No quiz behavior was altered.
- Review branch: codex/rmne-candidate-hero. Branch push succeeded; main was not merged or pushed.
- Draft PR creation was attempted but GitHub GraphQL returned Forbidden. Prepared PR text is stored in RMNE_PR_DESCRIPTION.md. A PR was not created.
- The environment has SSH only, no configured HTTP Preview URL and no preview-forwarding tool. GitHub API access also prevents retrieval of the Vercel Preview deployment status. Do not present the existing production URL as this branch preview, or guess a deployment URL.
