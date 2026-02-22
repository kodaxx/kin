import type { PageServerLoad } from './$types';

import { getLinkedAccountsForUser } from '$lib/server/repositories';

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.user) {
    return {
      hasLinkedX: false,
      linkedXHandle: null,
      linked: url.searchParams.get('linked'),
      unlinked: url.searchParams.get('unlinked')
    };
  }

  const linkedAccounts = await getLinkedAccountsForUser(locals.user.id);
  const activeX = linkedAccounts.find((account) => account.platform === 'x' && account.status === 'active');

  return {
    hasLinkedX: Boolean(activeX),
    linkedXHandle: activeX?.handleNormalized ?? null,
    linked: url.searchParams.get('linked'),
    unlinked: url.searchParams.get('unlinked')
  };
};
