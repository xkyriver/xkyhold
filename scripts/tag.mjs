// Runs after a successful deploy: marks the published commit with its version.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
execFileSync('git', ['tag', '-a', `v${version}`, '-m', `XkyHold ${version}`], { stdio: 'inherit' })
console.log(`Tagged v${version}. Send it to GitHub: git push origin v${version}`)
