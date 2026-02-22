import { createHash, randomBytes } from 'node:crypto';

export const sha256Hex = (input: string): string =>
  createHash('sha256').update(input).digest('hex');

export const base64UrlEncode = (value: Buffer): string =>
  value
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

export const randomBase64Url = (byteLength: number): string => base64UrlEncode(randomBytes(byteLength));

export const codeChallengeForVerifier = (codeVerifier: string): string =>
  base64UrlEncode(createHash('sha256').update(codeVerifier).digest());

export const normalizeXHandle = (handle: string): string => {
  const normalized = handle.trim().toLowerCase().replace(/^@/, '');
  if (!/^[a-z0-9_]{1,15}$/.test(normalized)) {
    throw new Error('invalid_handle');
  }

  return normalized;
};

export const xIdentifierHash = (handle: string): string => sha256Hex(`x:${normalizeXHandle(handle)}`);

export const normalizeRedditUsername = (username: string): string => {
  const normalized = username.trim().toLowerCase().replace(/^\/?u\//, '');
  if (!/^[a-z0-9_-]{1,32}$/.test(normalized)) {
    throw new Error('invalid_reddit_username');
  }

  return normalized;
};

export const redditIdentifierHash = (username: string): string =>
  sha256Hex(`reddit:${normalizeRedditUsername(username)}`);
