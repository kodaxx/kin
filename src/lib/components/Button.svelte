<script lang="ts">
  export let href: string | undefined = undefined;
  export let type: 'button' | 'submit' | 'reset' = 'button';
  export let variant: 'primary' | 'secondary' | 'ghost' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let disabled = false;
  export let className = '';
  export let target: '_blank' | '_self' | '_parent' | '_top' | undefined = undefined;
  export let rel: string | undefined = undefined;

  $: variantClasses =
    variant === 'primary'
      ? 'bg-kin-600 text-white hover:bg-kin-500 active:bg-kin-700 shadow-[0_12px_24px_-12px_rgba(79,42,201,0.65)]'
      : variant === 'secondary'
        ? 'border border-kin-300 bg-kin-50 text-kin-900 hover:border-kin-400 hover:bg-white active:bg-kin-100'
        : 'border border-transparent bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200';

  $: sizeClasses =
    size === 'sm'
      ? 'h-9 px-3 text-sm'
      : size === 'lg'
        ? 'h-12 px-5 text-base'
        : 'h-10 px-4 text-sm';

  $: sharedClasses = `inline-flex items-center justify-center whitespace-nowrap rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kin-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses} ${sizeClasses} ${disabled ? 'pointer-events-none opacity-60' : ''} ${className}`;
</script>

{#if href}
  <a
    href={disabled ? undefined : href}
    class={sharedClasses}
    target={target}
    rel={rel}
    aria-disabled={disabled ? 'true' : undefined}
    on:click
  >
    <slot />
  </a>
{:else}
  <button type={type} class={sharedClasses} disabled={disabled} on:click>
    <slot />
  </button>
{/if}
