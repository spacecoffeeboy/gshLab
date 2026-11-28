# Unify R·MN·E quiz screens with the content design system

Settings, questions, explanations, results and recovery screens now share the candidate landing’s R·MN·E header, locally hosted Roboto/Noto Sans KR, indigo actions, documented spacing and 640px reading width. Functional feedback uses neutral grey surfaces with text and symbols; green/red state colors are removed. Decorative UI borders are replaced by neutral backgrounds and spacing, while selected/focus outlines remain. The logo’s two coral dots are preserved as a brand-only accent. `content-design.md` and `brand.md` are updated to v0.6.

Korean mode translates settings, controls, results and shared chrome. Language and timer remain independent. Time Attack now allows draft changes before explicit submit, immediately advances after submission, reveals correctness/explanations only in results, and excludes unsubmitted drafts at timeout. Standard retains immediate checking and inline explanations.

Existing URLs, `/discover` redirect, production `/preview` guard, static question pools and scoring denominator remain. No new storage, accounts, DB or population ranking is introduced. Original `/` remains a visual comparison; `/landing-b` uses the supplied handoff composition.

Validation: production build and 23 unit tests passed; browser suites cover six widths, Korean/English, 15/15/7 sets, timed submit/final answer/deadline handling, neutral colors, keyboard/reduced motion, landscape/200% reflow, retry/reset and redirects/404s. Detailed source decisions and limitations: `docs/UI_SYSTEM_APPLICATION.md`.

Review branch only. No main merge or production publication; Preview URL work was withdrawn by the user.

The hero's current Gari/Roro SVGs are now recorded as Originals. An experimental monochrome derived pose sheet adds a small waving Gari only in expanded Standard explanations and a winking/wing-thumbs-up Roro only beside normally completed report scores. No grade-dependent reactions or decoration during Time Attack/timeout/error states. Narrow containers hide companions for enlarged-text readability. Original artwork and quiz logic remain unchanged.
