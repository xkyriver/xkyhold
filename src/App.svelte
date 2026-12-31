<script lang="ts">
  import { i18n, t } from './lib/i18n.svelte'
  import { landingHref } from './lib/landing'
  import { markNewsSeen, unseenNews } from './lib/news'
  import { reminder } from './lib/reminder'
  import { app, backupNow, canBackUp, caps, forgetBackup, signIn, start } from './state/app.svelte'
  import type { View } from './state/app.svelte'
  import { notNow, reloadForUpdate, startUpdateChecks, update } from './state/update.svelte'
  import AccountMenu from './ui/AccountMenu.svelte'
  import Loading from './ui/Loading.svelte'
  import Home from './ui/Home.svelte'
  import Report from './ui/Report.svelte'
  import Restore from './ui/Restore.svelte'
  import Settings from './ui/Settings.svelte'
  import WhatsNew from './ui/WhatsNew.svelte'
  import Wizard from './ui/Wizard.svelte'

  const tabs: { id: View; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'restore', label: 'Restore' },
    { id: 'settings', label: 'Settings' },
  ]

  // The wizard stays up until it says it is done, even though the backup
  // counts as configured from the moment it is created (the recovery key
  // still has to be shown).
  let inWizard = $state(false)
  /** The wizard is up to move to another Google account. */
  let switching = $state(false)
  let wizard = $state<ReturnType<typeof Wizard>>()

  // Said once, on the first screen that is not the wizard. Read before
  // start(), which notes that a backup is set up here.
  const unseen = unseenNews()
  let newsNotice = $state(unseen.length > 0)
  $effect(() => {
    if (newsNotice && app.ready && !inWizard && !update.waiting) markNewsSeen()
  })

  function openNews() {
    newsNotice = false
    app.newsOpen = true
  }

  void start().then(() => (inWizard = !app.configured))
  startUpdateChecks()
  $effect(() => {
    if (app.ready && !app.configured) inWizard = true
  })

  /** The account the wizard works with. */
  const signedIn = $derived(app.switching ? app.switching.account : app.account)

  function finishWizard(view: View) {
    app.view = view
    inWizard = switching = false
  }

  $effect(() => {
    document.documentElement.lang = i18n.lang
  })

  // A backup is never started for the user. When one is due they are told,
  // on whichever screen they are, and choose.
  const due = $derived(reminder(app.lastBackup?.time, app.remindDays))
  // Home already says it, with its own button.
  const remind = $derived(
    // Before connecting, only what this device remembers is known.
    canBackUp() && !app.missing && (app.loaded || !!app.lastBackup) && !app.job && !app.opening && due.due && !app.reminderDismissed && app.view !== 'home',
  )

  function backUpFromReminder() {
    app.view = 'home'
    void backupNow()
  }
</script>

