// The app's state and the actions the screens call. Screens never touch
// the engine or Google Drive directly.

import { AuthError, googleAuth } from '../auth/google'
import type { Token } from '../auth/google'
import { EngineClient, workerTransport } from '../engine/client'
import type { Credential, RepoKeys } from '../engine/crypto'
import { EngineError } from '../engine/errors'
import type { Progress, RestoreCounts } from '../engine/host'
import type { Snapshot, TreeEntry } from '../engine/repo'
import { checkPermission, listFolders, pickRestoreFolder, requestPermission } from '../fs/folders'
import type { SavedFolder } from '../fs/folders'
import type { PermissionState } from '../fs/handles'
import { detectCapabilities } from '../lib/capabilities'
import { noteProblem } from '../lib/report'
import { pretendOffset, setClockOffset } from '../lib/clock'
import { formatBytes } from '../lib/format'
import { t } from '../lib/i18n.svelte'
import { DEFAULT_KEEP_MONTHS, DEFAULT_REMINDER_DAYS } from '../lib/reminder'
import { forgetNotices, markReturning } from '../lib/returning'
import { backupRoots } from './roots'
import { afterBackup, afterCheck, needsRepair } from './damage'
import type { Damage } from './damage'
import { clearStore, settings } from './db'
import { deviceName } from './device'

export type View = 'home' | 'restore' | 'settings'
/** The parts of Settings with a page of their own. */
export type Page = 'folders' | 'drive' | 'password' | 'remove' | 'about'
export type JobKind = 'backup' | 'restore' | 'check'

export interface Job {
  kind: JobKind
  files: number
  bytes: number
  current: string
  /** Old backups are being removed after a backup. */
  cleaning?: boolean
  /** Lost data is being taken care of before a backup. */
  repairing?: boolean
  /** Older backups are being looked over after a repair. */
  checking?: boolean
}

/** What is known about the latest backup without asking Google Drive. */
export interface LastBackup {
  time: string
  files: number
  bytes: number
  skipped: number
}

/** Choices the user makes in Settings, kept on this device. */
interface Preferences {
  remindDays: number
  keepMonths: number
}

export interface FolderStatus {
  folder: SavedFolder
  permission: PermissionState
}

/** What is remembered on this device. The keys cannot be exported. */
interface SavedSetup {
  repoName: string
  account: string | null
  keys: RepoKeys
  /** A format 2 backup, made by XkyHold-lx: restore only here. */
  readOnly?: boolean
}

/** Development only: `?restore-only` shows the app as a browser without folder access sees it. */
const pretendRestoreOnly = import.meta.env.DEV && new URLSearchParams(location.search).has('restore-only')

export const caps = pretendRestoreOnly
  ? detectCapabilities({ isSecureContext, crypto, indexedDB, Worker })
  : detectCapabilities()

export const app = $state({
  /** False until the saved setup has been read. */
  ready: false,
  view: 'home' as View,
  /** The page open inside Settings; null for its list. */
  page: null as Page | null,
  /** A backup is set up on this device. */
  configured: false,
  repoName: '',
  account: null as string | null,
  /** There is a usable Google session. */
  connected: false,
  /** The backup in Drive is open and its history loaded. */
  loaded: false,
  opening: false,
  snapshots: [] as Snapshot[],
  /** The latest backup as last seen on this device; known before connecting. */
  lastBackup: null as LastBackup | null,
  /** Backups a check found damaged; the next backup repairs what it can. */
  damage: {} as Damage,
  folders: [] as FolderStatus[],
  job: null as Job | null,
  /** Remind to back up after this many days; 0 never reminds. */
  remindDays: DEFAULT_REMINDER_DAYS,
  /** Remove backups older than this many months; 0 keeps them all. */
  keepMonths: DEFAULT_KEEP_MONTHS,
  /** The user said "not now" to the reminder during this visit. */
  reminderDismissed: false,
  notice: null as string | null,
  error: null as string | null,
  /** "Report a problem" is open. */
  reporting: false,
  /** What's new is open: what was not seen yet (from the notice), or all of it. */
  newsOpen: null as 'unseen' | 'all' | null,
  /**
   * The backup was made by XkyHold-lx (format 2): XkyHold restores from it
   * but does not back up into it or remove old backups
   * (docs/FORMAT-v2.md, section 8).
   */
  readOnly: false,
  /** The backup set up here is no longer in Google Drive: it was deleted there. */
  missing: false,
  /** The set-up wizard is waiting on Google or the engine: the account must not change now. */
  settingUp: false,
  /**
   * Signed in to another account to move to, and no backup there is open
   * yet. Until then the account and the backup in use stay set up here.
   */
  switching: null as { account: string | null } | null,
})

