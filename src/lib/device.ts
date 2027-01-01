/** The kind of phone or tablet, or null on a computer. An iPad says it is a Mac, but with a touch screen. */
export function mobile(n: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'>): 'ios' | 'android' | null {
  if (/iPhone|iPad|iPod/.test(n.userAgent) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1)) return 'ios'
  return /Android/.test(n.userAgent) ? 'android' : null
}
