The candidate at `/landing-b` now uses the supplied R·MN·E wordmark, seed mascot and ink-bird SVG artwork, with a centered message and a single `Start quiz` link to the existing `/start` flow. The original landing and quiz URLs/behavior remain intact; this branch is for preview review, not production publication.

Source decisions:
- Brand/Content Design v0.4 are canonicalized from the two attachments, which contained identical sections in opposite order; v0.2 is archived.
- Confirmed document primary `#3155E7` overrides ZIP `#4038EF`; supplied stones become indigo and ripples black per the documents. Geometry is unchanged.
- README's hero-specific Roboto sizing and layout take precedence over general component proposals. Mobile layout is adapted because no mobile reference was supplied.
- Document proposals for changed Time Attack behavior are intentionally deferred: the user explicitly asked to preserve existing quiz behavior.
- Candidate header/favicon/footer treatment is scoped to `/landing-b`; shared header retains its existing appearance elsewhere.

Validation: production build, unit suite, responsive candidate browser checks, existing quiz/report/timer browser regression. Detailed decisions: `docs/RMNE_CANDIDATE_IMPLEMENTATION.md`.