<div class="shell">
  <header class="topbar">
    <div class="brand"><img src="/favicon.svg" alt="" /> XkyHold</div>
    {#if app.ready && !inWizard}
      <nav class="tabs" aria-label={t('Sections')}>
        {#each tabs as tab}
          <button class="tab" aria-current={app.view === tab.id ? 'page' : undefined} onclick={() => ((app.view = tab.id), (app.page = null))}>
            {t(tab.label)}
          </button>
        {/each}
      </nav>
      <AccountMenu change={() => (inWizard = switching = true)} />
    {:else if inWizard && app.connected && (app.switching || !app.configured)}
      <!-- Which Google account the backup will be in, before anything is made there. -->
      <div class="account">
        {#if signedIn}<span class="email" title={signedIn}>{signedIn}</span>{/if}
        <button class="link" onclick={() => wizard?.another()} disabled={app.settingUp}>
          {t('Use another account')}
        </button>
      </div>
    {/if}
  </header>

  <main class="page">
    {#if update.waiting}
      <div class="banner info" role="status">
        <span>
          {t('A new version is available.')}
          {#if app.job}<span class="small muted">{t('You can update when this finishes.')}</span>{/if}
        </span>
        <button class="btn primary" onclick={reloadForUpdate} disabled={!!app.job}>{t('Update')}</button>
        <button class="btn" onclick={notNow}>{t('Not now')}</button>
      </div>
    {/if}
    {#if caps.mode === 'unsupported'}
      <section class="card stack">
        <h1>{t('This browser is not supported')}</h1>
        <p class="muted">{t('Open XkyHold in a recent version of Chrome, Edge, Firefox or Safari.')}</p>
        <p class="small"><a href={landingHref()}>{t('What is XkyHold?')}</a></p>
      </section>
    {:else if !app.ready}
      <Loading local />
    {:else if inWizard}
      <Wizard bind:this={wizard} done={finishWizard} {switching} />
    {:else}
      {#if newsNotice && !update.waiting}
        <div class="banner info" role="status">
          <span>{t('XkyHold has something new.')}</span>
          <button class="btn" onclick={openNews}>{t('See what’s new')}</button>
          <button class="link" onclick={() => (newsNotice = false)}>{t('Dismiss')}</button>
        </div>
      {/if}
      {#if app.missing && app.view === 'settings'}
        <!-- Home and Restore say it themselves. -->
        <div class="banner warn" role="alert">
          <span>{t('This backup is no longer in your Google Drive. It may have been deleted there.')}</span>
          <button class="btn" onclick={forgetBackup}>{t('Choose another backup')}</button>
        </div>
      {/if}
      {#if app.error}
        <div class="banner warn" role="alert">
          <span>{app.error}</span>
          {#if app.configured && !app.connected}
            <button class="btn" onclick={signIn}>{t('Sign in again')}</button>
          {:else}
            <button class="link" onclick={() => (app.reporting = true)}>{t('Report a problem')}</button>
          {/if}
          <button class="link" onclick={() => (app.error = null)}>{t('Dismiss')}</button>
        </div>
      {/if}
      {#if app.notice}
        <div class="banner ok" role="status">
          <span>{app.notice}</span>
          <button class="link" onclick={() => (app.notice = null)}>{t('Dismiss')}</button>
        </div>
      {/if}

      {#if remind}
        <div class="banner info" role="status">
          <span>
            {#if due.days === null}
              {t('You have not made a backup yet.')}
            {:else if due.days <= 1}
              {t('Your last backup was more than a day ago.')}
            {:else}
              {t('Your last backup was {n} days ago.', { n: due.days })}
            {/if}
          </span>
          <button class="btn primary" onclick={backUpFromReminder}>{t('Back up now')}</button>
          <button class="btn" onclick={() => (app.reminderDismissed = true)}>{t('Not now')}</button>
        </div>
      {/if}

      {#if app.view === 'home'}
        <Home />
      {:else if app.view === 'restore'}
        <Restore />
      {:else}
        <Settings />
      {/if}
    {/if}
  </main>

  <footer class="footer">
    <span>
      XkyHold v{__APP_VERSION__} by <span class="credit">xkyriver</span> on xion
      {#if update.newer}
        · <button class="link update" onclick={reloadForUpdate} disabled={!!app.job}>{update.version && update.version !== __APP_VERSION__ ? t('Update to {version}', { version: update.version }) : t('Update')}</button>
      {/if}
    </span>
    <button class="link" onclick={() => (app.reporting = true)}>{t('Report a problem')}</button>
    <a href="{i18n.lang === 'pt-PT' ? '/pt' : ''}/privacy/">{t('Privacy')}</a>
    <a href="{i18n.lang === 'pt-PT' ? '/pt' : ''}/terms/">{t('Terms')}</a>
    <a href="https://github.com/xkyriver/xkyhold">{t('Source code')}</a>
  </footer>
</div>

{#if app.reporting}
  <Report close={() => (app.reporting = false)} />
{/if}
{#if app.newsOpen}
  <WhatsNew {unseen} close={() => (app.newsOpen = false)} />
{/if}
