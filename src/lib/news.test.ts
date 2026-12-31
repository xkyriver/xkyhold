import { beforeEach, describe, expect, it } from 'vitest'
import changelog from '../../CHANGELOG.md?raw'
import { higher, markNewsSeen, NEWS, unseenNews } from './news'
import { RETURNING_KEY } from './returning'

const item = { en: 'x', 'pt-PT': 'x' }
const news = ['1.10.0', '1.9.0', '1.3.0', '1.2.9'].map((version) => ({ version, date: '01/01/2027', items: [item] }))

describe('news', () => {
  let kept: Map<string, string>
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }
  const unseen = (running = '1.10.0') => unseenNews(news, running, store).map((n) => n.version)
  beforeEach(() => void (kept = new Map()))

  it('says nothing to someone new, now or once the backup is set up', () => {
    expect(unseen()).toEqual([])
    kept.set(RETURNING_KEY, '1')
    expect(unseen()).toEqual([])
  })

  it('shows only this version to someone who used one that kept nothing', () => {
    kept.set(RETURNING_KEY, '1')
    expect(unseen()).toEqual(['1.10.0'])
    // Until the notice is opened or closed.
    expect(unseen()).toEqual(['1.10.0'])
    markNewsSeen('1.10.0', store)
    expect(unseen()).toEqual([])
  })

  it('says nothing to them when this version is a fix, and starts from it', () => {
    kept.set(RETURNING_KEY, '1')
    expect(unseen('1.9.1')).toEqual([])
    expect(unseen('1.10.0')).toEqual(['1.10.0'])
  })

  it('shows every version skipped, once', () => {
    markNewsSeen('1.3.4', store)
    expect(unseen()).toEqual(['1.10.0', '1.9.0'])
    markNewsSeen('1.10.0', store)
    expect(unseen()).toEqual([])
  })

  it('says nothing after a fix, or without storage', () => {
    markNewsSeen('1.10.0', store)
    expect(unseen('1.10.1')).toEqual([])
    const broken = { getItem: () => { throw new Error() }, setItem: () => {} }
    expect(unseenNews(news, '1.10.0', broken)).toEqual([])
  })

  it('is in order, matches the changelog and has this version if it is not a fix', () => {
    NEWS.forEach((n, i) => {
      const [day, month, year] = n.date.split('/')
      expect(changelog).toContain(`\n## ${n.version} (${year}-${month}-${day})\n`)
      expect(n.items.length).toBeGreaterThan(0)
      if (i) expect(higher(NEWS[i - 1].version, n.version)).toBe(true)
    })
    if (__APP_VERSION__.endsWith('.0')) expect(NEWS[0].version).toBe(__APP_VERSION__)
  })
})

describe('changelog', () => {
  it('starts with this version, newest first', () => {
    const versions = [...changelog.matchAll(/^## (\S+)/gm)].map((m) => m[1])
    expect(versions[0]).toBe(__APP_VERSION__)
    versions.slice(1).forEach((v, i) => expect(higher(versions[i], v)).toBe(true))
  })
})
