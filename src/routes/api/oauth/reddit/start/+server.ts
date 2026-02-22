import { redirect } from '@sveltejs/kit';

import { requireUser } from '$lib/server/auth';
import { OAUTH_TTL_MINUTES } from '$lib/server/constants';
import { randomBase64Url } from '$lib/server/crypto';
import { createOAuthRequest } from '$lib/server/repositories';
import { buildRedditAuthorizeUrl } from '$lib/server/reddit';

export const GET = async ({ locals }) => {
  const user = requireUser(locals);

  const state = randomBase64Url(32);
  const codeVerifier = randomBase64Url(64);
  const expiresAt = new Date(Date.now() + OAUTH_TTL_MINUTES * 60 * 1000);

  await createOAuthRequest(user.id, 'reddit', state, codeVerifier, expiresAt);

  const authorizeUrl = buildRedditAuthorizeUrl({ state });
  throw redirect(302, authorizeUrl);
};
