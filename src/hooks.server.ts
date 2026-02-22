import type { Handle } from '@sveltejs/kit';

import { loadSessionFromCookies } from '$lib/server/session';

export const handle: Handle = async ({ event, resolve }) => {
  const session = await loadSessionFromCookies(event.cookies);
  if (session) {
    event.locals.sessionId = session.sessionId;
    event.locals.user = {
      id: session.kinUserId,
      worldNullifierHash: session.worldNullifierHash
    };
  } else {
    event.locals.sessionId = null;
    event.locals.user = null;
  }

  return resolve(event);
};
