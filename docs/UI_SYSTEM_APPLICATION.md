# R·MN·E shared UI application

## Scope and authority

The user authorized applying content-design.md across subroutes and withdrew the Preview URL request. Candidate /landing-b supplies the visual reference. `brand.md` and `content-design.md` remain the supplied v0.4 sources; implementation decisions below do not silently convert all proposals into permanent brand approvals.

No URLs or redirects are changed. `/start`, `/test`, `/report`, 404/error recovery and shared header/footer now use the same system. `/discover` still redirects to `/start`; production `/preview` stays 404. Original landing `/` remains the older visual comparison, while sharing the new header/footer and base styles. Its local hero artwork/palette are not silently replaced with the candidate.

## Rules applied

| Source | Implementation |
| --- | --- |
| §6 typography | Roboto + Noto Sans KR locally hosted; H1 44/52 desktop, 30/38 mobile; H2 28/36 and 24/32; question 28/38 and 24/34; body 18/28 and 16/26; Korean explanation 18/30 and 16/28; controls 16/24/700; metadata 14/20 |
| §7 palette | Shared semantic tokens in app/design-tokens.css: primary #3155E7, ink #17181C, supporting #575D6B, surface #F5F6FA, selection #EEF1FF, required border #7C8494, divider #E2E5EB; success/error reuse neutral ink/surface under the user’s latest color-reduction decision |
| §9 spacing/alignment | 1200px outer container; 640px reading width; gutters 48/32/20px, 16px at 320px; related text 12px, question/options 24px, sections 32/48px; left-aligned reading and vertical answer lists |
| §10 controls | Indigo primary action, 48px minimum height, 12px radius; options >=56px with 16px padding; explicit selected/disabled/answer states; 2px brand focus ring + 2px offset |
| §11 language | Sentence case, short friendly instructions, action-focused labels, no invented storage/ranking. All Korean-mode settings/buttons/results/chrome and accessibility labels translated. Language and timer stay independent |
| §12 brand/accessibility | R·MN·E shared BI, indigo R favicon; supplied birds now true-black drawing paths; ordinary feedback motion 180ms, omitted under reduced motion. State is conveyed using text and icons as well as color |

The score numeral uses 64px/700 as a supplementary metric, not a competing H1. The document gives no numeric score style. One H1 is retained per page. Candidate hero preserves its explicitly supplied 60px CTA/30px radius, rather than forcing the general control proposal onto its special hero composition.

Shared palette contrast checks: primary/white 5.86:1; supporting/white 6.60:1; required border/white 3.76:1; status text uses ink on the shared neutral surface; no green/red functional palette. Decorative dividers are not used as the sole required control boundary.

## Confirmed behavior change

After a direct clarification, the user explicitly chose to apply the document's Time Attack behavior:

- Choices are local drafts until explicit submission, and may change before submission.
- No answer feedback, correct-answer symbols, success motion or inline explanations during Time Attack.
- A neutral Selected/선택 label distinguishes selection from correctness.
- Submit records the answer and immediately advances; the final submit builds results from the updated run, including that final answer.
- Timeout records only prior submissions. An unsubmitted draft remains unanswered.
- Results provide correctness and explanations for all questions. Timer stops on completion/timeout.

Standard preserves the existing immediate check, locked first answer and inline explanation. Its two-step submission is only a proposal in the source document and was not applied.

## Problems and unresolved decisions

1. **Source/behavior conflict resolved:** previous user instruction preserved quiz behavior; document required a different Time Attack flow. Asked the user and applied their explicit choice to change Time Attack.
2. **Final-answer state hazard resolved:** building a report immediately after setting React state could miss the last answer. Timed submission constructs one updated run and derives the final report from that same value. Deadline clicks are rejected before recording.
3. **Selection/correctness ambiguity resolved:** a check beside a draft could imply a correct answer. Replaced it with a neutral Selected/선택 label and indigo selection styling.
4. **Scoring is not newly specified:** the document deliberately separates unanswered classification from score policy. Existing denominator and incorrect/unanswered accounting remain; no invented new penalty rule or cross-level ranking.
5. **Session language is not persisted:** Korean UI survives client navigation/retry in the current memory session; a reload resets to English and clears the attempt, matching the current no-storage contract.
6. **Static content limits retained:** Beginner/Intermediate draw 15, Advanced currently has 7. UI shows actual counts; no fabricated extra items or population metrics.
7. **Editorial /preview:** still development-only; inherits shared foundations but its older internal content tools were not redesigned as a new public flow.
8. **Preview/production:** no Preview URL work or main merge requested for this iteration. Changes remain on the review branch; prior GitHub API restrictions are not retried as part of this scope.

