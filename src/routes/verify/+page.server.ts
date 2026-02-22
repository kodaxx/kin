import { redirect } from '@sveltejs/kit';

import { getWorldConfig } from '$lib/server/config';

export const load = ({ locals }) => {
  if (locals.user) {
    throw redirect(302, '/dashboard');
  }

  const world = getWorldConfig();

  return {
    worldAppId: world.appId,
    worldAction: world.action
  };
};
