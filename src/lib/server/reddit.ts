import { Buffer } from 'node:buffer';

import { getRedditConfig } from '$lib/server/config';
import { normalizeRedditUsername } from '$lib/server/crypto';

export const buildRedditAuthorizeUrl = (params: { state: string }): string => {
  const config = getRedditConfig();
  const url = new URL('https://www.reddit.com/api/v1/authorize');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', params.state);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('duration', 'temporary');
  url.searchParams.set('scope', config.scopes);

  return url.toString();
};

const readJson = async <T>(response: Response): Promise<T | null> => {
  const body = (await response.json().catch(() => null)) as T | null;
  return body;
};

export const exchangeRedditAuthorizationCode = async (
  code: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ accessToken: string }> => {
  const config = getRedditConfig();
  const basic = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64');

  const response = await fetchImpl('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      authorization: `Basic ${basic}`,
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent': config.userAgent
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: config.redirectUri
    })
  });

  const body = await readJson<{ access_token?: string; error?: string }>(response);
  if (!response.ok || !body?.access_token) {
    throw new Error(body?.error ?? 'token_exchange_failed');
  }

  return { accessToken: body.access_token };
};

export const fetchRedditUserIdentity = async (
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ userId: string; handleNormalized: string }> => {
  const config = getRedditConfig();

  const response = await fetchImpl('https://oauth.reddit.com/api/v1/me', {
    headers: {
      authorization: `Bearer ${accessToken}`,
      'user-agent': config.userAgent
    }
  });

  const body = await readJson<{
    id?: string;
    name?: string;
    error?: string;
    message?: string;
  }>(response);

  const userId = body?.id;
  const username = body?.name;

  if (!response.ok || !userId || !username) {
    throw new Error(body?.error ?? body?.message ?? 'identity_fetch_failed');
  }

  return {
    userId,
    handleNormalized: normalizeRedditUsername(username)
  };
};
