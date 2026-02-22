import { redirect } from '@sveltejs/kit';

import { getLinkedAccountsForUser } from '$lib/server/repositories';

export const load = async ({ locals, url }) => {
  if (!locals.user) {
    throw redirect(302, '/verify');
  }

  const linkedAccounts = await getLinkedAccountsForUser(locals.user.id);

  return {
    worldVerified: true,
    linkedAccounts,
    linked: url.searchParams.get('linked'),
    unlinked: url.searchParams.get('unlinked'),
    error: url.searchParams.get('error')
  };
};
