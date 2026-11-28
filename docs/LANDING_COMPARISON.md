# Landing comparison

- A: `/` — existing landing, unchanged.
- B: `/landing-b` — R·MN·E handoff implementation, independent from A.
- Both START QUIZ buttons use `/start`; quiz/session/report behavior is shared.

B's markup, CSS and visual components live in `app/landing-b/`. Make B experiments there so A remains intact. B uses its own SVG assets under public/brand/rmne. The shared header selects B’s identity only on /landing-b; the footer remains on other routes. Do not overwrite the shared image file or shared layout for B-only changes; create B-specific assets or components instead.

B is public by direct URL but has noindex/nofollow metadata. No automatic traffic split or analytics is enabled. Open the URLs in separate tabs to compare.

After choosing a design, promote the chosen page to `/`, then remove the rejected route/components. Main publication makes the comparison URL available through the existing Vercel deployment.
