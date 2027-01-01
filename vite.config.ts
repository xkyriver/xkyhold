import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

// What this build is, so an open tab can tell that a newer one was
// deployed (docs/UPDATES.md in xkyhold-lx, section 3). The commit when
// there is one; otherwise the build time.
function buildId(): string {
  try {
    return execSync('git rev-parse --short=12 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return `t${Date.now()}`
  }
}
const BUILD = buildId()

/** When this version came out, DD/MM/YYYY: its line in CHANGELOG.md. */
const changelog = readFileSync(new URL('./CHANGELOG.md', import.meta.url), 'utf8')
const released = new RegExp(`^## ${pkg.version.replaceAll('.', '\\.')} \\((\\d{4})-(\\d\\d)-(\\d\\d)\\)$`, 'm').exec(changelog)

/** Writes /version.json next to the pages (served with no-store). */
function versionFile(): Plugin {
  return {
    name: 'xkyhold-version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: pkg.version, build: BUILD }) + '\n',
      })
    },
  }
}

/** Who is responsible for the data, on the privacy pages: XKYHOLD_CONTROLLER in .env.local, never in the repository. */
function controller(name: string): Plugin {
  return {
    name: 'xkyhold-controller',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('%CONTROLLER%', () => name.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)),
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [svelte(), versionFile(), controller(loadEnv(mode, process.cwd(), 'XKYHOLD_').XKYHOLD_CONTROLLER?.trim() || 'xkyriver')],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_DATE__: JSON.stringify(released ? `${released[3]}/${released[2]}/${released[1]}` : ''),
    __APP_BUILD__: JSON.stringify(BUILD),
  },
  // The OAuth client only accepts registered origins, so the dev port is fixed.
  server: { port: 5173, strictPort: true },
  // The landing page in English (/) and Portuguese (/pt/), the Linux and
  // Windows apps' pages, privacy and terms (each with its /pt/ twin), and the
  // app itself (/app/).
  build: {
    // Not "assets": up to 1.2.6 browsers were told to keep those files for a
    // year, wrong answers included. A new address leaves them all behind.
    assetsDir: 'static',
    rollupOptions: {
      input: {
        landing: 'index.html',
        'landing-pt': 'pt/index.html',
        linux: 'linux/index.html',
        'linux-pt': 'pt/linux/index.html',
        windows: 'windows/index.html',
        'windows-pt': 'pt/windows/index.html',
        privacy: 'privacy/index.html',
        'privacy-pt': 'pt/privacy/index.html',
        terms: 'terms/index.html',
        'terms-pt': 'pt/terms/index.html',
        app: 'app/index.html',
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
}))