/** Backups can be made here: a browser with folder access, and a backup XkyHold writes. */
export const canBackUp = (): boolean => caps.folderAccess && !app.readOnly

/** The backup engine, in its own thread so the page never freezes. */
const engineWorker = new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' })
const engine = new EngineClient(workerTransport(engineWorker))

/** Development only: `?pretend-now=2026-01-10` moves the clock of the page and the engine. */
if (import.meta.env.DEV) {
  const offset = pretendOffset(location.search)
  setClockOffset(offset)
  engineWorker.postMessage({ type: 'clock', offset })
}
let keys: RepoKeys | null = null
let abort: AbortController | null = null

/** Takes the history from the engine and remembers its latest entry. */
function setSnapshots(snapshots: Snapshot[]): void {
  app.snapshots = snapshots
  const last = snapshots.at(-1)
  app.lastBackup = last ? { time: last.time, ...last.stats } : null
  void settings.set('lastBackup', $state.snapshot(app.lastBackup)).catch(console.error)
}

async function setDamage(damage: Damage): Promise<void> {
  app.damage = damage
  await settings.set('damage', damage).catch(console.error)
}

/** Gives the engine the current Google token, or tells it there is none. */
function shareToken(): void {
  const current = googleAuth.current()
  engine.setToken(current?.accessToken ?? null)
  app.connected = current !== null
}

// --- Errors ---------------------------------------------------------------

const sessionExpired = (err: unknown) => err instanceof AuthError || (err instanceof EngineError && err.kind === 'session')

/** A sentence for the user. The raw error goes to the console. */
export function explain(err: unknown): string {
  console.error(err)
  noteProblem(err)
  if (err instanceof AuthError) return t('Your Google session expired. Sign in again to continue: nothing already sent is lost.')
  if (!(err instanceof EngineError)) return t('Something went wrong. Please try again.')
  switch (err.kind) {
    case 'wrong-key':
      return t('That is not the right password or recovery key.')
    case 'session':
      return t('Your Google session expired. Sign in again to continue: nothing already sent is lost.')
    case 'format':
      return t('This is not an XkyHold backup, or it was made by a newer version.')
    case 'exists':
      return t('A backup with this name already exists. Choose another name.')
    case 'damaged':
      return t('Part of this backup is damaged or missing in Google Drive.')
    case 'read':
      return t('A folder could not be read. Check that it still exists.')
    case 'space':
      return t('There is not enough free space on this device for the .zip file.')
    case 'busy':
      return t('Another device is using this backup right now. Try again in a few minutes.')
    case 'missing':
      return t('This backup is no longer in your Google Drive. It may have been deleted there.')
    case 'read-only':
      return t('This backup was made by the app for Windows or Linux (XkyHold-wd or XkyHold-lx). You can restore from it here, but not add to it.')
    case 'refused':
      return t('Google Drive refused the request. Your Drive may be full.')
    case 'network':
      return t('Could not reach Google Drive. Check your connection and try again.')
    case 'aborted':
      return t('Stopped.')
    default:
      return t('Something went wrong. Please try again.')
  }
}

function noteSession(err: unknown): void {
  if (!sessionExpired(err)) return
  googleAuth.invalidate()
  shareToken()
}

/**
 * True when `err` means the Google session ran out. The session is then
 * forgotten, so the next sign-in asks Google again. Screens use this to
 * offer "Sign in again" next to the message.
 */
export function lostSession(err: unknown): boolean {
  noteSession(err)
  return sessionExpired(err)
}

// --- Google session -------------------------------------------------------

async function whoAmI(): Promise<string | null> {
  const current = googleAuth.current()
  if (!current) return null
  const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', {
    headers: { Authorization: `Bearer ${current.accessToken}` },
  })
  if (!res.ok) return null
  return (await res.json()).user?.emailAddress ?? null
}

