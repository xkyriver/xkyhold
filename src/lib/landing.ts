import { i18n } from './i18n.svelte'

/** The landing page in the app's current language. */
export const landingHref = (): string => (i18n.lang === 'pt-PT' ? '/pt/' : '/')

/** The XkyHold-lx page in the app's current language. */
export const linuxHref = (): string => (i18n.lang === 'pt-PT' ? '/pt/linux/' : '/linux/')

/** The XkyHold-wd page in the app's current language. */
export const windowsHref = (): string => (i18n.lang === 'pt-PT' ? '/pt/windows/' : '/windows/')

/**
 * A desktop with Linux (not Android or ChromeOS, which also say Linux).
 * The same test as public/landing-os.js.
 */
export function onLinuxDesktop(userAgent: string, platform: string): boolean {
  return /linux/i.test(`${platform} ${userAgent}`) && !/android|cros/i.test(userAgent)
}

export function isLinuxDesktop(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  return onLinuxDesktop(nav.userAgent ?? '', nav.userAgentData?.platform ?? nav.platform ?? '')
}

/** A computer with Windows. The same test as public/landing-os.js. */
export function onWindowsDesktop(userAgent: string, platform: string): boolean {
  return !onLinuxDesktop(userAgent, platform) && (/win/i.test(platform) || /windows nt/i.test(userAgent))
}

export function isWindowsDesktop(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  return onWindowsDesktop(nav.userAgent ?? '', nav.userAgentData?.platform ?? nav.platform ?? '')
}