## Verification

- Build/content/type validation and unit suite, including timed final-submit and deadline tests.
- Browser workflow at 320/360/390/768/1024/1440: Standard completion, inline explanation, all real pool sizes, Korean screens/chrome, retry/reset.
- Time Attack: draft replacement, no early correctness/explanation, submit-next, shrinking timer across questions, final-answer inclusion, timeout excluding a selected draft.
- Responsive candidate/original landing regression, 200% reflow, Korean landscape, reduced motion, keyboard focus, unchanged redirect and 404 contracts.
- Screenshot outputs in ignored test-results: level-bridge-390.png, level-question-1440-en.png, level-time-attack-390.png, level-report-1440-ko.png and related mobile captures.

## Latest color reduction

The user requested removing green/red functional colors while retaining primary indigo. Applied neutral aliases for correct, incorrect and disabled states; no new state-specific hex values. Timer urgency and errors use neutral ink, text and symbols. Functional UI uses indigo and neutrals. The subsequent request restores logo-only coral dots; they are not feedback colors. Updated content-design.md and brand.md record the current distinction; archived source exports remain historical references.

## Stroke reduction and logo coral (v0.6)

Default controls/options, secondary buttons, timer container, section dividers and footer no longer carry decorative borders. Neutral surfaces, spacing and typographic hierarchy provide grouping. Report statistics and review items use inset padding and subtle backgrounds, not outlines or drop shadows. Selection retains a 2px indigo inset ring; keyboard focus retains its outline. Required text-input boundaries and data-bearing progress meters remain functional. Supplied bird line art is not altered.

The two wordmark dot paths are restored to #ED765E only. Functional status colors remain neutral. content-design.md §§7.1–7.2 and brand.md v0.6 supersede the earlier logo-color reduction.

## BI lockup update (v0.7)

Shared header follows the user's new screenshot: round indigo R on the left; R·MN·E above Little Fun to Korea on the right. Both text lines share a left edge, and the whole text stack is vertically centered against the symbol. Preserve exact tagline wording and capitalization; mark it as English brand copy even in Korean UI. The large hero wordmark and its coral dots remain unchanged. Existing home href and accessible home label remain. Header overall heights stay 104/88px so the candidate composition does not shift.

## Stepping stones and Gari contact (v0.8)

The user requested neutral stones and correcting Gari’s footing. Reuse existing system grey #7C8494 for the supplied stone fills; no new color or stroke. Lower Gari to top 18% in the desktop scene and 11.5% in the mobile scene, keeping its scale and path geometry. This supersedes the earlier indigo-stone choice. Check both feet against the left stepping stone at desktop and narrow mobile widths.

## Original mascots and placement trial (v0.9)

Originals are the current hero SVGs, unchanged in this iteration. A derived monochrome pose sheet is a PNG trial generated from an actual render of those originals; it is not claimed to be final editable vector artwork.

Placement was evaluated before insertion: Gari’s welcoming wave belongs beside an expanded Standard explanation, away from the question/choices. Roro’s wink/wing thumbs-up fits the open space beside the completed report score. Both are decorative and independent of correctness/grade. No mascot appears before answering, during Time Attack, on timeout reports, or in error/empty states. At most one appears per screen. Static artwork has a reserved aspect ratio; narrow reading containers under 280px hide it so enlarged text wins.

Browser checks cover visibility conditions and title/score non-overlap in addition to normal quiz regression. The hero scene, stone contacts, palette, URLs and scoring remain unchanged.
