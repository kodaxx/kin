<script lang="ts">
  export let variant: 'verified' | 'neutral' = 'verified';
  export let className = '';

  $: variantClasses =
    variant === 'verified'
      ? 'border-kin-300 bg-kin-100 text-kin-300'
      : 'border-slate-200 bg-white text-slate-600';

  $: classes = `inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${variantClasses} ${className}`;
</script>

<span class={classes}>
  <slot />
</span>
