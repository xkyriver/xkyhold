// Finding and repairing lost data (docs/FORMAT.md, section 10.5).

import { NotFoundError } from '../storage/destination'
import { sha256Hex } from './bytes'
import { AuthenticationError } from './crypto'
import { MissingBlobError } from './repo'
import type { Repository, Snapshot, TreeEntry } from './repo'

export interface LostPacks {
  /** Named in the index, but not in the destination. */
  missing: string[]
  /** The content does not match the name. */
  damaged: string[]
}

/**
 * Quick check: one fresh listing of the packs, nothing downloaded. The index
 * must be read before, so that a pack another device adds in between is not
 * taken for missing.
 */
export async function findLost(repo: Repository): Promise<LostPacks> {
  const stored = new Map((await repo.dest.list('packs', true)).map((o) => [o.name, o.sha256]))
  const missing: string[] = []
  const damaged: string[] = []
  for (const name of repo.packs().keys()) {
    const sum = stored.get(name)
    if (!stored.has(name)) missing.push(name)
    else if (sum !== undefined && sum !== name) damaged.push(name)
  }
  return { missing, damaged }
}

/**
 * Makes the next backup upload again what was found lost. Without this the
 * index still names the lost data, and a backup would count it as stored.
 * Returns how many packs were taken out. The caller holds the prune lock.
 *
 * Nothing is dropped on the word of one listing: the packs are listed again,
 * a missing one is asked for by name, and a damaged one is downloaded and
 * hashed.
 */
export async function repair(repo: Repository, found: LostPacks, signal?: AbortSignal): Promise<number> {
  const lost = new Set<string>()
  const damaged: string[] = []
  // Drive answers by name from its last listing: look again.
  await repo.dest.list('packs', true)
  for (const name of found.missing) {
    signal?.throwIfAborted()
    try {
      await repo.dest.get('packs', name, { offset: 0, length: 1 })
    } catch (err) {
      if (!(err instanceof NotFoundError)) throw err
      lost.add(name)
    }
  }
  for (const name of found.damaged) {
    signal?.throwIfAborted()
    try {
      if ((await sha256Hex(await repo.dest.get('packs', name))) === name) continue
      damaged.push(name)
    } catch (err) {
      if (!(err instanceof NotFoundError)) throw err
    }
    lost.add(name)
  }
  if (lost.size === 0) return 0
  signal?.throwIfAborted()
  await repo.forgetPacks(lost, signal)
  for (const name of damaged) await repo.dest.trash('packs', name)
  return lost.size
}

/** The ids of the snapshots that need data the index does not have. */
export async function incomplete(repo: Repository, snapshots: Snapshot[], signal?: AbortSignal): Promise<string[]> {
  const whole = new Map<string, boolean>()

  async function isWhole(tree: string): Promise<boolean> {
    const known = whole.get(tree)
    if (known !== undefined) return known
    signal?.throwIfAborted()
    const result = await walk(tree)
    whole.set(tree, result)
    return result
  }

  async function walk(tree: string): Promise<boolean> {
    let entries: TreeEntry[]
    try {
      entries = await repo.loadTree(tree)
    } catch (err) {
      if (err instanceof MissingBlobError || err instanceof AuthenticationError) return false
      throw err
    }
    for (const entry of entries) {
      if (entry.type === 'file' && !entry.content.every((id) => repo.has(id))) return false
      if (entry.type === 'dir' && !(await isWhole(entry.subtree))) return false
    }
    return true
  }

  const out: string[] = []
  for (const snapshot of snapshots) {
    for (const root of snapshot.roots) {
      if (await isWhole(root.tree)) continue
      out.push(snapshot.id)
      break
    }
  }
  return out
}
