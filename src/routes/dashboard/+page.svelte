<script lang="ts">
  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Container from '$lib/components/Container.svelte';

  type LinkedAccount = {
    id: string;
    platform: 'x' | 'reddit';
    handleNormalized: string;
    status: 'active' | 'revoked';
  };

  export let data: {
    worldVerified: boolean;
    linkedAccounts: LinkedAccount[];
    linked: string | null;
    unlinked: string | null;
    error: string | null;
  };

  let unlinking = false;
  let unlinkError = '';

  const unlinkX = async (): Promise<void> => {
    unlinkError = '';
    unlinking = true;
    try {
      const response = await fetch('/api/oauth/x/unlink', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({})
      });

      const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
      if (!response.ok || !payload?.ok) {
        throw new Error('unlink_failed');
      }

      window.location.href = '/dashboard?unlinked=x';
    } catch (error) {
      unlinkError = error instanceof Error ? error.message : 'unlink_failed';
    } finally {
      unlinking = false;
    }
  };

  let activeX: LinkedAccount | undefined;

  $: activeX = data.linkedAccounts.find((account) => account.platform === 'x' && account.status === 'active');
</script>

<div
  class="relative min-h-screen overflow-hidden bg-[radial-gradient(1200px_540px_at_50%_-140px,rgba(170,128,240,0.22),transparent_62%),radial-gradient(720px_420px_at_15%_24%,rgba(110,72,215,0.12),transparent_70%),linear-gradient(180deg,#40206f_0%,#23103f_42%,#140824_100%)] py-6 sm:py-8"
>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute right-[-120px] top-12 -z-10 h-80 w-80 rounded-full bg-kin-500/10 blur-3xl"
  ></div>

  <Container className="max-w-5xl text-slate-100">
    <section class="space-y-6">
      <Card tone="dark" className="space-y-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-2">
            <p class="text-sm font-semibold uppercase tracking-[0.16em] text-kin-200">Account center</p>
            <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Dashboard</h1>
            <p class="text-slate-300">Manage your real-human status and connected social accounts.</p>
          </div>

          {#if data.worldVerified}
            <Badge className="border-kin-300/40 bg-kin-500/15 text-kin-100">Human status active</Badge>
          {:else}
            <Badge className="border-amber-400/30 bg-amber-500/10 text-amber-200">Not verified yet</Badge>
          {/if}
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <Card tone="dark" className="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-white">X account</h2>
              {#if activeX}
                <span class="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-200">
                  Connected
                </span>
              {:else}
                <span class="rounded-full border border-slate-600 bg-slate-900/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
                  Not connected
                </span>
              {/if}
            </div>

            {#if activeX}
              <div class="rounded-xl border border-kin-400/25 bg-slate-950/70 p-4">
                <p class="text-lg font-semibold text-white">@{activeX.handleNormalized}</p>
                <p class="text-sm text-slate-400">Real-human status is active for this account.</p>
              </div>

              <Button
                type="button"
                variant="primary"
                className="border border-rose-500 bg-rose-600 text-white shadow-none hover:bg-rose-500 active:bg-rose-700 focus-visible:ring-rose-400"
                on:click={unlinkX}
                disabled={unlinking}
              >
                {unlinking ? 'Unlinking...' : 'Unlink X account'}
              </Button>
            {:else}
              <p class="text-slate-300">No X account linked yet.</p>
              <Button
                href="/api/oauth/x/start"
                variant="secondary"
                className="border-kin-300/35 bg-white/90 text-kin-900 hover:bg-white"
              >
                Link X account
              </Button>
            {/if}
          </Card>

          <Card tone="dark" className="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-white">Reddit account</h2>
              <span class="rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-amber-200">
                Coming soon
              </span>
            </div>

            <div class="rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
              <p class="text-base font-semibold text-white">Reddit linking is temporarily unavailable</p>
              <p class="mt-1 text-sm text-slate-300">
                We are waiting on Reddit developer app approval. The integration is built and will be enabled once approved.
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              className="cursor-not-allowed border-slate-600/80 bg-slate-900/50 text-slate-300 hover:bg-slate-900/50"
              disabled
            >
              Reddit linking coming soon
            </Button>
          </Card>
        </div>

        <div class="space-y-2">
          {#if data.linked === 'x'}
            <p class="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-200">
              X account linked successfully.
            </p>
          {/if}

          {#if data.unlinked === 'x'}
            <p class="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-200">
              X account unlinked.
            </p>
          {/if}

          {#if data.error}
            <p class="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200">
              Error: {data.error}
            </p>
          {/if}

          {#if unlinkError}
            <p class="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200">
              {unlinkError}
            </p>
          {/if}

        </div>
      </Card>
    </section>
  </Container>
</div>