/** Signed in, but not to the account that holds this device's backup. */
class OtherAccountError extends Error {}

/** Opens Google's window. Must be called from a click. */
export async function signIn(): Promise<boolean> {
  return googleWindow(async () => {
    if (app.switching) {
      await googleAuth.signIn(app.switching.account ?? undefined, { keep: false })
      shareToken()
      app.switching = { account: (await whoAmI()) ?? app.switching.account }
      return
    }
    const before = googleAuth.current()
    await googleAuth.signIn(app.account ?? undefined, { keep: false })
    const who = await whoAmI()
    // With another account the backup would seem to be gone.
    if (app.configured && app.account && who && who !== app.account) {
      googleAuth.restore(before)
      throw new OtherAccountError(`Signed in to another account`)
    }
    googleAuth.keep()
    shareToken()
    app.account = who ?? app.account
    if (app.configured) await openBackup()
  })
}

/** The session to go back to if the account does not change after all. */
let previous: Token | null = null

/**
 * Signs in to the account to move to. The account and the backup in use
 * stay as they are until a backup there is created or opened (`remember`).
 * Must be called from a click.
 */
export async function switchAccount(): Promise<boolean> {
  return googleWindow(async () => {
    const before = googleAuth.current()
    await googleAuth.signIn(undefined, { chooseAccount: true, keep: false })
    if (!app.switching) previous = before
    app.switching = { account: null }
    shareToken()
    app.switching = { account: await whoAmI() }
  })
}

/** Stays with the account and the backup in use. */
export function cancelSwitch(): void {
  app.error = null
  if (!app.switching) return
  app.switching = null
  googleAuth.restore(previous)
  previous = null
  shareToken()
}

/**
 * During set-up: lets someone who signed in with the wrong account pick
 * another one. Nothing is revoked at Google. Must be called from a click.
 */
export async function useAnotherAccount(): Promise<boolean> {
  return googleWindow(async () => {
    await googleAuth.signIn(undefined, { chooseAccount: true })
    shareToken()
    app.account = await whoAmI()
  })
}

/** Finds out which account a token kept from earlier in this tab belongs to. */
export async function knowAccount(): Promise<void> {
  if (app.connected && !app.account) app.account = await whoAmI().catch(() => null)
}

async function googleWindow(work: () => Promise<void>): Promise<boolean> {
  app.error = null
  try {
    await work()
    return true
  } catch (err) {
    if (err instanceof AuthError && err.code === 'cancelled') return false
    if (err instanceof OtherAccountError) {
      app.error = t('Your backup is in the Google account {account}, and you signed in with another one. Sign in with that account, or choose “Change account…” at the top.', { account: app.account ?? '' })
      return false
    }
    app.error =
      err instanceof AuthError && err.code === 'interaction_required'
        ? t('Your browser blocked the Google window. Allow pop-ups for this site and try again.')
        : t('Could not sign in to Google. Please try again.')
    console.error(err)
    return false
  }
}

// --- Start-up -------------------------------------------------------------

export async function start(): Promise<void> {
  try {
    const saved = await settings.get<SavedSetup>('setup')
    if (saved) {
      keys = saved.keys
      app.repoName = saved.repoName
      app.account = saved.account
      app.readOnly = saved.readOnly ?? false
      app.configured = true
    }
    markReturning(!!saved)
    app.lastBackup = (await settings.get<LastBackup>('lastBackup')) ?? null
    app.damage = (await settings.get<Damage>('damage')) ?? {}
    const prefs = await settings.get<Preferences>('preferences')
    if (prefs) {
      app.remindDays = prefs.remindDays
      app.keepMonths = prefs.keepMonths
    }
    shareToken()
    await refreshFolders()
    void removeTemporaryZips()
  } catch (err) {
    console.error(err)
  }
  app.ready = true
  if (app.configured && app.connected) void openBackup()
}

export async function refreshFolders(): Promise<void> {
  if (!caps.folderAccess) return
  const out: FolderStatus[] = []
  for (const folder of await listFolders()) out.push({ folder, permission: await checkPermission(folder) })
  app.folders = out
}

