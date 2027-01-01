<script lang="ts">
  // A short list, grouped by subject, with what each thing is set to. What
  // needs more room has its own page (`app.page`); problems show in the list.
  import { tick, untrack } from 'svelte'
  import { i18n, LANGUAGES, setLanguage, t } from '../lib/i18n.svelte'
  import type { Lang } from '../lib/i18n.svelte'
  import { KEEP_CHOICES, REMINDER_CHOICES } from '../lib/reminder'
  import { app, canBackUp, disconnect, forgetDevice, savePreferences, signIn } from '../state/app.svelte'
  import type { Page } from '../state/app.svelte'
  import { update } from '../state/update.svelte'
  import About from './About.svelte'
  import Folders from './Folders.svelte'
  import Icon from './Icon.svelte'
  import Row from './Row.svelte'
  import Password from './settings/Password.svelte'

  const TITLES: Record<Page, { label: string }> = {
    folders: { label: 'Folders to save' },
    drive: { label: 'Google Drive' },
    password: { label: 'Password' },
    remove: { label: 'Remove from this browser' },
    about: { label: 'About' },
  }

  let confirmForget = $state(false)

  const reminderLabel = (days: number) =>
    days === 0 ? t('Never') : days === 1 ? t('Every day') : days === 7 ? t('Every week') : t('Every {n} days', { n: days })
  const keepLabel = (months: number) =>
    months === 0 ? t('Forever') : months === 12 ? t('At least a year') : t('At least {n} months', { n: months })

  const blocked = $derived(app.folders.some((f) => f.permission !== 'granted'))
  const foldersValue = $derived.by(() => {
    if (app.folders.length === 0) return t('No folders chosen yet.')
    if (blocked) return t('XkyHold needs your permission to read your folders again.')
    const names = [...new Set(app.folders.map((f) => f.folder.group ?? f.folder.name))].sort((a, b) => a.localeCompare(b))
    return names.length > 3 ? t('{names} and {n} more', { names: names.slice(0, 3).join(', '), n: names.length - 3 }) : names.join(', ')
  })
  const driveValue = $derived(
    !app.connected
      ? t('Not signed in to Google')
      : app.missing
        ? t('Your backup was not found there')
        : [app.repoName, app.account].filter(Boolean).join(' · '),
  )

  // To the top and the title on opening a page; back to its line after.
  let before: Page | null = null
  $effect(() => {
    const page = app.page
    const from = untrack(() => before)
    before = page
    if (page === from) return
    confirmForget = false
    void tick().then(() => {
      if (page) window.scrollTo(0, 0)
      document.getElementById(page ? 'page-title' : `line-${from}`)?.focus()
    })
  })
  // Leaving Settings and coming back shows the list.
  $effect(() => () => void (app.page = null))
</script>

