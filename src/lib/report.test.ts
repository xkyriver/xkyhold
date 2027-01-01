import { beforeEach, describe, expect, it } from 'vitest'
import { AuthError } from '../auth/google'
import { EngineError } from '../engine/errors'
import { clearProblems, compose, details, gmail, mailto, noteProblem, problemKind, SUPPORT } from './report'

const context = {
  version: '1.2.0',
  userAgent: 'Browser/1',
  language: 'pt-PT',
  mode: 'full',
  installed: false,
  online: true,
  backup: 'browser',
  connected: true,
} as const

beforeEach(clearProblems)

describe('technical details', () => {
  it('never carry the text of an error', () => {
    noteProblem(new EngineError('read', 'Taxes/secret-2026.pdf could not be read'))
    noteProblem(new AuthError('load_failed', 'someone@example.com'))
    noteProblem(new TypeError('no "My secret folder"'))
    noteProblem('Documents/secret.txt')
    noteProblem(Object.assign(new Error('x'), { name: 'secret file.txt' }))
    const text = details(context)
    expect(text).not.toMatch(/secret|example|Documents|Taxes/)
    expect(text).toContain(' read\n')
    expect(text).toContain('sign-in: load_failed')
    expect(text).toContain('TypeError')
  })

  it('join repeats, leave out what the person stopped, and keep the last ten', () => {
    noteProblem(new EngineError('aborted'))
    expect(details(context)).toContain('Recent errors: none')
    noteProblem(new EngineError('network'), new Date('2026-12-26T10:00:30Z'))
    noteProblem(new EngineError('network'), new Date('2026-12-26T10:01:30Z'))
    expect(details(context)).toContain('- 2026-12-26T10:01Z network (2 times)')
    for (let i = 0; i < 12; i++) noteProblem(new EngineError(i % 2 ? 'busy' : 'read'))
    expect(details(context).match(/^- /gm)).toHaveLength(10)
  })

  it('say whether the app is installed and connected', () => {
    expect(details(context)).toContain('\nInstalled: no\nNetwork: online\n')
    expect(details({ ...context, installed: true, online: false })).toContain('\nInstalled: yes\nNetwork: offline\n')
  })

  it('name an unknown error by its class only', () => {
    expect(problemKind(new RangeError('x'))).toBe('RangeError')
    expect(problemKind(undefined)).toBe('other')
  })
})

describe('the email', () => {
  it('is addressed and encoded', () => {
    const url = new URL(mailto('XkyHold 1.2.0: a & b', compose(' Não abre? ', 'x: 1\ny: 2'))!)
    expect(url.pathname).toBe(SUPPORT)
    expect(url.searchParams.get('subject')).toBe('XkyHold 1.2.0: a & b')
    expect(url.searchParams.get('body')).toBe('Não abre?\r\n\r\n---\r\nx: 1\r\ny: 2')
    expect([...url.searchParams.keys()]).toEqual(['subject', 'body'])
  })

  it('opens in Gmail in the account of the app, with the same address, subject and text', () => {
    const address = gmail('a & b', 'Não abre?\nx: 1', 'ana+x@example.com')!
    // A bare "+" would be read as a space.
    expect(address).toContain('?authuser=ana%2Bx%40example.com&')
    const url = new URL(address)
    expect(url.searchParams.get('authuser')).toBe('ana+x@example.com')
    expect(url.origin + url.pathname).toBe('https://mail.google.com/mail/')
    expect(url.searchParams.get('to')).toBe(SUPPORT)
    expect(url.searchParams.get('su')).toBe('a & b')
    expect(url.searchParams.get('body')).toBe('Não abre?\nx: 1')
    expect(gmail('s', 'é'.repeat(4000), 'ana@example.com')).toBeNull()
  })

  it('asks Google for the account when the app is not signed in', () => {
    const url = new URL(gmail('a & b', 'Não abre?\nx: 1', null)!)
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/AccountChooser')
    expect([...url.searchParams.keys()]).toEqual(['service', 'continue'])
    const message = new URL(url.searchParams.get('continue')!)
    expect(message.origin + message.pathname).toBe('https://mail.google.com/mail/')
    expect(message.searchParams.has('authuser')).toBe(false)
    expect(message.searchParams.get('to')).toBe(SUPPORT)
    expect(message.searchParams.get('su')).toBe('a & b')
    expect(message.searchParams.get('body')).toBe('Não abre?\nx: 1')
  })

  it('measures the whole address, which is longer when Google asks', () => {
    const body = 'é'.repeat(900)
    expect(gmail('s', body, 'ana@example.com')).not.toBeNull()
    expect(gmail('s', body, null)).toBeNull()
  })

  it('leaves the details out when asked', () => {
    expect(compose('Hello', null)).toBe('Hello')
  })

  it('is not made when it is too long to open', () => {
    expect(mailto('s', 'é'.repeat(1000))).toBeNull()
  })
})