/** Asks again for folders that lost their permission. From a click. */
export async function allowFolders(): Promise<void> {
  for (const status of app.folders) {
    if (status.permission !== 'granted') await requestPermission(status.folder)
  }
  await refreshFolders()
}

// --- Setting up (used by the wizard) --------------------------------------

export const listBackups = () => engine.call('listBackups', undefined)

async function remember(repoName: string, repoKeys: RepoKeys, snapshots: Snapshot[], readOnly = false): Promise<void> {
  const moved = app.switching
  await settings.set('setup', {
    repoName,
    account: moved ? moved.account : app.account,
    keys: repoKeys,
    readOnly,
  } satisfies SavedSetup)
  keys = repoKeys
  app.readOnly = readOnly
  if (moved) {
    // Only now has the account changed.
    googleAuth.keep()
    previous = null
    Object.assign(app, { account: moved.account, switching: null, missing: false, notice: null, error: null })
    await setDamage({})
  }
  app.repoName = repoName
  setSnapshots(snapshots)
  app.configured = true
  markReturning(true)
  app.loaded = true
}

/** Creates a new backup in Drive. Returns the recovery key, shown once. */
export async function createBackup(repoName: string, password: string): Promise<string> {
  const created = await engine.call('create', { repoName, password })
  await remember(repoName, created.keys, [])
  return created.recoveryKey
}

/** Connects this device to a backup that already exists in Drive. */
export async function connectBackup(repoName: string, credential: Credential): Promise<void> {
  const connected = await engine.call('connect', { repoName, credential })
  await remember(repoName, connected.keys, connected.snapshots, connected.format !== 1)
}

async function openBackup(): Promise<void> {
  if (!keys || app.opening || app.loaded) return
  app.opening = true
  app.missing = false
  app.error = null
  try {
    const opened = await engine.call('open', { repoName: app.repoName, keys })
    app.readOnly = opened.format !== 1
    setSnapshots(opened.snapshots)
    app.loaded = true
  } catch (err) {
    noteSession(err)
    // Not a message to dismiss: every screen says it until another is chosen.
    app.missing = err instanceof EngineError && err.kind === 'missing'
    const message = explain(err)
    if (!app.missing) app.error = message
  } finally {
    app.opening = false
  }
}

export const retryOpen = () => openBackup()

/**
 * Stops using the backup set up on this device (for example because it was
 * deleted in Drive), so another one can be chosen or created. The chosen
 * folders, the settings and the Google sign-in stay. Nothing in Drive is
 * touched.
 */
export async function forgetBackup(): Promise<void> {
  stopJob()
  await engine.call('close', undefined)
  await settings.delete('setup')
  await settings.delete('lastBackup')
  await settings.delete('damage')
  markReturning(false)
  keys = null
  Object.assign(app, {
    view: 'home',
    configured: false,
    repoName: '',
    loaded: false,
    snapshots: [],
    lastBackup: null,
    damage: {},
    readOnly: false,
    missing: false,
    notice: null,
    error: null,
  })
}

// --- Jobs -----------------------------------------------------------------

async function runJob(kind: JobKind, work: (job: { signal: AbortSignal; onProgress: (p: Progress) => void }) => Promise<void>) {
  if (app.job || !app.loaded) return
  app.job = { kind, files: 0, bytes: 0, current: '' }
  app.notice = null
  app.error = null
  abort = new AbortController()
  try {
    await work({ signal: abort.signal, onProgress: (p) => (app.job = { kind, ...p }) })
  } catch (err) {
    noteSession(err)
    app.error = explain(err)
  } finally {
    app.job = null
    abort = null
  }
}

export const stopJob = () => abort?.abort()

