// Runs before a deploy: the version in package.json has to be higher than the
// one on the site, or people cannot tell whether theirs is the latest.
// `npm version patch --no-git-tag-version` (or minor) raises it.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const SITE = 'https://xkyhold.xkyriver.com/version.json'

/** Is `a` a higher version than `b`? Both are x.y.z. */
export function higher(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const res = await fetch(SITE, { cache: 'no-store' })
  if (!res.ok) throw new Error(`${SITE} answered ${res.status}`)
  const live = (await res.json()).version
  if (!higher(version, live)) {
    console.error(`The site already has version ${live}, and package.json says ${version}.`)
    console.error('Raise it before deploying: npm version patch --no-git-tag-version')
    process.exit(1)
  }
  console.log(`Deploying ${version} over ${live}.`)
}
