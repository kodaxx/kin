<script lang="ts">
  import { browser } from '$app/environment';

  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Container from '$lib/components/Container.svelte';

  type VerifyResult = {
    proof: string;
    merkle_root: string;
    nullifier_hash: string;
    verification_level?: string;
  };

  type IDKitInstance = {
    init: (config: {
      app_id: string;
      action: string;
      signal: string;
      handleVerify: (result: VerifyResult) => Promise<unknown>;
      onSuccess?: () => void;
      onError?: (error: unknown) => void;
    }) => void;
    open: () => Promise<void>;
  };

  export let data: { worldAppId: string; worldAction: string };

  let state: 'idle' | 'loading' | 'success' | 'error' = 'idle';
  let message = '';

  const worldLinks = {
    ios: 'https://apps.apple.com/us/app/world-app-worldcoin-wallet/id1560859847',
    android: 'https://play.google.com/store/apps/details?id=com.worldcoin',
    learnMore: 'https://world.org/world-id'
  };

  const startVerification = async (): Promise<void> => {
    if (!browser) {
      return;
    }

    state = 'loading';
    message = '';

    try {
      await import('@worldcoin/idkit-standalone');
      const globalWindow = window as Window & { IDKit?: IDKitInstance };
      const idkit = globalWindow.IDKit;
      if (!idkit) {
        throw new Error('idkit_not_loaded');
      }

      idkit.init({
        app_id: data.worldAppId,
        action: data.worldAction,
        signal: '',
        handleVerify: async (result) => {
          const response = await fetch('/api/worldid/verify', {
            method: 'POST',
            headers: {
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              proof: result.proof,
              merkle_root: result.merkle_root,
              nullifier_hash: result.nullifier_hash,
              verification_level: result.verification_level,
              action: data.worldAction,
              signal: ''
            })
          });

          const payload = (await response.json().catch(() => null)) as
            | { ok?: boolean; error?: string; details?: string | null }
            | null;

          if (!response.ok || !payload?.ok) {
            const details = payload?.details ? ` (${payload.details})` : '';
            throw new Error(`${payload?.error ?? 'invalid_proof'}${details}`);
          }

          return payload;
        },
        onSuccess: () => {
          state = 'success';
          message = 'Login complete. Redirecting to your dashboard...';
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 500);
        },
        onError: (error) => {
          state = 'error';
          message = error instanceof Error ? error.message : 'Verification canceled.';
        }
      });

      await idkit.open();
      if (state === 'loading') {
        state = 'success';
        message = 'Login complete. Redirecting to your dashboard...';
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 500);
      }
    } catch (error) {
      state = 'error';
      message = error instanceof Error ? error.message : 'Verification failed';
    }
  };
</script>

<div
  class="relative min-h-screen overflow-hidden bg-[radial-gradient(1200px_540px_at_50%_-140px,rgba(170,128,240,0.22),transparent_62%),radial-gradient(720px_420px_at_15%_24%,rgba(110,72,215,0.12),transparent_70%),linear-gradient(180deg,#40206f_0%,#23103f_42%,#140824_100%)] py-6 sm:py-8"
>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute left-[-140px] top-10 -z-10 h-80 w-80 rounded-full bg-kin-500/10 blur-3xl"
  ></div>

  <Container className="max-w-3xl text-slate-100">
    <section class="mx-auto w-full max-w-lg space-y-6">
      <Card tone="dark" className="space-y-5">
        <div class="space-y-2">
          <Badge className="border-kin-300/40 bg-kin-500/15 text-kin-100">Login step</Badge>
          <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Login with World ID</h1>
          <p class="text-slate-300">
            This confirms you are a genuine human so Kin can help separate real people from bots and AI
            accounts on X.
          </p>
        </div>

        <div class="rounded-xl border border-kin-400/25 bg-slate-950/70 p-4 text-sm text-slate-300">
          Kin works alongside X blue checks. It does not prove who you are, only that you are a real human.
        </div>

        <div class="flex justify-center">
          <Button
            type="button"
            size="lg"
            variant="primary"
            className="w-full max-w-sm"
            on:click={startVerification}
            disabled={state === 'loading'}
          >
            {state === 'loading' ? 'Opening World ID...' : 'Login with World ID'}
          </Button>
        </div>

        {#if message}
          <p
            class={state === 'error'
              ? 'rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200'
              : 'rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-200'}
          >
            {message}
          </p>
        {/if}
      </Card>

      <Card tone="dark" className="space-y-4">
        <h2 class="text-2xl font-semibold tracking-tight text-white">Don’t have World ID yet?</h2>
        <p class="text-slate-300">
          Download World App and follow the setup steps, then return here to login with World ID.
        </p>

        <div class="grid gap-3 sm:grid-cols-2">
          <Button
            href={worldLinks.ios}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            className="justify-center border-kin-300/35 bg-white/90 text-kin-900 hover:bg-white"
          >
            Download for iPhone
          </Button>
          <Button
            href={worldLinks.android}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            className="justify-center border-kin-300/35 bg-white/90 text-kin-900 hover:bg-white"
          >
            Download for Android
          </Button>
        </div>

        <p class="text-sm text-slate-300">
          New to this?
          <a
            href={worldLinks.learnMore}
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-kin-200 underline decoration-kin-300/50 underline-offset-4 transition hover:text-white"
          >
            Learn more about World ID
          </a>
        </p>
      </Card>
    </section>
  </Container>
</div>
