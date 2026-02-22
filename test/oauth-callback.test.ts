import { beforeEach, describe, expect, it, vi } from 'vitest';

const consumeOAuthRequest = vi.fn();
const upsertLinkedXAccount = vi.fn();
const upsertVerifiedIdentity = vi.fn();
const revokeVerifiedIdentity = vi.fn();
const scheduleRegistryRegeneration = vi.fn();
const exchangeXAuthorizationCode = vi.fn();
const fetchXUserIdentity = vi.fn();

vi.mock('$lib/server/repositories', () => ({
  consumeOAuthRequest,
  upsertLinkedXAccount,
  upsertVerifiedIdentity,
  revokeVerifiedIdentity
}));

vi.mock('$lib/server/registry', () => ({
  scheduleRegistryRegeneration
}));

vi.mock('$lib/server/x', () => ({
  exchangeXAuthorizationCode,
  fetchXUserIdentity
}));

const { GET } = await import('../src/routes/api/oauth/x/callback/+server');

describe('GET /api/oauth/x/callback', () => {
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
        url: new URL('http://localhost/api/oauth/x/callback?code=abc&state=expired')
      } as never)
    ).rejects.toMatchObject({
      status: 302,
      location: '/dashboard?error=oauth_state_invalid'
    });

    expect(exchangeXAuthorizationCode).not.toHaveBeenCalled();
    expect(fetchXUserIdentity).not.toHaveBeenCalled();
  });
});
