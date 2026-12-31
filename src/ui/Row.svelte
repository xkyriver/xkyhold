<script lang="ts">
  // One line of a group in Settings: a name, what it is set to, and either a control
  // (children) or an arrow to its own page (`open`).
  import type { Snippet } from 'svelte'
  import Icon from './Icon.svelte'

  let {
    icon,
    label,
    value = '',
    warn = false,
    id,
    control,
    open,
    children,
  }: {
    icon?: Parameters<typeof Icon>[1]['name']
    label: string
    value?: string
    /** The value is a problem to look at. */
    warn?: boolean
    id?: string
    /** The id of the control in `children`, for its label. */
    control?: string
    open?: () => void
    children?: Snippet
  } = $props()
</script>

{#snippet text()}
  {#if icon}<span class="icon"><Icon name={icon} /></span>{/if}
  <span class="text">
    {#if control}<label for={control}>{label}</label>{:else}<span>{label}</span>{/if}
    {#if value}<span class="value small" class:warn>{#if warn}<span aria-hidden="true">!&nbsp;</span>{/if}{value}</span>{/if}
  </span>
{/snippet}

{#if open}
  <button class="line" {id} onclick={open}>
    {@render text()}
    <Icon name="next" size={18} />
  </button>
{:else}
  <div class="line" class:roomy={control && value} {id}>
    {@render text()}
    {@render children?.()}
  </div>
{/if}

<style>
  .line {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 56px;
    margin: 0;
    padding: 10px 16px;
    font: inherit;
    font-weight: 500;
    text-align: left;
    color: var(--text);
    background: none;
    border: 0;
    border-top: 1px solid var(--border);
  }

  .line:first-child {
    border-top: 0;
  }

  button.line {
    cursor: pointer;
  }

  button.line:hover {
    background: var(--surface-2);
  }

  .line:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }

  .icon {
    display: flex;
    color: var(--accent);
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .text label {
    margin: 0;
    font-size: inherit;
    font-weight: inherit;
  }

  .value {
    font-weight: 400;
    color: var(--muted);
    overflow-wrap: anywhere;
  }

  .value.warn {
    color: var(--warn);
  }

  .line :global(select) {
    flex: none;
    width: 204px;
    max-width: 50%;
    padding: 7px 32px 7px 10px;
    font-size: 0.9375rem;
  }

  /* On a phone, a name with a note leaves no room for a list beside it. */
  @media (max-width: 520px) {
    .line.roomy {
      flex-wrap: wrap;
    }

    .roomy .text {
      flex-basis: calc(100% - 34px);
    }

    .line.roomy :global(select) {
      width: calc(100% - 34px);
      max-width: none;
      margin-left: 34px;
    }
  }
</style>
