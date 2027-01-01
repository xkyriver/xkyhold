// What's new, newest first: only what people notice, in short sentences and
// both languages. A version that only fixes things has no entry here, so it
// says nothing after the update; it is in CHANGELOG.md.

import type { Lang } from './i18n.svelte'
import { RETURNING_KEY } from './returning'

export interface News {
  version: string
  /** DD/MM/YYYY */
  date: string
  items: Record<Lang, string>[]
}

export const NEWS: News[] = [
  {
    version: '1.4.0',
    date: '01/01/2027',
    items: [
      { en: '“Sign out of Google” is at the bottom of Settings.', 'pt-PT': '“Terminar sessão da Google” está no fundo das Definições.' },
      {
        en: 'About, in Settings, says who makes XkyHold, and has the privacy, terms and source code links.',
        'pt-PT': 'Sobre, nas Definições, diz quem faz o XkyHold e tem as ligações para a privacidade, os termos e o código-fonte.',
      },
    ],
  },
  {
    version: '1.3.0',
    date: '31/12/2026',
    items: [
      {
        en: 'This list of what’s new. It is in Settings, and XkyHold tells you once when there is something new.',
        'pt-PT': 'Esta lista de novidades. Está nas Definições, e o XkyHold avisa-te uma vez quando houver algo novo.',
      },
    ],
  },
  {
    version: '1.2.9',
    date: '31/12/2026',
    items: [
      {
        en: 'When something takes a while to load, XkyHold keeps you company with phrases that change.',
        'pt-PT': 'Quando algo demora a carregar, o XkyHold faz-te companhia com frases que vão mudando.',
      },
    ],
  },
  {
    version: '1.2.8',
    date: '31/12/2026',
    items: [{ en: 'Settings are grouped by subject, one line each.', 'pt-PT': 'As Definições estão agrupadas por assunto, uma linha para cada.' }],
  },
  {
    version: '1.2.6',
    date: '28/12/2026',
    items: [{ en: 'You can choose the language before setting up your backup.', 'pt-PT': 'Podes escolher a língua antes de configurares a tua cópia.' }],
  },
  {
    version: '1.2.5',
    date: '28/12/2026',
    items: [
      {
        en: 'When the browser refuses a folder, XkyHold explains why and what you can do.',
        'pt-PT': 'Quando o navegador recusa uma pasta, o XkyHold explica porquê e o que podes fazer.',
      },
    ],
  },
  {
    version: '1.2.0',
    date: '26/12/2026',
    items: [
      {
        en: 'Report a problem by email. You see everything it has before you send it.',
        'pt-PT': 'Reportar um problema por email. Vês tudo o que leva antes de o enviares.',
      },
    ],
  },
  {
    version: '1.1.0',
    date: '26/12/2026',
    items: [
      { en: 'Your Google account is at the top, where you can move to another one.', 'pt-PT': 'A tua conta Google está no topo, onde podes mudar para outra.' },
      { en: 'Add many folders at once, and make groups of them.', 'pt-PT': 'Adiciona várias pastas de uma vez e junta-as em grupos.' },
      { en: 'Leave folders inside the chosen ones out of the backup.', 'pt-PT': 'Deixa fora da cópia pastas que estão dentro das escolhidas.' },
      { en: 'Restore backups made by XkyHold on Windows or Linux.', 'pt-PT': 'Restaura cópias feitas pelo XkyHold no Windows ou no Linux.' },
    ],
  },
]

/** The last version whose news this browser showed. */
export const SEEN_KEY = 'xkyhold.newsSeen'

/** Is `a` a higher version than `b`? Both are x.y.z. */
export function higher(a: string, b: string): boolean {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

type Store = Pick<Storage, 'getItem' | 'setItem'>

/**
 * What came out since the last time XkyHold was used in this browser;
 * nothing for someone new. Ask before the app says a backup is set up here.
 */
export function unseenNews(news = NEWS, running = __APP_VERSION__, kept?: Store): News[] {
  try {
    const store = kept ?? localStorage
    const seen = store.getItem(SEEN_KEY)
    if (seen && /^\d+\.\d+\.\d+$/.test(seen)) return news.filter((n) => higher(n.version, seen))
    // Used before, with no version kept: only this one, never the whole list.
    const current = store.getItem(RETURNING_KEY) === '1' ? news.filter((n) => n.version === running) : []
    if (current.length === 0) store.setItem(SEEN_KEY, running)
    return current
  } catch {
    // no storage: it would show every time
    return []
  }
}

export function markNewsSeen(running = __APP_VERSION__, kept?: Store): void {
  try {
    (kept ?? localStorage).setItem(SEEN_KEY, running)
  } catch {
    // the notice shows again
  }
}
