import { beforeEach, describe, expect, it } from 'vitest'
import { MemoryDestination } from '../storage/memory'
import { backup } from './backup'
import { utf8 } from './bytes'
import { findLost, incomplete, repair } from './check'
import { Repository } from './repo'
import type { Snapshot } from './repo'
import { restoreEntries } from './restore'
import { FakeDir, FakeFile, MemoryTarget, noise } from './testing'

const SIZES = { packSize: 4096, indexEvery: 2, argon2: { memoryKiB: 64, iterations: 1, parallelism: 1 } }

let dest: MemoryDestination
let tree: FakeDir
let first: Snapshot
let original: Map<string, Uint8Array | null>

const reopen = () => Repository.open(dest, { password: 'pw' }, SIZES)
const run = (r: Repository, parent: Snapshot | null = null) =>
  backup(r, [{ name: tree.name, handle: tree }], { device: 'test', parent, chunkSize: 1024 })

async function restored(r: Repository, snapshot: Snapshot) {
  const target = new MemoryTarget()
  for (const root of snapshot.roots) await restoreEntries(r, await r.loadTree(root.tree), await target.createDir(root.name))
  return target.flatten()
}

const damage = (name: string) => void (dest.objects.get(`packs/${name}`)![40] ^= 1)

beforeEach(async () => {
  dest = new MemoryDestination()
  const { repo } = await Repository.create(dest, 'pw', SIZES)
  tree = new FakeDir('Documents', [new FakeFile('a.bin', noise(9000, 1)), new FakeFile('b.txt', utf8('hello'))])
  first = await run(repo)
  original = await restored(repo, first)
})

describe('repair', () => {
  it('finds nothing in a healthy repository, downloading no pack', async () => {
    const repo = await reopen()
    const gets = dest.gets
    expect(await findLost(repo)).toEqual({ missing: [], damaged: [] })
    expect(dest.gets).toBe(gets)
  })

  it('makes the next backup send lost packs again, which also completes the older one', async () => {
    const packs = dest.names('packs')
    for (const name of packs) await dest.trash('packs', name)
    const repo = await reopen()
    const lost = await findLost(repo)
    expect(lost.missing.sort()).toEqual(packs.sort())
    expect(await repair(repo, lost)).toBe(packs.length)
    expect(await incomplete(repo, [first])).toEqual([first.id])

    const second = await run(repo, first)
    for (const r of [repo, await reopen()]) {
      expect(await findLost(r)).toEqual({ missing: [], damaged: [] })
      expect(await incomplete(r, [first, second])).toEqual([])
      expect(await restored(r, first)).toEqual(original)
      expect(await restored(r, second)).toEqual(original)
    }
  })

  it('moves every damaged pack in turn to the trash, and its data is sent again', async () => {
    for (let i = 0; i < dest.names('packs').length; i++) {
      const name = dest.names('packs')[0]
      damage(name)
      const repo = await reopen()
      const lost = await findLost(repo)
      expect(lost).toEqual({ missing: [], damaged: [name] })
      expect(await repair(repo, lost)).toBe(1)
      expect(dest.trashed.has(`packs/${name}`)).toBe(true)
      const second = await run(repo, first)
      expect(await restored(await reopen(), second)).toEqual(original)
    }
  })

  it('drops nothing on the word of a wrong report', async () => {
    const packs = dest.names('packs')
    const before = new Map(dest.objects)
    const repo = await reopen()
    expect(await repair(repo, { missing: packs, damaged: packs })).toBe(0)
    expect(new Map(dest.objects)).toEqual(before)
    expect(await restored(repo, first)).toEqual(original)
  })

  it('keeps data that another pack still holds', async () => {
    // Two devices sent the same files at the same time: two copies of each.
    const [one, two] = [await reopen(), await reopen()]
    tree.children.push(new FakeFile('new.bin', noise(3000, 2)))
    const theirs = await run(one, first)
    const view = await restored(one, theirs)
    const before = new Set(dest.names('packs'))
    const ours = await run(two, first)
    // The index read last wins, so these are the ones in use.
    for (const name of dest.names('packs')) if (!before.has(name)) await dest.trash('packs', name)

    const repo = await reopen()
    expect(await repair(repo, await findLost(repo))).toBeGreaterThan(0)
    expect(await incomplete(repo, [first, theirs, ours])).toEqual([])
    expect(await restored(await reopen(), theirs)).toEqual(view)
  })

  it('can be tried again wherever it is interrupted', async () => {
    const [gone, bad] = dest.names('packs')
    await dest.trash('packs', gone)
    damage(bad)
    const repo = await reopen()
    const saved = new Map(dest.objects)
    const puts = dest.puts
    const trashes = dest.trashes
    await repair(repo, await findLost(repo))
    const total = { puts: dest.puts - puts, trashes: dest.trashes - trashes }
    expect(total.puts).toBe(1)
    expect(total.trashes).toBeGreaterThan(1)

    for (const kind of ['puts', 'trashes'] as const) {
      for (let n = 1; n <= total[kind]; n++) {
        dest.objects.clear()
        for (const [key, bytes] of saved) dest.objects.set(key, bytes)
        const r = await reopen()
        if (kind === 'puts') dest.failPutsFrom = dest.puts + n
        else dest.failTrashesFrom = dest.trashes + n
        await expect(repair(r, await findLost(r))).rejects.toThrow('network down')
        dest.failPutsFrom = dest.failTrashesFrom = null
        // The same session goes on, as the page does.
        await r.refreshIndex()
        await repair(r, await findLost(r))
        const again = await run(r, first)
        expect(await restored(r, again), `${kind} ${n}`).toEqual(original)
        expect(await restored(await reopen(), again), `${kind} ${n}`).toEqual(original)
      }
    }
  })
})
