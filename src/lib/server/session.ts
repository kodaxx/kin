import type { Cookies } from '@sveltejs/kit';

import { SESSION_COOKIE_NAME, SESSION_TTL_SECONDS } from '$lib/server/constants';
import { createSessionRecord, deleteSession, getValidSessionUser } from '$lib/server/repositories';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const cookieOptions = (expiresAt: Date) => ({
  path: '/',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  expires: expiresAt,
  maxAge: SESSION_TTL_SECONDS
});

export const clearSessionCookie = (cookies: Cookies): void => {
  cookies.delete(SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });
};

export const createSessionForUser = async (cookies: Cookies, kinUserId: string): Promise<string> => {
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await createSessionRecord(sessionId, kinUserId, expiresAt);
  cookies.set(SESSION_COOKIE_NAME, sessionId, cookieOptions(expiresAt));
  return sessionId;
};

export const destroySession = async (cookies: Cookies, sessionId: string): Promise<void> => {
  await deleteSession(sessionId);
  clearSessionCookie(cookies);
};

export const loadSessionFromCookies = async (cookies: Cookies) => {
  const sessionId = cookies.get(SESSION_COOKIE_NAME);
  if (!sessionId) {
    return null;
  }

  if (!UUID_PATTERN.test(sessionId)) {
    clearSessionCookie(cookies);
    return null;
  }

  try {
    const session = await getValidSessionUser(sessionId);
    if (!session) {
      clearSessionCookie(cookies);
      return null;
    }

    return session;
  } catch (error) {
    const pgError = error as { code?: string };
    if (pgError.code === '22P02') {
      clearSessionCookie(cookies);
      return null;
    }

    throw error;
  }
};