{#if app.page}
  <div class="head">
    <button class="back" onclick={() => (app.page = null)}><Icon name="back" size={18} />{t('Settings')}</button>
    <h1 id="page-title" tabindex="-1">{t(TITLES[app.page].label)}</h1>
  </div>
  {#if app.page === 'folders'}
    <section class="card stack"><Folders /></section>
  {:else if app.page === 'drive'}
    <section class="card stack">
      <div>
        <p class="small muted">{t('Google account')}</p>
        <p class="full">{app.account ?? (app.connected ? t('Signed in') : t('Not signed in'))}</p>
        {#if app.account && !app.connected}<p class="small warn">{t('Not signed in')}</p>{/if}
      </div>
      <div>
        <p class="small muted">{t('Backup')}</p>
        <p class="full">{app.repoName}</p>
      </div>
      {#if !app.connected}
        <div><button class="btn primary" onclick={signIn}>{t('Continue with Google')}</button></div>
      {/if}
    </section>
  {:else if app.page === 'password'}
    <Password />
  {:else if app.page === 'about'}
    <About />
  {:else}
    <section class="card stack">
      <p>
        {t('Removes XkyHold’s settings from this browser. Your backup stays in Google Drive, and you can connect to it again with your password.')}
      </p>
      {#if !confirmForget}
        <div><button class="btn danger" onclick={() => (confirmForget = true)}>{t('Remove from this browser…')}</button></div>
      {:else}
        <div class="row">
          <button class="btn danger" onclick={forgetDevice}>{t('Yes, remove')}</button>
          <button class="btn" onclick={() => (confirmForget = false)}>{t('Cancel')}</button>
        </div>
      {/if}
    </section>
  {/if}
{:else}
  {#if canBackUp()}
    <section class="stack tight">
      <h2 class="group-title">{t('Backup')}</h2>
      <div class="group">
        <Row
          icon="folder"
          id="line-folders"
          label={t('Folders to save')}
          value={foldersValue}
          warn={blocked || app.folders.length === 0}
          open={() => (app.page = 'folders')}
        />
        <Row icon="bell" label={t('Remind me to back up')} control="remind" value={t('XkyHold never starts a backup by itself.')}>
          <select id="remind" value={app.remindDays} onchange={(e) => savePreferences({ remindDays: Number(e.currentTarget.value) })}>
            {#each REMINDER_CHOICES as days (days)}<option value={days}>{reminderLabel(days)}</option>{/each}
          </select>
        </Row>
        <Row
          icon="layers"
          label={t('Keep backups')}
          control="keep"
          value={app.keepMonths === 0 ? '' : t('Older ones go to the Google Drive trash for 30 days.')}
        >
          <select id="keep" value={app.keepMonths} onchange={(e) => savePreferences({ keepMonths: Number(e.currentTarget.value) })}>
            {#each KEEP_CHOICES as months (months)}<option value={months}>{keepLabel(months)}</option>{/each}
          </select>
        </Row>
      </div>
    </section>
  {/if}

  <section class="stack tight">
    <h2 class="group-title">{t('This browser')}</h2>
    <div class="group">
      <Row icon="globe" label={t('Language')} control="lang">
        <select id="lang" value={i18n.lang} onchange={(e) => setLanguage(e.currentTarget.value as Lang)}>
          {#each LANGUAGES as language (language.id)}<option value={language.id}>{language.name}</option>{/each}
        </select>
      </Row>
    </div>
  </section>

  <section class="stack tight">
    <h2 class="group-title">{t('Data and account')}</h2>
    <div class="group">
      <Row
        icon="cloud"
        id="line-drive"
        label={t('Google Drive')}
        value={driveValue}
        warn={!app.connected || app.missing}
        open={() => (app.page = 'drive')}
      />
      {#if app.readOnly}
        <Row
          icon="lock"
          label={t('Password')}
          value={t('The password of this backup is changed in the app that made it, XkyHold-wd or XkyHold-lx.')}
        />
      {:else}
        <Row icon="lock" id="line-password" label={t('Password')} value={t('Not asked in this browser')} open={() => (app.page = 'password')} />
      {/if}
      <Row
        icon="remove"
        id="line-remove"
        label={t('Remove from this browser')}
        value={t('Your backup stays in Google Drive.')}
        open={() => (app.page = 'remove')}
      />
    </div>
  </section>

  <section class="stack tight">
    <h2 class="group-title">{t('Help')}</h2>
    <div class="group">
      <Row
        icon="mail"
        label={t('Report a problem')}
        value={t('By email, and you see everything it has.')}
        open={() => (app.reporting = true)}
      />
      <Row icon="star" label={t('What’s new')} open={() => (app.newsOpen = 'all')} />
      <Row
        icon="info"
        id="line-about"
        label={t('About')}
        value={update.newer && update.version && update.version !== __APP_VERSION__
          ? t('Version {v} is available', { v: update.version })
          : update.newer
            ? t('A new version is available.')
            : t('Version {v}', { v: __APP_VERSION__ })}
        open={() => (app.page = 'about')}
      />
    </div>
  </section>

  {#if app.connected}
    <!-- Last, and outside the groups, so that nobody has to look for it. -->
    <button class="btn block" onclick={disconnect} disabled={!!app.job || app.opening}>{t('Sign out of Google')}</button>
  {/if}
{/if}

<style>
  .head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .head h1:focus {
    outline: none;
  }

  .back {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin-left: -5px;
    padding: 4px 8px 4px 0;
    font: inherit;
    font-size: 0.9375rem;
    color: var(--accent);
    background: none;
    border: 0;
    border-radius: var(--radius-sm);
    cursor: pointer;
  }

  .back:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .group-title {
    margin: 0 4px;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--muted);
  }

  .group {
    overflow: hidden;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }

  .full {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .warn {
    color: var(--warn);
  }
</style>
