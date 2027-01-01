// "Report a problem": the report goes by email, sent by the person from
// Gmail or their own mail program. XkyHold has no server to receive it. The details
// never have names or paths of files, the account, the backup's name, or
// anything of the password and keys: errors are listed by kind and time only.

import { AuthError } from '../auth/google'
import { EngineError } from '../engine/errors'

export const SUPPORT = 'support@xkyhold.xkyriver.com'

/** Longer mailto: addresses are cut or refused by some mail programs and systems. */
const MAX_MAILTO = 1900
/** Gmail refuses addresses much longer than this. */
const MAX_GMAIL = 6000
const MAX_PROBLEMS = 10

interface Problem {
  time: string
  kind: string
  times: number
}

/** The errors shown since the page opened, newest last. Kept in memory only. */
let problems: Problem[] = []

/** What kind of error it is, never its text: that may name a file or a folder. */
export function problemKind(err: unknown): string {
  if (err instanceof EngineError) return err.kind
  if (err instanceof AuthError) return `sign-in: ${err.code}`
  const name = err instanceof Error ? err.name : ''
  return /^[A-Za-z]{1,40}$/.test(name) ? name : 'other'
}

export function noteProblem(err: unknown, now = new Date()): void {
  const kind = problemKind(err)
  if (kind === 'aborted') return
  const time = `${now.toISOString().slice(0, 16)}Z`
  const last = problems.at(-1)
  if (last?.kind === kind) problems[problems.length - 1] = { time, kind, times: last.times + 1 }
  else problems = [...problems, { time, kind, times: 1 }].slice(-MAX_PROBLEMS)
}

export const clearProblems = (): void => void (problems = [])

export interface Context {
  version: string
  userAgent: string
  language: string
  /** What this browser can do (lib/capabilities.ts). */
  mode: string
  /** Opened as an installed app, not in a tab. */
  installed: boolean
  online: boolean
  backup: 'none' | 'browser' | 'app'
  connected: boolean
}

/** The technical details, in English whatever the language, exactly as they are sent. */
export function details(c: Context): string {
  return [
    `XkyHold ${c.version}`,
    `Browser: ${c.userAgent.slice(0, 250)}`,
    `Language: ${c.language}`,
    `Features: ${c.mode}`,
    `Installed: ${c.installed ? 'yes' : 'no'}`,
    `Network: ${c.online ? 'online' : 'offline'}`,
    `Backup: ${{ none: 'not set up', browser: 'made in a browser', app: 'made by the app for Windows or Linux' }[c.backup]}`,
    `Google Drive: ${c.connected ? 'connected' : 'not connected'}`,
    problems.length ? 'Recent errors:' : 'Recent errors: none',
    ...problems.map((p) => `- ${p.time} ${p.kind}${p.times > 1 ? ` (${p.times} times)` : ''}`),
  ].join('\n')
}

export const compose = (message: string, technical: string | null): string =>
  technical === null ? message.trim() : `${message.trim()}\n\n---\n${technical}`

/**
 * The address of a new Gmail message with the report, or null when it is too
 * long for one. Google first asks which account to use: Gmail alone would
 * take the one signed in first.
 */
export function gmail(subject: string, body: string): string | null {
  const message = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const url = `https://accounts.google.com/AccountChooser?service=mail&continue=${encodeURIComponent(message)}`
  return url.length <= MAX_GMAIL ? url : null
}

/**
 * The same message on a phone, where Gmail's web page ignores it and shows the
 * inbox (seen on an iPhone, 01/01/2027). On an iPhone it opens Gmail's own app,
 * with an address Google does not document; on Android, mailto: does.
 */
export function gmailApp(subject: string, body: string, device: 'ios' | 'android'): string | null {
  const mail = mailto(subject, body)
  if (!mail || device === 'android') return mail
  const url = `googlegmail:///co?to=${encodeURIComponent(SUPPORT)}&${mail.slice(mail.indexOf('?') + 1)}`
  return url.length <= MAX_MAILTO ? url : null
}

/** The address that opens the mail program, or null when the report is too long for one. */
export function mailto(subject: string, body: string): string | null {
  // Mail programs expect CRLF between lines (RFC 6068).
  const url = `mailto:${SUPPORT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`
  return url.length <= MAX_MAILTO ? url : null
}
