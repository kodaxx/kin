import { Buffer } from 'node:buffer';

import { getXConfig } from '$lib/server/config';
import { normalizeXHandle } from '$lib/server/crypto';

export const buildXAuthorizeUrl = (params: { state: string; codeChallenge: string }): string => {
  const config = getXConfig();
  const url = new URL('https://twitter.com/i/oauth2/authorize');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('scope', config.scopes);
  url.searchParams.set('state', params.state);
  url.searchParams.set('code_challenge', params.codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');

  return url.toString();
};

const readJson = async <T>(response: Response): Promise<T | null> => {
  const body = (await response.json().catch(() => null)) as T | null;
  return body;
};

export const exchangeXAuthorizationCode = async (
  code: string,
  codeVerifier: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ accessToken: string }> => {
  const config = getXConfig();
  const basic = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64');

  const response = await fetchImpl('https://api.x.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      authorization: `Basic ${basic}`
    },
    body: new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      code_verifier: codeVerifier
    })
  });

  const body = await readJson<{ access_token?: string; error?: string }>(response);
  if (!response.ok || !body?.access_token) {
    throw new Error(body?.error ?? 'token_exchange_failed');
  }

  return { accessToken: body.access_token };
};

export const fetchXUserIdentity = async (
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ userId: string; handleNormalized: string }> => {
  const response = await fetchImpl('https://api.x.com/2/users/me?user.fields=username', {
    headers: {
      authorization: `Bearer ${accessToken}`
    }
  });

  const body = await readJson<{
    data?: {
      id?: string;
      username?: string;
    };
    error?: string;
  }>(response);

  const userId = body?.data?.id;
  const username = body?.data?.username;

  if (!response.ok || !userId || !username) {
    throw new Error(body?.error ?? 'identity_fetch_failed');
  }

  return {
    userId,
    handleNormalized: normalizeXHandle(username)
  };
};
