# Approved dark Almenge experience

2026-12-03 · content-design.md v0.12.

## Applied scope
`/` and `/landing-b` now share `AlmengeHero`. Existing URLs and metadata remain; root no longer serves the retired rolling bird landing. Shared dark semantic tokens cover header, bridge, quiz, report, footer and recovery. `/discover` still redirects to `/start`; production `/preview` stays404. Quiz state, bank, scoring, bilingual content and independent time/language selection are unchanged.

## Reference and decisions
Latest approved generated dark hero is composition reference; it is not used as a flattened production image. Existing wordmark/Almenge SVG reused, wordmark MN switched to warm white, brow removed from mascot. Eyes remain large; no new poses or arbitrary character reconstruction. WiFi and transit retained as meaningful everyday Korea objects. User's screenshot geometry for transit kept: orange horizontal, green right-angle turn, blue right-angle turn in front. Pork-belly grill is the accepted third symbol. Cropping leaves recognition and eyes visible while center stays clear.

Colors/radii/type/gutters follow v0.12. This supersedes v0.11 white proposal and bird-story rules. Shared header is retained rather than silently removing home navigation. Hero64/56px CTA differs from shared48px control to preserve hierarchy. Lighter indigo is used for small selected text and focus to avoid low contrast on dark surfaces. Neutral state feedback remains neutral.

## Subroute placements
Bridge:104/72px character slot alongside title, description full width below. Quiz:64/56px slot outside question in mode/progress introduction. Report:104/72px next to result title, no score overlap. No mascot occupies answer, question or explanation space; no time-attack feedback is leaked. Images decorative and static.

## Checks
Production build and existing unit/content tests passed. Browser journey suite checks six widths320/360/390/768/1024/1440, Standard immediate feedback and inline explanations, full15/15/7 sets, Korean controls/report, timed draft changes/submission/final answer/deadline, retry/reset, redirect,404,200% zoom and reduced motion. Landing checks bothURLs, fivewidths, no bird assets, no horizontal overflow, keyboard/home/start navigation, loaded assets, artwork/title/CTA separation. Screens were visually inspected at390 and1440.

Only the public implementation is committed; cancelled Figma exporter and untracked storyboard are excluded. Vercel production status must be checked separately; a successful Git push is not evidence of Ready.

## Top-edge object placement follow-up
Removed fixed hero minimum700/760/800px and bottom240px reserve. Hero now fills viewport minus shared header and grows only when content requires it. Grill/metro occupy top edges beside or above logo; tablet/mobile WiFi uses the upper band. SVG geometry is unchanged. Landing/browser checks confirm no forced scroll at390/1440 widths and no title/CTA collisions at all five widths. Build passes. Eye animation was discussed only, not implemented.

## Independent hero eye motion
`HeroArtwork` renders approved inline SVG path copies with CSS-only pupil transforms. Four different keyframes and9.2/12.6/10.8/14.4-second cycles; no eyebrow/body/route changes. IntersectionObserver and page visibility pause motion; reduced-motion removes animation. No frame timers or dependencies. Subroute mascots remain static. Browser checks sample four different animation transforms and durations, offscreen pause, reduced-motion and quiz entry.

## Visible-object correction
Reduced excessive off-canvas offsets so WiFi, grill and transit retain recognizable shapes and complete pupils. Desktop central text width adapts to the edge object columns; tablet/mobile keep the object row above the lockup. Browser tests now assert pupil bounds stay entirely inside viewport and hero clip for each object across all five widths. Build, no-forced-scroll and navigation checks pass.

## WiFi/grill separation and transit topology correction
Moved grill upward and WiFi downward; moved animated eyes to the lower-right pork piece in both static SVG and runtime inline copy. Restored closed Line2 ring, southwest-to-northeast Line1 crossing west-side ring stations, and northwest/central/southeast Line3 with central and south ring intersections. Stroke28, station radius7. Abstract schematic, not a routing map. Browser checks now explicitly reject grill/WiFi overlap and require a closed ring, in addition to full pupil visibility and existing navigation/motion checks. Desktop/mobile screenshots were inspected after tests passed.

## ABOUT and shared naming
Added `/about` and a right-aligned ABOUT navigation link. Shared public title is `RMNE- Little Fun to Korea`, hero/about CTA `Start Quiz`. English-first explanation with14px Korean below each paragraph, copy left/mascot right, stacked on mobile. Reuses approved SVG/gaze, synchronized question during upward look and two small hops, both paused offscreen and disabled for reduced motion. Production build, four-width ABOUT browser checks and five-width landing checks pass. Existing quiz/session behavior unchanged.
