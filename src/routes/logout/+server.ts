import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { clearSessionCookie, destroySession } from '$lib/server/session';

export const POST: RequestHandler = async ({ locals, cookies }) => {
  if (locals.sessionId) {
    await destroySession(cookies, locals.sessionId);
  } else {
    clearSessionCookie(cookies);
  }

  throw redirect(303, '/');
};

export const GET: RequestHandler = async () => {
  throw redirect(303, '/');
};
