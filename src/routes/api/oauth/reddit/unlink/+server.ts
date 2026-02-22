import { json } from '@sveltejs/kit';

import { requireUser } from '$lib/server/auth';
import { redditIdentifierHash } from '$lib/server/crypto';
import { regenerateRegistrySnapshot, scheduleRegistryRegeneration } from '$lib/server/registry';
import { revokeLinkedRedditForUser, revokeVerifiedIdentity } from '$lib/server/repositories';

export const POST = async ({ locals }) => {
  const user = requireUser(locals);
  const revokedLink = await revokeLinkedRedditForUser(user.id);

  if (revokedLink) {
    await revokeVerifiedIdentity(user.id, 'reddit', redditIdentifierHash(revokedLink.handleNormalized));
    await regenerateRegistrySnapshot('reddit');
    scheduleRegistryRegeneration('reddit');
  }

  return json({ ok: true });
};
