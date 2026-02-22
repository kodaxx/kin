<script lang="ts">
  import kinverifyImage from '../assets/kin-extension.png';

  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Container from '$lib/components/Container.svelte';

  export let data: {
    loggedIn: boolean;
    hasLinkedX: boolean;
    linkedXHandle: string | null;
  };

  $: primaryCta = data.loggedIn
    ? { href: '/dashboard', label: 'Go to dashboard' }
    : { href: '/verify', label: 'Login with World ID' };

  const secondaryCta = { href: 'https://example.com/kin-extension', label: 'Add Extension' };
</script>

<div
  class="relative min-h-screen overflow-hidden bg-[radial-gradient(1200px_540px_at_50%_-140px,rgba(170,128,240,0.26),transparent_62%),radial-gradient(720px_420px_at_20%_24%,rgba(110,72,215,0.15),transparent_70%),linear-gradient(180deg,#40206f_0%,#23103f_42%,#140824_100%)] py-6 sm:py-8"
>

  <Container className="space-y-20 pb-10 text-slate-100">
    <section class="grid gap-8 pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <div class="space-y-6">
        <!-- <Badge className="border-kin-300/40 bg-kin-500/15 text-kin-100">Human proof for social</Badge> -->

        <h1 class="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Verified Humans for Social Media.
        </h1>

        <p class="max-w-2xl text-lg leading-relaxed text-slate-300">
          Bots and AI accounts are getting better at looking real. Kin adds a clear way to show you are human so
          people can trust who they are talking to on social media.
        </p>

        <div class="flex flex-col gap-3 sm:flex-row">
          <Button href={primaryCta.href} variant="primary" size="lg">{primaryCta.label}</Button>
          <Button href={secondaryCta.href} variant="secondary" size="lg">{secondaryCta.label}</Button>
        </div>

        <p class="text-sm font-medium text-slate-400">
          Kin works alongside X blue checks. It does not prove who you are, only that you are a real human.
        </p>
      </div>

      <div class="grid gap-4">
        <Card tone="dark" className="space-y-4">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-400">Live profile status</p>
            <Badge className="border-kin-300/40 bg-kin-500/15 text-[11px] text-kin-100">Kin verified</Badge>
          </div>

          <div class="rounded-xl border border-kin-400/25 bg-slate-950/70 p-4">
            <div class="flex items-start justify-between">
              <div>
                <p class="font-semibold text-white">@{data.linkedXHandle ?? 'realhuman'}</p>
                <p class="text-sm text-slate-400">Confirmed genuine human</p>
              </div>
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-kin-600 text-sm font-semibold text-white"
                aria-label="verified"
              >
                ✓
              </span>
            </div>
          </div>
        </Card>

        <!-- <Card tone="dark" className="space-y-3">
          <p class="text-sm font-medium text-slate-400">Feed cleanup preview</p>
          <div class="grid gap-2">
            <div class="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
              Verified humans prioritized
            </div>
            <div class="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-300">
              Likely bot and AI noise reduced
            </div>
          </div>
        </Card> -->
      </div>
    </section>

    <section id="how-it-works" aria-labelledby="how-it-works-title" class="space-y-6 scroll-mt-24">
      <div class="space-y-1">
        <h2 id="how-it-works-title" class="text-3xl font-semibold tracking-tight text-white">How Kin works</h2>
        <p class="text-slate-300">Three simple steps to stand out from bots and AI accounts.</p>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <Card tone="dark" className="space-y-3">
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-kin-300">Step 1</p>
          <h3 class="text-xl font-semibold text-white">Confirm you are a real human</h3>
          <p class="text-slate-300">Login with World ID once. Kin checks humanness, not your personal identity.</p>
        </Card>

        <Card tone="dark" className="space-y-3">
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-kin-300">Step 2</p>
          <h3 class="text-xl font-semibold text-white">Connect your socials</h3>
          <p class="text-slate-300">Link the accounts you already use so your human badge appears where it matters.</p>
        </Card>

        <Card tone="dark" className="space-y-3">
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-kin-300">Step 3</p>
          <h3 class="text-xl font-semibold text-white">Stand out from bots</h3>
          <p class="text-slate-300">Kin-powered tools can highlight genuine humans and filter likely bot noise.</p>
        </Card>
      </div>
    </section>

    <section aria-labelledby="trust-title" class="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      <Card tone="dark" className="space-y-4">
        <h2 id="trust-title" class="text-3xl font-semibold tracking-tight text-white">Privacy, without complexity</h2>
        <p class="text-slate-300">Kin keeps it simple: prove you are human while keeping personal identity private.</p>
        <ul class="space-y-3 text-slate-200">
          <li class="rounded-lg border border-kin-400/25 bg-kin-500/10 px-3 py-2">
            Kin is not an identity card and does not display personal details.
          </li>
          <li class="rounded-lg border border-kin-400/25 bg-kin-500/10 px-3 py-2">
            No creepy behavior tracking required to use the extension.
          </li>
          <li class="rounded-lg border border-kin-400/25 bg-kin-500/10 px-3 py-2">
            You can unlink your account anytime.
          </li>
        </ul>
      </Card>

      <img
        src={kinverifyImage}
        alt="Verified human accounts, everywhere"
        class="h-auto w-full"
        loading="lazy"
        decoding="async"
      />
    </section>

    <section id="features" aria-labelledby="features-title" class="space-y-6 scroll-mt-24">
      <div class="space-y-1">
        <h2 id="features-title" class="text-3xl font-semibold tracking-tight text-white">Product features</h2>
        <p class="text-slate-300">Built to make social feeds feel human again, starting with X.</p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <Card tone="dark" className="space-y-2">
          <h3 class="text-xl font-semibold text-white">Human badge for social context</h3>
          <p class="text-slate-300">Show a clear real-human badge where people decide who to trust.</p>
        </Card>

        <Card tone="dark" className="space-y-2">
          <h3 class="text-xl font-semibold text-white">Cut through bot and AI noise</h3>
          <p class="text-slate-300">Quickly prioritize genuine humans and reduce low-trust accounts in your feed.</p>
        </Card>

        <Card tone="dark" className="space-y-2">
          <h3 class="text-xl font-semibold text-white">Works with existing trust markers</h3>
          <p class="text-slate-300">Blue checks, profile context, and Kin can all exist together.</p>
        </Card>

        <Card tone="dark" className="space-y-2">
          <h3 class="text-xl font-semibold text-white">More platforms coming</h3>
          <p class="text-slate-300">Kin starts on X today and is built to expand to other social platforms.</p>
        </Card>
      </div>
    </section>

    <section id="kin-social" aria-labelledby="kin-social-title" class="space-y-6">
      <div class="space-y-1">
        <h2 id="kin-social-title" class="text-3xl font-semibold tracking-tight text-white">Kin Social</h2>
        <p class="text-slate-300">
          If Kin is <span class="font-semibold text-white">verified humans for social media</span>, then
          Kin Social is <span class="font-semibold text-white">social media for verified humans</span>.
        </p>
      </div>

      <div class="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card tone="dark" className="space-y-4">
          <h3 class="text-xl font-semibold text-white">A microblogging platform built for verified humans</h3>
          <p class="text-slate-300">
            Kin Social is a microblogging platform where only users verified with World ID can join.
            That means every account starts with proof of being a genuine human.
          </p>
          <p class="text-slate-300">
            You can start by bringing Kin’s verification layer to the platforms you already love and
            use, or dive in head first with a platform built around the idea from day one.
          </p>

          <div class="flex flex-wrap gap-2">
            <Badge className="border-kin-400/35 bg-kin-500/15 text-kin-100">World ID verified members</Badge>
            <Badge className="border-kin-400/35 bg-kin-500/15 text-kin-100">Microblogging</Badge>
            <Badge className="border-kin-400/35 bg-kin-500/15 text-kin-100">Real-human community</Badge>
          </div>

          <div class="pt-1">
            <Button
              href="https://kinsocial.in"
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
              className="border border-kin-300/35 text-kin-100 hover:bg-kin-500/10 hover:text-white"
            >
              Visit kinsocial.in
            </Button>
          </div>
        </Card>

        <Card tone="dark" className="space-y-3">
          <h3 class="text-lg font-semibold text-white">Two ways to jump in</h3>

          <div class="rounded-xl border border-kin-400/25 bg-slate-950/70 p-4">
            <p class="text-sm font-semibold uppercase tracking-[0.14em] text-kin-300">Start with Kin</p>
            <p class="mt-2 font-semibold text-white">Add real-human status to the platforms you use now</p>
            <p class="mt-1 text-sm text-slate-300">
              Keep your existing social accounts and use Kin + the extension to make real people easier
              to spot.
            </p>
          </div>

          <div class="rounded-xl border border-kin-400/25 bg-slate-950/70 p-4">
            <p class="text-sm font-semibold uppercase tracking-[0.14em] text-kin-300">Start with Kin Social</p>
            <p class="mt-2 font-semibold text-white">Join a platform built around verified humans</p>
            <p class="mt-1 text-sm text-slate-300">
              Try a microblogging network where only World ID verified users can participate.
            </p>
          </div>
        </Card>
      </div>
    </section>

    <section id="extension" class="rounded-3xl border border-kin-400/35 bg-gradient-to-br from-kin-900/50 via-[#12091f] to-black/70 px-6 py-10 text-center sm:px-10">
      <p class="text-sm font-semibold uppercase tracking-[0.18em] text-kin-200">Real people deserve better feeds</p>
      <h2 class="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Add real-human status to your social account.
      </h2>
      <p class="mx-auto mt-3 max-w-2xl text-slate-300">
        Login once, add the extension, and make it easier to spot genuine humans in a bot-heavy timeline.
      </p>

      <div class="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href={primaryCta.href} variant="primary" size="lg">{primaryCta.label}</Button>
        <Button href={secondaryCta.href} variant="secondary" size="lg">{secondaryCta.label}</Button>
      </div>
    </section>

    <footer class="flex flex-col items-center justify-between gap-3 border-t border-kin-900/70 pt-8 text-sm text-slate-400 sm:flex-row">
      <p>Kin. Verified Humans for Social Media.</p>
      <div class="flex items-center gap-4">
        <a class="transition hover:text-white" href="/terms">Terms</a>
        <a class="transition hover:text-white" href="/privacy">Privacy</a>
        <a class="transition hover:text-white" href="/contact">Contact</a>
      </div>
    </footer>
  </Container>
</div>
