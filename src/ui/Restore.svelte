<script lang="ts">
  // Pick a backup by date, browse its folders, tick what to bring back.
  import type { Snapshot, TreeEntry } from '../engine/repo'
  import { formatBytes } from '../lib/format'
  import { fileCount, formatWhen, t } from '../lib/i18n.svelte'
  import {
    app,
    retryOpen,
    caps,
    checkSnapshot,
    explain,
    forgetBackup,
    loadTree,
    lostSession,
    restoreAsZip,
    restoreToFolder,
    signIn,
    stopJob,
  } from '../state/app.svelte'
  import Loading from './Loading.svelte'
  import MissingBackup from './MissingBackup.svelte'

  interface Level {
    name: string
    entries: TreeEntry[]
  }

  let snapshot = $state.raw<Snapshot | null>(null)
  let path = $state.raw<Level[]>([])
  let ticked = $state<Record<string, boolean>>({})
  let loading = $state(false)
  let error = $state<string | null>(null)
  /** The last error was the Google session running out. */
  let expired = $state(false)

  async function signInAgain() {
    if (await signIn()) {
      error = null
      expired = false
    } else error = app.error ?? error
  }

  const newestFirst = $derived([...app.snapshots].reverse())
  const level = $derived(path.at(-1))
  const chosen = $derived(level ? level.entries.filter((e) => ticked[e.name]) : [])
  const working = $derived(app.job?.kind === 'restore' || app.job?.kind === 'check')

  function open(s: Snapshot) {
    snapshot = s
    ticked = {}
    // The chosen folders appear as the top level of the backup.
    path = [{ name: formatWhen(s.time), entries: s.roots.map((r) => ({ name: r.name, type: 'dir', subtree: r.tree })) }]
  }

  async function enter(entry: TreeEntry) {
    if (entry.type !== 'dir' || loading) return
    loading = true
    error = null
    try {
      const entries = await loadTree(entry.subtree)
      // Folders first, then files, each by name.
      entries.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1))
      path = [...path, { name: entry.name, entries }]
      ticked = {}
    } catch (err) {
      expired = lostSession(err)
      error = explain(err)
    } finally {
      loading = false
    }
  }

  function goTo(index: number) {
    path = path.slice(0, index + 1)
    ticked = {}
  }

  function back() {
    if (path.length > 1) goTo(path.length - 2)
    else snapshot = null
  }

  const toggleAll = (on: boolean) => (ticked = on && level ? Object.fromEntries(level.entries.map((e) => [e.name, true])) : {})
</script>

