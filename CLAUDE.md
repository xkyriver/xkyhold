# XkyHold

Browser-only PWA that backs up local folders, encrypted client-side, to the
user's own Google Drive. Web successor of BackMa. Full plan, architecture and
phases: `docs/PLAN.md`. Opening the app to the public: `docs/LAUNCH.md`. Repository format: `docs/FORMAT.md` — the
engine must match it; change the spec first, then the code.

XkyHold follows the conventions of all XKYRIVER apps: `docs/CONVENTIONS.md` in
the `xkyriver.com` project, next to this one. It is private: without that
folder, this file and `docs/DECISIONS.md` are enough. What is different here,
and why, is in `docs/DECISIONS.md`.

## Principles

- Target users are non-technical. If a feature needs explanation, it is
  probably wrong. Plain verbs, sentence case, no jargon.
- Never act for the user. XkyHold does not start a backup by itself: it
  says when one is due and the user decides. Someone who opened the app to
  restore one file must not find their connection busy.
- No server. Static site only; nothing but the user's browser and Google
  Drive ever sees data, and Drive only sees ciphertext.
- The backup engine is the product. Format changes need a written spec, a
  format version and round-trip tests before they ship.

## Stack

TypeScript, Vite, Svelte 5, Vitest. Engine code runs in a Web Worker
(`src/engine/worker.ts`) and must not depend on the UI; the page reaches it
only through `EngineClient` (`src/state/app.svelte.ts`). Errors cross that
boundary as a `kind` string (`src/engine/errors.ts`). Storage sits behind a `Destination` interface;
tests use an in-memory fake, never real Google Drive.

## Development

`npm run dev` must stay on port 5173 (the only local origin the Google
client accepts). Pages: the landing page at `/` (English) and `/pt/`
(Portuguese), plain HTML with `src/landing/`; the app at `/app/`
(`app/index.html`). Keep both landing pages saying the same thing. Add
`?restore-only` to `/app/` to see the app as a browser without folder
access sees it.

Every deploy has a higher version than the one on the site: raise it with
`npm version patch --no-git-tag-version` (or `minor`) and commit it. `npm run
deploy` refuses otherwise. The owner deploys.

## Conventions

- Code, comments, commit messages, technical docs: English.
- UI strings: English source, pt-PT translation. Portuguese addresses the
  user as "tu", like the other XKYRIVER apps; never "você" or "o seu".
- Errors shown to users are actionable sentences; raw errors go to the log.
- Keep dependencies few and small.
