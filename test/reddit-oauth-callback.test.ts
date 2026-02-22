import { beforeEach, describe, expect, it, vi } from 'vitest';

const consumeOAuthRequest = vi.fn();
const upsertLinkedRedditAccount = vi.fn();
const upsertVerifiedIdentity = vi.fn();
const revokeVerifiedIdentity = vi.fn();
const regenerateRegistrySnapshot = vi.fn();
const scheduleRegistryRegeneration = vi.fn();
const exchangeRedditAuthorizationCode = vi.fn();
const fetchRedditUserIdentity = vi.fn();

vi.mock('$lib/server/repositories', () => ({
  consumeOAuthRequest,
  upsertLinkedRedditAccount,
  upsertVerifiedIdentity,
  revokeVerifiedIdentity
}));

vi.mock('$lib/server/registry', () => ({
  regenerateRegistrySnapshot,
  scheduleRegistryRegeneration
}));

vi.mock('$lib/server/reddit', () => ({
  exchangeRedditAuthorizationCode,
  fetchRedditUserIdentity
}));

const { GET } = await import('../src/routes/api/oauth/reddit/callback/+server');

describe('GET /api/oauth/reddit/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects invalid or expired state', async () => {
    consumeOAuthRequest.mockResolvedValue(null);

    await expect(
      GET({
        locals: {
          user: {
            id: 'kin-user-1',
            worldNullifierHash: '0xnullifier'
          }
        },
        url: new URL('http://localhost/api/oauth/reddit/callback?code=abc&state=expired')
      } as never)
    ).rejects.toMatchObject({
      status: 302,
      location: '/dashboard?error=oauth_state_invalid'
    });

    expect(exchangeRedditAuthorizationCode).not.toHaveBeenCalled();
    expect(fetchRedditUserIdentity).not.toHaveBeenCalled();
  });
});
