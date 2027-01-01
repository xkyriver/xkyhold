# XkyHold

Simple, encrypted backups of your computer's folders to your own Google
Drive — in the browser, with nothing to install.

XkyHold is the web successor of BackMa (a Windows tray app built on restic
and rclone). It keeps the same goal — a backup tool that needs no
explanation — as a static PWA: files are encrypted in the browser before
they leave the computer, and there is no server.

Live at https://xkyhold.xkyriver.com.

## Status

Working app, being opened to the public. See [docs/PLAN.md](docs/PLAN.md)
(Portuguese) for the architecture and the decisions,
[docs/LAUNCH.md](docs/LAUNCH.md) (Portuguese) for the launch, and
[docs/FORMAT.md](docs/FORMAT.md) for the repository format.

## Pages

- `/` and `/pt/`: the landing page in English and Portuguese
  (`index.html`, `pt/index.html`, `src/landing/`, share images
  `public/og.png` and `public/og-pt.png`). `public/landing-redirect.js`
  sends a browser that already has a backup set up to the app, and a
  device in Portuguese from `/` to `/pt/`.
- `/linux/`, `/windows/`: the desktop apps. `/privacy/`, `/terms/`: the legal
  pages. Each has a Portuguese twin under `/pt/`. `public/_redirects` and
  `public/legal-redirect.js` keep the addresses used up to 1.2.9 working:
  XkyHold-lx and XkyHold-wd open them.
- `/app/`: the app (`app/index.html`).

A new page also goes in `vite.config.ts` and `public/sitemap.xml`
(`src/lib/site.test.ts` checks).

## Browser support

- **Back up and restore:** Chrome, Edge, Brave, Opera on desktop (needs the
  File System Access API).
- **Restore only:** every other modern browser, including mobile.

## Development

```bash
npm install
npm run dev      # local dev server
npm run check    # type check
npm test         # unit tests
npm run build    # production build in dist/
```

Node version is pinned in `.node-version`.

## Versions

Each release raises the version in `package.json` (`npm version minor
--no-git-tag-version` for something new, `patch` for fixes) and has an entry
in `CHANGELOG.md`. What people notice also goes in `src/lib/news.ts`, in both
languages: the app lists it in Settings and says once that there is something
new. `npm run deploy` checks, tests, publishes and marks the commit with
`vX.Y.Z`; sending the tag to GitHub is a separate step.

What differs from the conventions of the XKYRIVER apps, and why, is in
[docs/DECISIONS.md](docs/DECISIONS.md).

## License

XkyHold is free software under the [GNU Affero General Public License,
version 3](LICENSE) (AGPL-3.0-only). If you run a modified version for other
people, for example on your own website, you must offer them its source
code under the same license.

The picture of xkyriver (`public/xkyriver.webp`) is not covered by this
license: all rights reserved.
