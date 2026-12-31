# Decisions

XkyHold follows the XKYRIVER conventions (`docs/CONVENTIONS.md` in the
`xkyriver.com` project). This file has what differs, and why. How the app was
built and decided is in `docs/PLAN.md` (Portuguese).

| Date | Decision | Why |
| --- | --- | --- |
| 31/12/2026 | The manifest `id` stays `/`, not `/app/` | It was published that way. Changing it would make installed copies a different app |
| 31/12/2026 | The main buttons of the landing page are "Start in your browser", "Download for Windows" and "Download for Linux"; "Open the app" is at the top and at the bottom | There are three ways to use XkyHold, and the visitor chooses one |
| 31/12/2026 | The landing page shows the app as a drawing in HTML, with made-up data, not as screenshots | It stays sharp and small, and has nothing to redo when the app changes |
| 31/12/2026 | The CSP opens to `accounts.google.com` and `www.googleapis.com`, and `Cross-Origin-Opener-Policy` allows popups | Google sign-in and Google Drive; `public/_headers` says what each is for |
| 31/12/2026 | `form-action 'none'`, stricter than the conventions | No page submits a form |
| 31/12/2026 | Someone with a backup set up in this browser goes from `/` and `/pt/` to the app | They come to use it, not to read about it. Everyone else sees `/pt/` in Portuguese |
| 31/12/2026 | Built files are in `/static/`, not `/assets/` | Up to 1.2.6 browsers kept the files of `/assets/` for a year |
