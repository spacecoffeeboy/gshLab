# UI refinement — approved implementation

Scope: apply the user-approved visual/UX improvements without extra colors, illustrations or changes to the content bank, scoring, routes or timer policy. Runtime source remains the original logo/mascot/transit SVGs, not the generated concept-board artwork.

## Changes
- Hero: primary sentence44/52 and supporting sentence28/36, mobile30/38 and22/30; same approved wording. Main action56px/radius16, shared actions52px/radius16. Palette unchanged.
- Setup: short title, concise level descriptions with actual15/15/7 counts, separate language and pace, selected tint/check instead of an always-visible selected outline. Summary directly before Start Quiz; three-minute/submit/reveal-afterward/unanswered rules before the action. Language and timer remain independent.
- Quiz: choices → feedback → explanation toggle → inline explanation → Next Question. No new depth. Responsive text/choice heights, no fixed CTA covering content. Mascots smaller in reserved existing slots.
- Exit: active quiz replaces header ABOUT with Exit Quiz. Navigation that clears the attempt (exit/settings/home logo) asks through native modal dialog styled with existing neutral surfaces. Cancel/Escape retains answers; confirming clears and navigates. Focus starts at Keep Playing. No global beforeunload prompt; ordinary links outside the active quiz do not ask. Timer continues and expiry closes dialog before results. Browser history retains the existing session/progress contract.
- Results: real score/actual total and within-level caption, one-line interpretation, review/retry actions, actual stats/categories/review. Review Answers is a working anchor with keyboard focus. Removed repeated prose/CTA; no fabricated rankings, saving or comparison.
- No new color, animation, library, quiz content or extra landing illustration. ABOUT and mobile supporting-art hiding remain intact.

## Validation
- Production build: PASS. npm test:8 test files PASS.
- level-test browser suite:6 widths320–1440,15/15/7 sets, EN/KO, Standard feedback and explanation-before-next order, timed draft/submit/final-answer/deadline, reset/retry/404/redirect/zoom/reduced-motion PASS.
- quiz-exit:nav/settings/home exit, focused cancel/Escape, answer retention, confirmed clear, timeout while dialog open, review focus and Korean controls PASS.
- quiz-navigation:both modes preserve current question/answers through back/forward, complete, retry and reload PASS. Adapted from earlier ABOUT/back because active-play ABOUT was intentionally replaced.
- landing:both URLs/five widths, mobile art hiding, desktop art/eyes, keyboard and navigation PASS.
- ABOUT:four widths, English/Korean text, character/question timing, reduced motion and quiz entry PASS.
- Screens visually inspected for mobile setup, open explanation and results; generated sample assets were not copied into production.

Vercel Ready is separate from successful Git push and is not claimed by these local checks.
