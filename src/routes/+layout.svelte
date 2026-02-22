<script lang="ts">
  import { page } from '$app/stores';

  import '../app.css';

  import Button from '$lib/components/Button.svelte';
  import Container from '$lib/components/Container.svelte';

  export let data: {
    loggedIn: boolean;
  };

  $: isHome = $page.url.pathname === '/';
  $: isDashboard = $page.url.pathname === '/dashboard';
  $: isVerify = $page.url.pathname === '/verify';
  $: isDarkRoute = isHome || isDashboard || isVerify;
  $: navLinkClass = isDarkRoute
    ? 'inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kin-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0818]'
    : 'kin-nav-link';
</script>

<div class={`relative min-h-screen ${isDarkRoute ? 'bg-[#140824]' : ''}`}>
  {#if !isDarkRoute}
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top,rgba(127,94,249,0.2),transparent_56%)]"
    ></div>
  {/if}

  <header
    class={`sticky top-0 z-40 backdrop-blur-xl ${
      isDarkRoute ? 'border-b border-kin-500/25 bg-[#0f0818]/85' : 'border-b border-kin-200/70 bg-white/85'
    }`}
  >
    <Container as="nav" className="flex h-16 items-center gap-4">
      <a href="/" class={`text-2xl font-bold tracking-tight ${isDarkRoute ? 'text-kin-200' : 'text-kin-800'}`}>
        Kin
      </a>

      <span class={`hidden text-sm font-medium lg:inline ${isDarkRoute ? 'text-slate-300' : 'text-slate-500'}`}>
        Verified Humans for Social Media
      </span>

      <div class="ml-auto hidden items-center gap-1 md:flex">
        <a class={navLinkClass} href="/#how-it-works">How it works</a>
        <a class={navLinkClass} href="/#features">Features</a>
        <a class={navLinkClass} href="/#extension">Extension</a>
        <a class={navLinkClass} href="/#kin-social">Kin Social</a>
      </div>

      <div class="ml-auto flex items-center gap-2 md:ml-2">
        {#if data.loggedIn}
          <Button href="/dashboard" variant="secondary" size="sm">Dashboard</Button>
          <form method="POST" action="/logout">
            <Button type="submit" variant="ghost" size="sm">Logout</Button>
          </form>
        {:else}
          <Button href="/verify" variant="primary" size="sm">Login with World ID</Button>
        {/if}
      </div>
    </Container>

    <div
      class={`md:hidden ${
        isDarkRoute
          ? 'border-t border-kin-500/20 bg-[#120a1f]/90'
          : 'border-t border-kin-100/90 bg-white/95'
      }`}
    >
      <Container className="flex gap-1 overflow-x-auto py-2">
        <a class={navLinkClass} href="/#how-it-works">How it works</a>
        <a class={navLinkClass} href="/#features">Features</a>
        <a class={navLinkClass} href="/#extension">Extension</a>
        <a class={navLinkClass} href="/#kin-social">Kin Social</a>
      </Container>
    </div>
  </header>

  <main class={isDarkRoute ? 'pb-0 pt-0' : 'pb-16 pt-8 sm:pt-10'}>
    <slot />
  </main>
</div>
