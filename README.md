> Current UI: approved dark Almenge hero at `/` and `/landing-b`; matching `/start`, `/test`, `/report`. See `content-design.md` v0.12 and `docs/ALMENGE_DARK_IMPLEMENTATION.md`. Earlier landing A/B comparison and bird descriptions below are historical.

# Almeng-E — a little more Korea

Node.js / Next.js. Vercel production follows GitHub main.

## Current journey

`/` landing → `/start` bridge → `/test` questions → `/report` personal results. `/discover` redirects to the bridge. Production `/preview` stays blocked.

- Choose **beginner / intermediate / advanced**, English (default) or full Korean UI, and Standard or **TIME ATTACK**.
- All70 reviewed questions have authored English questions, options and explanations in `content/quiz-bank-en.json`. Korean source copy remains intact. English UI is the default; Korean terms include romanization and Hangul where helpful. Korean mode translates settings, controls, questions, explanations, results and shared chrome.
- Only questions from the selected level. Beginner28 / intermediate35 / advanced7 in the current bank. Draw15 for beginner/intermediate and all7 for advanced, without repeating a question inside the test.
- Standard has no timer. TIME ATTACK has180 seconds for the whole test, including explanation reading, with automatic timeout submission. Missing responses remain unanswered and count against the actual question denominator.
- Standard: select once for an immediate answer check and a small success tick; open the explanation below the question. Time Attack: change your draft choice freely, then explicitly submit to advance. Correctness and explanations are shown only in the final report. Draft choices are not recorded at timeout. Results show the selected level, raw score/actual total, category results, response counts, elapsed time and answer review. Different levels are not treated as the same ability scale.
- No DB, account, external API, demographics collection, cookies for quiz state, localStorage or sessionStorage. Attempt data exists only in React memory; refresh/tab closure clears it. Direct result access shows an empty-state prompt.

## Content workflow

The reviewed source is `content/editorial/quiz-review-v2.csv` (82 rows). User-approved source copy is retained. Run:

```sh
npm run import:quiz
```

This produces `content/quiz-bank.json` and `content/quiz-bank-manifest.json`, selecting only70 reviewed rows. The9 unconfirmed and3 held entries stay excluded. Type/placeholder normalization does not rewrite questions or distractors. Add/edit the reviewed source and import again to extend the bank. Difficulty/interpretation is editorial, not a statistically calibrated certification.

English translations carry the Korean bank version and are validated for all question IDs and option keys. After updating the Korean source, review/update `content/quiz-bank-en.json` to match; the build rejects missing or stale English rather than silently falling back to Korean. Both languages share the same answer keys and level labels.

The former15 Reveal/statistical stories and old sample components are preserved, but are not part of the test bank or linked from this journey.

## Run and verify

```sh
npm ci
npm run dev -- --port 3002
npm test
npm run build
BROWSER_BASE_URL=http://localhost:3002 npm run test:browser
```

The browser command runs all eight current public-route suites, including navigation, exit, quiz motion, stagger, landing, hero eyes and About. To execute only the original core quiz suite, use `npm run test:browser:core`. Override `CHROMIUM_PATH` if Chromium is elsewhere. Historical discovery-feed/preview scripts are not part of the current runner. The core suite covers six widths, all three selected-level pools, immediate checks/inline explanations, result interpretation, 3-minute time expiry and shrinking remaining-time bar, restart, empty reports, keyboard navigation and storage-free operation. Screenshots go to ignored `test-results/`.

`brand.md` and `content-design.md` are the current UI contract. Shared tokens are in `app/design-tokens.css`; application decisions are in `docs/UI_SYSTEM_APPLICATION.md`. `DESIGN.md` and `docs/DESIGN_PRINCIPLES.md` retain historical rationale.

## Future DB preparation only

`db/schema-draft.sql` is an unexecuted PostgreSQL design, not a deployed database. There is no DB SDK, connection string or setup hook. See `docs/data/STATIC_BANK_AND_FUTURE_DB.md` for data/score invariants and migration work still required. `docs/data/OPTIONAL_DEMOGRAPHICS_PLAN.md` describes optional consent after the report, without collecting anything now.

The static quiz bundle contains answer keys, so it is suitable for a casual portfolio quiz, not a tamper-resistant official exam. No real participant averages or percentiles are shown.
