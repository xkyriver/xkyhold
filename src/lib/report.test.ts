import { beforeEach, describe, expect, it } from 'vitest'
import { AuthError } from '../auth/google'
import { EngineError } from '../engine/errors'
import { clearProblems, compose, details, gmail, gmailApp, mailto, noteProblem, problemKind, SUPPORT } from './report'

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

  it('opens in Gmail with the same address, subject and text, once Google asks for the account', () => {
    const url = new URL(gmail('a & b', 'Não abre?\nx: 1+1')!)
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/AccountChooser')
    expect([...url.searchParams.keys()]).toEqual(['service', 'continue'])
    const message = new URL(url.searchParams.get('continue')!)
    expect(message.origin + message.pathname).toBe('https://mail.google.com/mail/')
    expect([...message.searchParams.keys()]).toEqual(['view', 'fs', 'to', 'su', 'body'])
    expect(message.searchParams.get('to')).toBe(SUPPORT)
    expect(message.searchParams.get('su')).toBe('a & b')
    expect(message.searchParams.get('body')).toBe('Não abre?\nx: 1+1')
  })

  it('measures the whole address, where the text is encoded twice', () => {
    expect(gmail('s', 'é'.repeat(500))).not.toBeNull()
    expect(gmail('s', 'é'.repeat(900))).toBeNull()
  })

  it('opens in the Gmail app on an iPhone, and in the mail app on Android', () => {
    const body = 'Não abre & pára?\nx: 1+1'
    const url = gmailApp('a & b', body, 'ios')!
    expect(url).toMatch(/^googlegmail:\/\/\/co\?to=/)
    const sent = new URLSearchParams(url.slice(url.indexOf('?')))
    expect([...sent]).toEqual([['to', SUPPORT], ['subject', 'a & b'], ['body', body.replace('\n', '\r\n')]])
    expect(gmailApp('a & b', body, 'android')).toBe(mailto('a & b', body))
  })

  it('measures the whole address on a phone too', () => {
    for (const device of ['ios', 'android'] as const) {
      let n = 1700
      while (gmailApp('s', 'a'.repeat(n + 1), device)) n++
      expect(gmailApp('s', 'a'.repeat(n), device)).toHaveLength(1900)
    }
  })

  it('leaves the details out when asked', () => {
    expect(compose('Hello', null)).toBe('Hello')
  })

  it('is not made when it is too long to open', () => {
    expect(mailto('s', 'é'.repeat(1000))).toBeNull()
  })
})
