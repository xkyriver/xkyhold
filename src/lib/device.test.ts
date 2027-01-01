import { describe, expect, it } from 'vitest'
import { mobile } from './device'

describe('the kind of device', () => {
  const kind = (userAgent: string, platform: string, maxTouchPoints: number) => mobile({ userAgent, platform, maxTouchPoints })
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'

  it('knows an iPhone, an iPad and an Android', () => {
    expect(kind('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', 'iPhone', 5)).toBe('ios')
    expect(kind(mac, 'MacIntel', 5)).toBe('ios')
    expect(kind('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', 'Linux armv81', 5)).toBe('android')
  })

  it('takes the others for computers, with a touch screen or not', () => {
    expect(kind(mac, 'MacIntel', 0)).toBeNull()
    expect(kind('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Win32', 10)).toBeNull()
    expect(kind('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Linux x86_64', 0)).toBeNull()
  })
})
