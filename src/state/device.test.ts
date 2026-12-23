import { describe, expect, it } from 'vitest'
import { expired } from '../engine/prune'
import type { Snapshot } from '../engine/repo'
import { deviceName } from './device'

/** The settings of one browser. */
function browser() {
  const values = new Map<string, unknown>()
  return {
    get: async <T>(key: string) => values.get(key) as T | undefined,
    set: async (key: string, value: unknown) => void values.set(key, value),
  }
}

describe('deviceName', () => {
  it('stays the same in one browser', async () => {
    const store = browser()
    const name = await deviceName(store, 'Laptop')
    expect(name).toMatch(/^Laptop \([0-9a-f]{8}\)$/)
    expect(await deviceName(store, 'Laptop')).toBe(name)
  })

  it('tells apart two browsers in one backup, so retention keeps the newest of each', async () => {
    const [idle, busy] = [await deviceName(browser(), 'Shared'), await deviceName(browser(), 'Shared')]
    const snap = (id: string, time: string, device: string) => ({ id, time, device }) as Snapshot
    const all = [
      snap('idle', '2026-01-10T10:00:00Z', idle),
      snap('busy-1', '2026-02-10T10:00:00Z', busy),
      snap('busy-2', '2026-11-10T10:00:00Z', busy),
    ]
    expect(expired(all, 6, new Date('2026-11-12T12:00:00Z')).map((s) => s.id)).toEqual(['busy-1'])
  })
})
