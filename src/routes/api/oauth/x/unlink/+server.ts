import { json } from '@sveltejs/kit';

import { requireUser } from '$lib/server/auth';
import { xIdentifierHash } from '$lib/server/crypto';
import { regenerateRegistrySnapshot, scheduleRegistryRegeneration } from '$lib/server/registry';
import { revokeLinkedXForUser, revokeVerifiedIdentity } from '$lib/server/repositories';

export const POST = async ({ locals }) => {
  const user = requireUser(locals);
  const revokedLink = await revokeLinkedXForUser(user.id);

  if (revokedLink) {
    await revokeVerifiedIdentity(user.id, 'x', xIdentifierHash(revokedLink.handleNormalized));
    await regenerateRegistrySnapshot('x');
    scheduleRegistryRegeneration('x');
  }

  return json({ ok: true });
};
