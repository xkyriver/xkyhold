import { describe, expect, it } from 'vitest'
import { afterBackup, afterCheck, needsRepair } from './damage'

describe('damage', () => {
  it('asks for a repair after a failed check, until a backup answers it', () => {
    const failed = afterCheck({}, 'a', false)
    expect(needsRepair(failed)).toBe(true)
    expect(afterBackup(failed, ['a', 'b'], [])).toEqual({})
    // The backup could not look: still to be repaired.
    expect(needsRepair(afterBackup(failed, ['a', 'b'], undefined))).toBe(true)
  })

  it('does not ask again for what no backup can bring back', () => {
    const lost = afterBackup(afterCheck({}, 'a', false), ['a', 'b'], ['a'])
    expect(lost).toEqual({ a: 'lost' })
    expect(needsRepair(lost)).toBe(false)
    expect(afterCheck(lost, 'a', false)).toEqual({ a: 'lost' })
    // Another computer sent the data again: the check passes.
    expect(afterCheck(lost, 'a', true)).toEqual({})
  })

  it('forgets backups that no longer exist', () => {
    expect(afterBackup({ a: 'lost', b: 'lost' }, ['b'], undefined)).toEqual({ b: 'lost' })
  })
})
