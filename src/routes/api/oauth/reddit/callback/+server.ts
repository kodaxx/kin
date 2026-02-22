import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { requireUser } from '$lib/server/auth';
import { redditIdentifierHash } from '$lib/server/crypto';
import { regenerateRegistrySnapshot, scheduleRegistryRegeneration } from '$lib/server/registry';
import {
  consumeOAuthRequest,
  revokeVerifiedIdentity,
  upsertLinkedRedditAccount,
  upsertVerifiedIdentity
} from '$lib/server/repositories';
import { exchangeRedditAuthorizationCode, fetchRedditUserIdentity } from '$lib/server/reddit';

const redirectWithError = (code: string): never => {
  throw redirect(302, `/dashboard?error=${encodeURIComponent(code)}`);
};

export const GET: RequestHandler = async ({ locals, url }) => {
  const user = requireUser(locals);

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  if (!code || !state) {
    return redirectWithError('oauth_missing_params');
  }

  const oauthRequest = await consumeOAuthRequest('reddit', state);
  if (!oauthRequest || oauthRequest.kinUserId !== user.id) {
    return redirectWithError('oauth_state_invalid');
  }

  try {
    const token = await exchangeRedditAuthorizationCode(code);
    const identity = await fetchRedditUserIdentity(token.accessToken);

    const linkedResult = await upsertLinkedRedditAccount({
      kinUserId: user.id,
      platformUserId: identity.userId,
      handleNormalized: identity.handleNormalized
    });

    if (
      linkedResult.previousHandle &&
      linkedResult.previousHandle !== linkedResult.linked.handleNormalized
    ) {
      await revokeVerifiedIdentity(user.id, 'reddit', redditIdentifierHash(linkedResult.previousHandle));
    }

    await upsertVerifiedIdentity(
      user.id,
      'reddit',
      redditIdentifierHash(linkedResult.linked.handleNormalized)
    );
    await regenerateRegistrySnapshot('reddit');
    scheduleRegistryRegeneration('reddit');

    throw redirect(302, '/dashboard?linked=reddit');
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      'location' in error
    ) {
      throw error;
    }

    const message = error instanceof Error ? error.message : 'oauth_failed';

    if (message === 'handle_already_linked') {
      return redirectWithError('handle_already_linked');
    }

    const maybeCode = (error as { code?: string }).code;
    if (maybeCode === '23505') {
      return redirectWithError('handle_already_linked');
    }

    return redirectWithError('oauth_failed');
  }
};
