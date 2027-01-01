<script lang="ts">
  import { i18n, t } from '../lib/i18n.svelte'
  import { app } from '../state/app.svelte'
  import { reloadForUpdate, update } from '../state/update.svelte'
  import MadeBy from './MadeBy.svelte'

  const pages = $derived(i18n.lang === 'pt-PT' ? '/pt' : '')
</script>

<div class="group">
  <div class="part stack">
    <p>{t('XkyHold backs up the folders you choose to your own Google Drive, encrypted in your browser.')}</p>
    <div class="row between">
      <div>
        <p>{t('Version {v}', { v: __APP_VERSION__ })}</p>
        {#if __APP_DATE__}<p class="small muted">{t('Published on {date}', { date: __APP_DATE__ })}</p>{/if}
      </div>
      {#if update.newer}
        <button class="btn primary" onclick={reloadForUpdate} disabled={!!app.job}>
          {update.version && update.version !== __APP_VERSION__ ? t('Update to {version}', { version: update.version }) : t('Update')}
        </button>
      {/if}
    </div>
  </div>
  <div class="who"><MadeBy /></div>
  <div class="part links small">
    <a href="{pages}/privacy/">{t('Privacy')}</a>
    <a href="{pages}/terms/">{t('Terms')}</a>
    <a href="https://github.com/xkyriver/xkyhold">{t('Source code')}</a>
    <a href="mailto:privacy@xkyhold.xkyriver.com">privacy@xkyhold.xkyriver.com</a>
  </div>
</div>

<style>
  .group {
    overflow: hidden;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }

  .who {
    border-block: 1px solid var(--border);
  }

  .part {
    padding: 16px;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
  }

  a {
    color: var(--accent);
    overflow-wrap: anywhere;
  }
</style>