{#if working && app.job}
  <section class="card center stack">
    <h1>{app.job.kind === 'check' ? t('Checking your backup…') : t('Restoring…')}</h1>
    <p class="muted">{fileCount(app.job.files)} · {formatBytes(app.job.bytes)}</p>
    <p class="small muted current">{app.job.current || ' '}</p>
    <div><button class="btn" onclick={stopJob}>{t('Stop')}</button></div>
  </section>
{:else if app.missing}
  <MissingBackup />
{:else if !app.loaded}
  <section class="card stack">
    <h1>{t('Restore')}</h1>
    {#if app.opening}
      <Loading label={t('Opening your backup…')} />
    {:else}
      <p class="muted">{app.connected ? t('Your backup could not be opened.') : t('Connect to Google Drive to back up or restore.')}</p>
    {/if}
    {#if !app.opening && !app.connected}
      <div><button class="btn primary" onclick={signIn}>{t('Continue with Google')}</button></div>
    {:else if !app.opening}
      <div><button class="btn primary" onclick={retryOpen}>{t('Try again')}</button></div>
    {/if}
  </section>
{:else if !snapshot}
  <section class="card stack">
    <h1>{t('Restore')}</h1>
    {#if newestFirst.length === 0}
      <p class="muted">{t('There is nothing to restore yet.')}</p>
      {#if app.readOnly || !caps.folderAccess}
        <div><button class="btn" onclick={forgetBackup}>{t('Choose another backup')}</button></div>
      {/if}
    {:else}
      <p class="muted">{t('Pick a date to see what is inside.')}</p>
      <ul class="list">
        {#each newestFirst as s (s.id)}
          <li>
            <button class="pick grow" onclick={() => open(s)}>
              <strong>{formatWhen(s.time)}</strong>
              <span class="small muted">
                {fileCount(s.stats.files)} · {formatBytes(s.stats.bytes)}{#if app.damage[s.id] === 'lost'}&nbsp;· {t('incomplete')}{/if}
              </span>
            </button>
            <button class="link small" onclick={() => checkSnapshot(s)} disabled={!!app.job}>{t('Check')}</button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{:else if level}
  <section class="card stack">
    <nav class="crumbs small" aria-label={t('Location')}>
      {#each path as crumb, i}
        {#if i > 0}<span class="muted">›</span>{/if}
        {#if i < path.length - 1}
          <button class="link" onclick={() => goTo(i)}>{crumb.name}</button>
        {:else}
          <strong>{crumb.name}</strong>
        {/if}
      {/each}
    </nav>

    {#if level.entries.length === 0}
      <p class="muted">{t('This folder is empty.')}</p>
    {:else}
      <div class="row between small">
        {#if loading}<Loading />{:else}<span class="muted">{t('Tick the files and folders you want back.')}</span>{/if}
        <button class="link" onclick={() => toggleAll(chosen.length < level.entries.length)}>
          {chosen.length < level.entries.length ? t('Select all') : t('Select none')}
        </button>
      </div>
      <ul class="list">
        {#each level.entries as entry (entry.name)}
          <li>
            <input type="checkbox" bind:checked={ticked[entry.name]} aria-label={entry.name} />
            {#if entry.type === 'dir'}
              <button class="pick grow" onclick={() => enter(entry)} disabled={loading}>
                <span>📁 {entry.name}</span>
                {#if entry.mount}<span class="small muted">{t('another disk, not in the backup')}</span>{/if}
              </button>
              <span class="muted" aria-hidden="true">›</span>
            {:else if entry.type === 'symlink'}
              <span class="grow">↪ {entry.name}</span>
              <span class="small muted">{t('link')}</span>
            {:else}
              <span class="grow">{entry.name}</span>
              <span class="small muted">{formatBytes(entry.size)}</span>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}

    {#if error}
      <div class="banner warn" role="alert">
        <span>{error}</span>
        {#if expired}
          <button class="btn" onclick={signInAgain}>{t('Sign in again')}</button>
        {/if}
      </div>
    {/if}

    <div class="row between">
      <button class="btn" onclick={back}>{t('Back')}</button>
      <div class="row">
        <button
          class="btn"
          class:primary={!caps.folderAccess}
          onclick={() => restoreAsZip(chosen)}
          disabled={chosen.length === 0 || !!app.job}
        >
          {t('Download as .zip')}
        </button>
        {#if caps.folderAccess}
          <button class="btn primary" onclick={() => restoreToFolder(chosen)} disabled={chosen.length === 0 || !!app.job}>
            {chosen.length === 0 ? t('Restore to a folder…') : t('Restore {n} to a folder…', { n: chosen.length })}
          </button>
        {/if}
      </div>
    </div>
    <p class="small muted">
      {#if caps.folderAccess}
        {t('Files restored to a folder get today’s date. A .zip keeps their original dates.')}
      {:else}
        {t('The .zip file keeps the original dates of your files.')}
      {/if}
    </p>
  </section>
{/if}

<style>
  .pick {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 2px 0;
    font: inherit;
    color: inherit;
    text-align: left;
    background: none;
    border: 0;
    cursor: pointer;
  }

  .pick:hover strong,
  .pick:hover span:first-child {
    color: var(--accent);
  }

  .crumbs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .current {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  input[type='checkbox'] {
    width: 18px;
    height: 18px;
    accent-color: var(--accent);
  }
</style>
