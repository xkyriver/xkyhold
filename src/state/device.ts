// The name this browser signs its backups with (docs/FORMAT.md, section 9).

import { randomBytes, toHex } from '../engine/bytes'

interface Store {
  get<T>(key: string): Promise<T | undefined>
  set(key: string, value: unknown): Promise<void>
}

/**
 * The backup's name plus a random tag kept in this browser. A page cannot
 * read the computer's name, and the backup's name alone is the same in every
 * browser connected to it: retention could not tell their backups apart.
 */
export async function deviceName(store: Store, repoName: string): Promise<string> {
  let tag = await store.get<string>('device')
  if (!tag) {
    tag = toHex(randomBytes(4))
    await store.set('device', tag)
  }
  return `${repoName} (${tag})`
}
