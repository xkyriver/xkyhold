<script lang="ts">
  // The backup set up on this device is not in Google Drive any more. Said
  // instead of anything about connecting or backing up, which would not help.
  import { t } from '../lib/i18n.svelte'
  import { app, forgetBackup, retryOpen } from '../state/app.svelte'
</script>

<section class="card center stack">
  <div class="mark" aria-hidden="true">!</div>
  <h1>{t('Your backup was not found')}</h1>
  <p class="muted">{t('“{name}” is no longer in your Google Drive. It may have been deleted there.', { name: app.repoName })}</p>
  <div><button class="btn primary big" onclick={forgetBackup}>{t('Choose another backup')}</button></div>
  <div><button class="btn" onclick={retryOpen}>{t('Look again')}</button></div>
  <p class="small muted">{t('If it is in the Drive trash, restore it there and look again. Your folders and settings stay as they are.')}</p>
  {#if app.account}<p class="small muted">Google Drive · {app.account}</p>{/if}
</section>

<style>
  .mark {
    width: 64px;
    height: 64px;
    margin: 4px auto 0;
    display: grid;
    place-items: center;
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--warn);
    background: var(--warn-soft);
    border-radius: 50%;
  }

  p {
    overflow-wrap: anywhere;
  }
</style>