/** Backs up now. From a click: it may need to open Google's window first. */
export async function backupNow(): Promise<void> {
  if (app.job) return
  // The session can expire while the backup stays open (after an hour, or
  // halfway through a long backup): sign in again first, from this click.
  if (!app.connected && !(await signIn())) return
  if (!app.loaded) {
    await openBackup()
    if (!app.loaded) return
  }
  await refreshFolders()
  if (app.folders.length === 0) {
    app.error = t('Choose at least one folder to save, in Settings.')
    return
  }
  if (app.folders.some((f) => f.permission !== 'granted')) {
    app.error = t('XkyHold needs your permission to read your folders again.')
    return
  }
  const roots = backupRoots(app.folders.map((f) => f.folder))
  await runJob('backup', async (job) => {
    const device = await deviceName(settings, app.repoName)
    const checkFailed = needsRepair(app.damage)
    const onProgress = (p: Progress) => {
      // Remembered until a backup finishes: if this one is stopped after the
      // repair, the next still has to say which older backups are incomplete.
      const latest = app.snapshots.at(-1)
      if (p.repairing && latest) void setDamage(afterCheck($state.snapshot(app.damage) as Damage, latest.id, false))
      job.onProgress(p)
    }
    const done = await engine.call('backup', { roots, device, keepMonths: app.keepMonths, checkFailed }, { ...job, onProgress })
    const { snapshot } = done
    setSnapshots(done.snapshots)
    const damage = $state.snapshot(app.damage) as Damage
    await setDamage(afterBackup(damage, done.snapshots.map((s) => s.id), done.incomplete))
    const holes = done.incomplete?.length ?? 0
    app.notice = [
      snapshot.stats.files === 1
        ? t('Backup complete: 1 file, {sent} sent to Google Drive.', { sent: formatBytes(done.sentBytes) })
        : t('Backup complete: {files} files, {sent} sent to Google Drive.', {
            files: snapshot.stats.files.toLocaleString(),
            sent: formatBytes(done.sentBytes),
          }),
      snapshot.stats.skipped ? t('{n} could not be read.', { n: snapshot.stats.skipped }) : '',
      done.repaired
        ? t('Some data was lost from Google Drive. Your new backup has everything it needs.')
        : checkFailed && done.incomplete && !holes
          ? t('Check your backups again to make sure that nothing is missing.')
          : '',
      holes === 1
        ? t('1 older backup is incomplete: this computer no longer has some of its files.')
        : holes
          ? t('{n} older backups are incomplete: this computer no longer has some of their files.', { n: holes })
          : '',
      done.removed === 1
        ? t('1 old backup removed.')
        : done.removed
          ? t('{n} old backups removed.', { n: done.removed })
          : '',
    ]
      .filter(Boolean)
      .join(' ')
  })
}

export const loadTree = (tree: string): Promise<TreeEntry[]> => engine.call('loadTree', { tree })

/** Asks where to restore to, then restores. Must be called from a click. */
export async function restoreToFolder(entries: TreeEntry[]): Promise<void> {
  let folder: unknown
  try {
    folder = await pickRestoreFolder()
  } catch (err) {
    console.error(err)
    app.error = t('That folder cannot be used. Choose another one, such as a folder inside Documents.')
    return
  }
  if (!folder) return
  const plain = $state.snapshot(entries) as TreeEntry[]
  await runJob('restore', async (job) => {
    const done = await engine.call('restore', { entries: plain, folder }, job)
    const size = formatBytes(done.bytes)
    app.notice = withSkipped(
      done.files === 1
        ? t('Restored 1 file ({size}).', { size })
        : t('Restored {files} files ({size}).', { files: done.files.toLocaleString(), size }),
      done,
    )
  })
}

/**
 * Adds what a browser could not restore from a backup made by XkyHold-lx
 * (docs/FORMAT-v2.md, section 8), so that nothing is left out silently.
 */
function withSkipped(text: string, done: RestoreCounts): string {
  const parts = [text]
  if (done.links > 0) {
    parts.push(t('{n} symbolic links were not restored: a browser cannot create them. Download as .zip to keep them.', { n: done.links }))
  }
  if (done.linksKept > 0) parts.push(t('{n} symbolic links are in the .zip as links.', { n: done.linksKept }))
  if (done.unknown > 0) parts.push(t('{n} items of a kind this version does not know were not restored.', { n: done.unknown }))
  if (done.renamed > 0) {
    parts.push(t('{n} items got a changed name, because their names look the same here.', { n: done.renamed }))
  }
  return parts.join(' ')
}

const ZIP_PREFIX = 'restore-'

