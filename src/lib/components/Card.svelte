<script lang="ts">
  export let tone: 'default' | 'soft' | 'inset' | 'dark' = 'default';
  export let className = '';

  $: toneClasses =
    tone === 'soft'
      ? 'border-kin-200 bg-gradient-to-b from-white to-kin-50/70'
      : tone === 'dark'
        ? 'border-kin-500/30 bg-slate-950/55 backdrop-blur-sm'
      : tone === 'inset'
        ? 'border-kin-200/80 bg-kin-50/70'
        : 'border-kin-200 bg-white';

  $: classes = `rounded-2xl border p-6 shadow-sm ${toneClasses} ${className}`;
</script>

<div class={classes}>
  <slot />
</div>
