<script lang="ts">
  import { i18n, t } from '../lib/i18n.svelte'
  import { mobile } from '../lib/device'
  import { compose, details, gmail, gmailApp, mailto, SUPPORT } from '../lib/report'
  import { app, caps } from '../state/app.svelte'

  let { close }: { close: () => void } = $props()

  const subject = `XkyHold ${__APP_VERSION__}: ${t('problem')}`
  const technical = details({
    version: __APP_VERSION__,
    userAgent: navigator.userAgent,
    language: i18n.lang,
    mode: caps.mode,
    installed:
      matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true,
    online: navigator.onLine,
    backup: !app.configured ? 'none' : app.readOnly ? 'app' : 'browser',
    connected: app.connected,
  })

  let dialog = $state<HTMLDialogElement>()
  let message = $state('')
  let include = $state(true)
  let said = $state('')
  const body = $derived(compose(message, include ? technical : null))

  $effect(() => dialog?.showModal())

  async function copy(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(body)
      said = t('Report copied.')
      return true
    } catch {
      said = t('The report could not be copied. Select the text and copy it yourself.')
      return false
    }
  }

  const device = mobile(navigator)
  const inGmail: typeof gmail = (s, b) => (device ? gmailApp(s, b, device) : gmail(s, b))

  async function email(address: typeof gmail, tab = false) {
    said = ''
    let url = address(subject, body)
    if (!url) {
      // Too long to be handed over: it is pasted instead.
      if (!(await copy())) return
      said = t('The report is long, so it was copied. Paste it into the email.')
      url = address(subject, t('(Paste the report here.)'))!
    }
    if (tab) window.open(url, '_blank', 'noopener')
    else location.href = url
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="report-title">
  <div class="stack">
    <h2 id="report-title">{t('Report a problem')}</h2>
    <p class="small muted">{t('The report goes by email, from your own address, so we can answer you. We get nothing until you send it.')}</p>
    <div>
      <label for="report-message">{t('What happened, and what were you doing?')}</label>
      <textarea id="report-message" rows="5" maxlength="4000" bind:value={message}></textarea>
    </div>
    <div>
      <label class="check"><input type="checkbox" bind:checked={include} /> {t('Include technical details')}</label>
      <p class="small muted">{t('They help find the cause. They never have names of files or folders, your account, your password or your keys.')}</p>
      {#if include}
        <details class="small">
          <summary>{t('See the technical details')}</summary>
          <pre>{technical}</pre>
        </details>
      {/if}
    </div>
    <p class="small muted">
      {t('If neither opens, send the report to {address} yourself.', { address: SUPPORT })}
      <button class="link" onclick={copy} disabled={!message.trim()}>{t('Copy report')}</button>
    </p>
    {#if said}<div class="banner info" role="status"><span>{said}</span></div>{/if}
    <div class="row end">
      <button class="btn" onclick={() => dialog?.close()}>{t('Close')}</button>
      <button class="btn" onclick={() => email(mailto)} disabled={!message.trim()}>{t('Other email app')}</button>
      <button class="btn primary" onclick={() => email(inGmail, !device)} disabled={!message.trim()}>{t('Open in Gmail')}</button>
    </div>
  </div>
</dialog>

<style>
  dialog {
    width: min(560px, calc(100vw - 32px));
    max-height: calc(100dvh - 32px);
    overflow: auto;
    padding: 24px;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 45%);
  }

  textarea {
    display: block;
    width: 100%;
    padding: 10px 12px;
    font: inherit;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    resize: vertical;
  }

  textarea:focus-visible,
  summary:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .link {
    font-size: inherit;
  }

  .check {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  summary {
    cursor: pointer;
  }

  pre {
    margin: 8px 0 0;
    padding: 10px 12px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    background: var(--surface-2);
    border-radius: var(--radius-sm);
  }
</style>
