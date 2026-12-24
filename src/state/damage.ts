// What is known about damaged backups, kept in this browser so that it
// survives a reload (docs/FORMAT.md, section 10.5).

/**
 * By snapshot id: `repair` when a check found damage that the next backup may
 * mend, `lost` when that backup could not, because the data is gone from this
 * computer too.
 */
export type Damage = Record<string, 'repair' | 'lost'>

export const needsRepair = (damage: Damage): boolean => Object.values(damage).includes('repair')

export function afterCheck(damage: Damage, id: string, intact: boolean): Damage {
  const { [id]: before, ...others } = damage
  return intact ? others : { ...others, [id]: before ?? 'repair' }
}

/** `incomplete` is undefined when the backup did not look: nothing new is known. */
export function afterBackup(damage: Damage, existing: string[], incomplete: string[] | undefined): Damage {
  if (incomplete) return Object.fromEntries(incomplete.filter((id) => existing.includes(id)).map((id) => [id, 'lost']))
  return Object.fromEntries(Object.entries(damage).filter(([id]) => existing.includes(id)))
}
