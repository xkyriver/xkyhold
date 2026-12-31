<script lang="ts">
  import { t } from '../../lib/i18n.svelte'
  import { app, changePassword, explain, signIn } from '../../state/app.svelte'

  const MIN_PASSWORD = 8

  let useRecoveryKey = $state(false)
  let current = $state('')
  let next = $state('')
  let next2 = $state('')
  let busy = $state(false)
  let problem = $state<string | null>(null)

  async function save(e: SubmitEvent) {
    e.preventDefault()
    busy = true
    problem = null
    try {
      await changePassword(useRecoveryKey ? { recoveryKey: current } : { password: current }, next)
      app.notice = t('Your password was changed.')
      if (app.page === 'password') app.page = null
    } catch (err) {
      const text = explain(err)
      // The user may have left this page meanwhile.
      if (app.page === 'password') problem = text
      else app.error = text
    } finally {
      busy = false
    }
  }
</script>

<section class="card stack">
  {#if !app.connected && !busy}
    <p>{t('Sign in to Google to change your password.')}</p>
    <div><button class="btn primary" onclick={signIn}>{t('Continue with Google')}</button></div>
  {:else}
    <form class="stack" onsubmit={save}>
      <div>
        <label for="cur">{useRecoveryKey ? t('Recovery key') : t('Current password')}</label>
        <input id="cur" type={useRecoveryKey ? 'text' : 'password'} bind:value={current} autocomplete="off" spellcheck="false" />
        <button class="link small" type="button" onclick={() => ((useRecoveryKey = !useRecoveryKey), (current = ''))}>
          {useRecoveryKey ? t('Use my password instead') : t('I forgot my password')}
        </button>
      </div>
      <div>
        <label for="new">{t('New password')}</label>
        <input id="new" type="password" bind:value={next} autocomplete="new-password" />
      </div>
      <div>
        <label for="new2">{t('Confirm password')}</label>
        <input id="new2" type="password" bind:value={next2} autocomplete="new-password" />
      </div>
      {#if next && next.length < MIN_PASSWORD}
        <p class="small muted">{t('Use at least {n} characters.', { n: MIN_PASSWORD })}</p>
      {:else if next2 && next !== next2}
        <p class="small muted">{t('The two passwords are different.')}</p>
      {/if}
      <div class="row end">
        <button class="btn" type="button" onclick={() => (app.page = null)} disabled={busy}>{t('Cancel')}</button>
        <button class="btn primary" type="submit" disabled={busy || !current || next.length < MIN_PASSWORD || next !== next2}>
          {t('Change password')}
        </button>
      </div>
    </form>
  {/if}
  {#if problem}
    <div class="banner warn" role="alert"><span>{problem}</span></div>
  {/if}
</section>