/** Removes temporary archives left in the browser's private storage. */
async function removeTemporaryZips(): Promise<void> {
  try {
    const root = await navigator.storage.getDirectory()
    const names: string[] = []
    for await (const name of (root as unknown as { keys(): AsyncIterable<string> }).keys()) names.push(name)
    for (const name of names) if (name.startsWith(ZIP_PREFIX)) await root.removeEntry(name).catch(() => {})
  } catch {
    // no private storage in this browser: nothing was left there
  }
}

/** Restores the chosen entries into a ZIP archive and downloads it. */
export async function restoreAsZip(entries: TreeEntry[]): Promise<void> {
  const plain = $state.snapshot(entries) as TreeEntry[]
  await runJob('restore', async (job) => {
    await removeTemporaryZips()
    const done = await engine.call('restoreZip', { entries: plain }, job)
    const archive = done.blob ?? (await (await (await navigator.storage.getDirectory()).getFileHandle(done.file!)).getFile())
    const url = URL.createObjectURL(archive)
    const link = document.createElement('a')
    link.href = url
    link.download = `XkyHold ${new Date().toISOString().slice(0, 10)}.zip`
    link.click()
    // The browser needs the URL until it has taken the file; a minute is ample.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    const size = formatBytes(done.bytes)
    app.notice = withSkipped(
      done.files === 1
        ? t('1 file ({size}) is in a .zip file in your downloads.', { size })
        : t('{files} files ({size}) are in a .zip file in your downloads.', { files: done.files.toLocaleString(), size }),
      done,
    )
  })
}

/** Downloads and verifies every file of a backup without writing anything. */
export async function checkSnapshot(snapshot: Snapshot): Promise<void> {
  const entries: TreeEntry[] = snapshot.roots.map((r) => ({ name: r.name, type: 'dir', subtree: r.tree }))
  await runJob('check', async (job) => {
    let done: RestoreCounts
    try {
      done = await engine.call('check', { entries }, job)
    } catch (err) {
      if (!(err instanceof EngineError && err.kind === 'damaged') || !canBackUp()) throw err
      console.error(err)
      await setDamage(afterCheck($state.snapshot(app.damage) as Damage, snapshot.id, false))
      app.error =
        app.damage[snapshot.id] === 'lost'
          ? t('This older backup is incomplete: some of its data was lost from Google Drive, and this computer no longer has it.')
          : t('Part of this backup is damaged or missing in Google Drive. Make a new backup now: it sends again everything this computer still has.')
      return
    }
    await setDamage(afterCheck($state.snapshot(app.damage) as Damage, snapshot.id, true))
    const size = formatBytes(done.bytes)
    app.notice =
      done.files === 1
        ? t('Checked 1 file ({size}): it is intact.', { size })
        : t('Checked {files} files ({size}): every one is intact.', { files: done.files.toLocaleString(), size })
  })
}

// --- Settings -------------------------------------------------------------

export async function savePreferences(change: Partial<Preferences>): Promise<void> {
  Object.assign(app, change)
  await settings.set('preferences', { remindDays: app.remindDays, keepMonths: app.keepMonths } satisfies Preferences)
}

export const changePassword = (credential: Credential, newPassword: string): Promise<void> =>
  engine.call('changePassword', { repoName: app.repoName, credential, newPassword })

/** Signs out of Google on this device. The backup stays set up. */
export async function disconnect(): Promise<void> {
  googleAuth.signOut()
  shareToken()
  await engine.call('close', undefined)
  app.loaded = false
}

/** Removes everything XkyHold keeps in this browser. Drive is untouched. */
export async function forgetDevice(): Promise<void> {
  stopJob()
  googleAuth.signOut()
  shareToken()
  await engine.call('close', undefined)
  await clearStore('settings')
  await clearStore('folders')
  markReturning(false)
  forgetNotices()
  await removeTemporaryZips()
  keys = null
  Object.assign(app, {
    view: 'home',
    configured: false,
    repoName: '',
    account: null,
    connected: false,
    loaded: false,
    snapshots: [],
    lastBackup: null,
    damage: {},
    folders: [],
    remindDays: DEFAULT_REMINDER_DAYS,
    keepMonths: DEFAULT_KEEP_MONTHS,
    reminderDismissed: false,
    notice: null,
    error: null,
    missing: false,
  })
}

export function defaultBackupName(): string {
  const platform = (navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform
  return platform ? t('{platform} computer', { platform }) : t('My computer')
}
