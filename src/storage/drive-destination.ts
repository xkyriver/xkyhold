// A repository stored in a Google Drive folder.

import type { Bytes } from '../engine/bytes'
import { NotFoundError } from './destination'
import type { Destination, Dir, StoredObject } from './destination'
import { DRIVE_FOLDER_MIME, DriveError, uploadResumable } from './drive'
import type { Drive, DriveFile } from './drive'

/** The app's folder in the user's Drive; repositories are its sub-folders. */
export const APP_FOLDER = 'XkyHold'

/** Above this size an upload is resumable; below, a single request. */
const SMALL_UPLOAD = 4 * 1024 * 1024

export type TokenSource = () => Promise<string>

const SUBFOLDERS: Exclude<Dir, ''>[] = ['packs', 'index', 'snapshots', 'locks']
const RETRY_DELAYS_MS = [500, 1500, 4000]

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Rate limits, server errors and dropped connections are worth retrying. */
const isTransient = (err: unknown) => (err instanceof DriveError && err.transient) || err instanceof TypeError

export class DriveDestination implements Destination {
  private readonly folders = new Map<Dir, Promise<string>>()
  /** name -> file id, per folder, filled on first use. */
  private readonly listings = new Map<Dir, Promise<Map<string, DriveFile>>>()
  /**
   * What this session wrote and trashed, per folder. Drive's listings lag
   * behind writes for a moment, so a fresh listing can miss a file written
   * a second ago or still show one just trashed. Without this, a lock could
   * not be released (it is not "there") and a released one would still
   * look taken, which made tidying up old backups give way to itself.
   * A written file that a listing misses is asked about by id: it may be
   * lag, or someone may have removed it in Drive.
   */
  private readonly written = new Map<Dir, Map<string, DriveFile>>()
  private readonly trashed = new Map<Dir, Set<string>>()
  /** The repository's sub-folders that already exist, from one listing. */
  private existing: Promise<Map<string, string>> | null = null
  /** Waits between retries; replaced in tests. */
  wait = sleep

  constructor(
    private readonly drive: Drive,
    private readonly token: TokenSource,
    private readonly repoFolder: string,
  ) {
    this.folders.set('', Promise.resolve(repoFolder))
  }

  /**
   * The repositories in the user's Drive, by folder name: the folders under
   * XkyHold/ that hold a `config` (docs/FORMAT.md, section 3). An empty
   * folder is not a backup.
   */
  static async listRepositories(drive: Drive, token: TokenSource): Promise<{ id: string; name: string }[]> {
    const t = await token()
    const app = await drive.findFolder(t, APP_FOLDER)
    if (!app) return []
    const folders = (await drive.listChildren(t, app)).filter((f) => f.mimeType === DRIVE_FOLDER_MIME)
    const withConfig = await Promise.all(folders.map(async (f) => ((await drive.findChild(t, f.id, 'config')) ? f : null)))
    return withConfig.filter((f): f is DriveFile => f !== null).map(({ id, name }) => ({ id, name }))
  }

  /**
   * The repository folder called `name`. With `create`, it is made if
   * missing (creating a backup); without, a missing folder gives null
   * (the backup was deleted in Drive).
   */
  static async forName(drive: Drive, token: TokenSource, name: string, create = false): Promise<DriveDestination | null> {
    const t = await token()
    const app = create ? await drive.ensureFolder(t, APP_FOLDER) : await drive.findFolder(t, APP_FOLDER)
    if (!app) return null
    const folder = create ? await drive.ensureFolder(t, name, app) : await drive.findFolder(t, name, app)
    return folder ? new DriveDestination(drive, token, folder) : null
  }

