> Historical scope note: the user subsequently authorized subpage unification and changed Time Attack submission behavior. Current decisions and verification are in `docs/UI_SYSTEM_APPLICATION.md`; `content-design.md` v0.5 is current. Earlier scope/behavior statements below describe the prior iteration.

# Subpage rebranding: baseline audit

Status: historical baseline inventory. Missing sources were subsequently supplied; see RMNE_CANDIDATE_IMPLEMENTATION.md. The latest request narrows implementation to /landing-b; subpage rebranding remains deferred. Missing-input statements below describe the earlier audit, not the current attachment state.

## Route contract to preserve

| URL | Implementation | Contract |
| --- | --- | --- |
| / | app/page.tsx | Current landing; START QUIZ -> /start |
| /landing-b | app/landing-b/page.tsx | Isolated comparison landing; noindex/nofollow; START QUIZ -> /start |
| /start | components/test-bridge.tsx | Choose level, question language and mode; start -> /test |
| /test | components/level-test.tsx | Immediate answer check; inline explanation; next question; completion -> /report |
| /report | components/quiz-report.tsx | Score, categories, question review; retry -> /start; home -> / |
| /discover | app/discover/page.tsx | Next.js redirect to /start |
| /preview | app/preview/page.tsx + proxy.ts | Editorial preview only in development; production remains 404 |
| /icon.svg | app/icon.svg | Existing browser icon |
| Unknown routes | Next.js fallback | Preserve 404 behavior |

## Shared implementation

- app/layout.tsx: document language, metadata, skip link, masthead, brand mark/wordmark, footer, QuizSessionProvider.
- app/globals.css: root colors/typography/spacing/control tokens and global button, header, bridge, question/report styles.
- components/icon.tsx and success-tick.tsx: shared icon and correct-answer feedback.
- components/quiz-session.tsx + lib/quiz-bank.ts: session, grading, question selection, timer, report. Keep behavior intact.
- Landing B styles are currently scoped copies. Shared styling changes require checking both landing routes for unintended effects.

## Per-page copy review targets

- /start: title, level guidance, question-language guidance, independent mode selection, disabled-start guidance, session-reset notice.
- /test: setup-needed empty state, opening-report transitional state, progress/timer copy, answer feedback, explanation toggle, next/report CTA, reset/timeout guidance.
- /report: no-result empty state, level-relative interpretation, short Advanced-bank notice, timeout/unanswered labels, category explanation, review copy, retry/home links.
- Existing error/empty states must be inventoried before adding any new ones. Do not imply storage, accounts or population rankings that are not implemented.

## Known source differences (not yet resolved)

| Topic | brand.md | Existing /landing-b | Action pending reference |
| --- | --- | --- | --- |
| Accent | #3155E7 | #3659C9 | Record exact choice/rationale in PR after candidate identification |
| Surface/type | Ancillary tokens not finalized | #E3E6EA canvas; #343B45 / #505A67 text | Compare against requested content-design.md |
| Typography | Final system not specified | Inter 900 hero / 500 support; shared app headings Space Grotesk | Resolve shared type hierarchy from supplied reference |
| Characters | Await hand-drawn rebranding reference | Earlier generated graphic mascots | Do not invent replacement character artwork |
| Korean mode | Entire settings/buttons/results in Korean | Question language currently changes content, UI stays English | Document scope and implement approved copy without changing quiz mechanics |
| Brand spelling | Almeng-E text / ALMENGE logo | Shared masthead uses Almeng-E and old AL symbol | Reconcile with candidate and approved logo assets |

## Missing inputs

- content-design.md: not found in repository/workspace search.
- Candidate source: existing /landing-b or new Figma candidate is not yet identified.
- Provided URL opens a ChatGPT Figma app; it is not a figma.com design/file/make link or a candidate screenshot.
- No Figma tools are available in this session after tool discovery. Do not claim Figma content was read.

## Verification plan once implementation is possible

1. Build/content/type checks and existing unit tests.
2. Existing browser suite: English/Korean content, 15/15/7 level sets, immediate selection, inline explanations, timeout, report and retry.
3. Mobile/desktop visual review of /start, /test, /report, empty/transitional states; check both landing routes for shared-style regressions.
4. Confirm /discover redirect, production /preview 404, unknown-route 404 and original link destinations.
5. Keyboard focus, selected/disabled controls, contrast, reduced motion and narrow-screen overflow.
6. PR describes source precedence and deliberate deviations; publish branch preview without merging main; report a verified URL and deployment status separately.
