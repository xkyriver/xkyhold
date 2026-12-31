import { describe, expect, it } from 'vitest'
import manifest from '../../public/manifest.webmanifest?raw'
import robots from '../../public/robots.txt?raw'
import sitemap from '../../public/sitemap.xml?raw'

const SITE = 'https://xkyhold.xkyriver.com'
const files = import.meta.glob<string>(['../../index.html', '../../{linux,windows,privacy,terms}/index.html', '../../pt/**/index.html'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const pages = Object.entries(files).map(([file, html]) => ({ path: file.slice(5).replace('index.html', ''), html }))
const has = (html: string, text: string) => expect(html.includes(text), text).toBe(true)

describe('pages of the site', () => {
  it('are all there, in both languages and in the sitemap', () => {
    expect(pages).toHaveLength(10)
    expect([...sitemap.matchAll(/<loc>(.*)<\/loc>/g)].map((m) => m[1]).sort()).toEqual(pages.map((p) => SITE + p.path).sort())
    has(robots, `Sitemap: ${SITE}/sitemap.xml`)
    has(manifest, 'icon-maskable-512.png')
  })

  it.each(pages)('$path says what it is and has the same bottom', ({ path, html }) => {
    const pt = path.startsWith('/pt/')
    const en = pt ? path.slice(3) : path
    has(html, `<html lang="${pt ? 'pt-PT' : 'en'}">`)
    has(html, `<link rel="canonical" href="${SITE}${path}" />`)
    has(html, `hreflang="en" href="${SITE}${en}"`)
    has(html, `hreflang="pt-PT" href="${SITE}/pt${en}"`)
    has(html, `hreflang="x-default" href="${SITE}${en}"`)
    has(html, `<meta property="og:url" content="${SITE}${path}" />`)
    for (const tag of ['name="description"', 'name="theme-color"', 'og:title', 'og:description', 'og:image:alt', 'twitter:card']) has(html, tag)
    const foot = html.slice(html.indexOf('<footer'))
    expect([...foot.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1])).toEqual(
      pt
        ? ['Abrir a app', 'Reportar um problema', 'Privacidade', 'Termos', 'Código-fonte', 'English', 'Mais apps da XKYRIVER']
        : ['Open the app', 'Report a problem', 'Privacy', 'Terms', 'Source code', 'Português', 'More apps by XKYRIVER'],
    )
  })

  it('link only to pages and parts of pages that exist', () => {
    for (const { path, html } of pages)
      for (const [, to, id] of html.matchAll(/href="(\/[a-z/]*\/|\/)?(?:#([a-z-]+))?"/g)) {
        const target = to ?? path
        if (target === '/app/') continue
        const page = pages.find((p) => p.path === target)
        expect(page, `${path} links to ${target}`).toBeDefined()
        if (id) has(page!.html, `id="${id}"`)
      }
  })
})