  /** Repeats `work` a few times when Drive is briefly unavailable. */
  private async retry<T>(work: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await work()
      } catch (err) {
        if (signal?.aborted || !isTransient(err) || attempt >= RETRY_DELAYS_MS.length) throw err
        await this.wait(RETRY_DELAYS_MS[attempt])
      }
    }
  }

  private subfolders(): Promise<Map<string, string>> {
    if (!this.existing) {
      this.existing = this.retry(async () => {
        const children = await this.drive.listChildren(await this.token(), this.repoFolder)
        return new Map(children.filter((f) => f.mimeType === DRIVE_FOLDER_MIME).map((f) => [f.name, f.id]))
      })
      this.existing.catch(() => (this.existing = null))
    }
    return this.existing
  }

  private folder(dir: Dir): Promise<string> {
    let id = this.folders.get(dir)
    if (!id) {
      id = this.subfolders().then(
        async (existing) =>
          existing.get(dir) ?? this.retry(async () => this.drive.createFolder(await this.token(), dir, this.repoFolder)),
      )
      this.folders.set(dir, id)
      id.catch(() => this.folders.delete(dir))
    }
    return id
  }

  /**
   * Resolves every folder and listing at once, so that the first backup or
   * restore does not pay for them one request at a time.
   */
  async warm(): Promise<void> {
    await Promise.all(SUBFOLDERS.filter((d) => d !== 'locks').map((dir) => this.listing(dir)))
  }

  private listing(dir: Dir, fresh = false): Promise<Map<string, DriveFile>> {
    let listing = this.listings.get(dir)
    if (!listing) {
      listing = (async () => {
        const created = !fresh && !(await this.subfolders()).has(dir) && dir !== ''
        const folder = await this.folder(dir)
        // A folder this session just created is known to be empty.
        const files = created ? [] : await this.retry(async () => this.drive.listChildren(await this.token(), folder))
        const map = new Map<string, DriveFile>()
        // Drive allows duplicate names; any one will do (see FORMAT.md, 3).
        const gone = this.trashed.get(dir)
        for (const file of files) if (file.mimeType !== DRIVE_FOLDER_MIME && !gone?.has(file.name)) map.set(file.name, file)
        const written = this.written.get(dir)
        for (const [name, file] of [...(written ?? [])]) {
          if (map.has(name) || (await this.retry(async () => this.drive.exists(await this.token(), file.id)))) continue
          if (written!.get(name) === file) written!.delete(name)
        }
        for (const [name, file] of written ?? []) if (!map.has(name)) map.set(name, file)
        return map
      })()
      this.listings.set(dir, listing)
      listing.catch(() => this.listings.delete(dir))
    }
    return listing
  }

  async put(dir: Dir, name: string, data: Uint8Array, signal?: AbortSignal): Promise<void> {
    const listing = await this.listing(dir)
    const existing = listing.get(name)
    if (existing) {
      // Everything but the root (config) is named after its content or a
      // random id and never changes: if it is there, it is already right.
      if (dir === '') {
        await this.retry(async () => this.drive.replaceContent(await this.token(), existing.id, data, signal), signal)
      }
      return
    }
    const folder = await this.folder(dir)
    let file: DriveFile
    if (data.length <= SMALL_UPLOAD) {
      file = await this.retry(async () => this.drive.uploadSmall(await this.token(), name, folder, data, signal), signal)
    } else {
      const session = await this.retry(async () => this.drive.startUpload(await this.token(), name, folder, data.length), signal)
      const blob = new Blob([data as Bytes])
      // First attempt starts at zero; a retry asks the server where it stopped.
      let fresh = true
      file = await this.retry(async () => {
        const options = { signal, fresh }
        fresh = false
        return uploadResumable(this.drive, session, blob, options)
      }, signal)
    }
    const stored = { id: file.id, name, size: String(data.length) }
    listing.set(name, stored)
    if (!this.written.has(dir)) this.written.set(dir, new Map())
    this.written.get(dir)!.set(name, stored)
    this.trashed.get(dir)?.delete(name)
  }

  async get(dir: Dir, name: string, range?: { offset: number; length: number }): Promise<Bytes> {
    const file = (await this.listing(dir)).get(name)
    if (!file) throw new NotFoundError(dir, name)
    return this.retry(async () => this.drive.download(await this.token(), file.id, range))
  }

  async list(dir: Dir, fresh = false): Promise<StoredObject[]> {
    // Another device may have written here since this session last looked.
    if (fresh) this.listings.delete(dir)
    return [...(await this.listing(dir, fresh)).values()].map((f) => ({
      name: f.name,
      size: Number(f.size ?? 0),
      sha256: f.sha256Checksum,
    }))
  }

  async trash(dir: Dir, name: string): Promise<void> {
    const listing = await this.listing(dir)
    const file = listing.get(name)
    if (!file) throw new NotFoundError(dir, name)
    await this.retry(async () => this.drive.trashFile(await this.token(), file.id))
    listing.delete(name)
    this.written.get(dir)?.delete(name)
    if (!this.trashed.has(dir)) this.trashed.set(dir, new Set())
    this.trashed.get(dir)!.add(name)
  }
}
