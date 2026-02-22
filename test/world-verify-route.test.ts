import { ZodError } from 'zod';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const parseWorldVerifyInput = vi.fn();
const verifyWorldProofCloud = vi.fn();
const upsertKinUserByNullifier = vi.fn();
const createSessionForUser = vi.fn();

vi.mock('$lib/server/world', () => ({
  parseWorldVerifyInput,
  verifyWorldProofCloud
}));

vi.mock('$lib/server/config', () => ({
  getWorldConfig: () => ({
    appId: 'app_test',
    action: 'kin_link',
    apiKey: 'secret'
  })
}));

vi.mock('$lib/server/repositories', () => ({
  upsertKinUserByNullifier
}));

vi.mock('$lib/server/session', () => ({
  createSessionForUser
}));

const { POST } = await import('../src/routes/api/worldid/verify/+server');

const buildEvent = (payload: unknown) =>
  ({
    request: new Request('http://localhost/api/worldid/verify', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    }),
    cookies: {
      get: vi.fn(),
      set: vi.fn(),
      delete: vi.fn()
    }
  }) as never;

describe('POST /api/worldid/verify', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects bad payload', async () => {
    parseWorldVerifyInput.mockImplementation(() => {
      throw new ZodError([]);
    });

    const response = await POST(buildEvent({ nope: true }));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ ok: false, error: 'bad_request' });
  });

  it('accepts valid payload when cloud verification succeeds', async () => {
    const payload = {
      proof: '0xproof',
      merkle_root: '0xroot',
      nullifier_hash: '0xnullifier',
      action: 'kin_link',
      signal: ''
    };

    parseWorldVerifyInput.mockReturnValue(payload);
    verifyWorldProofCloud.mockResolvedValue({ ok: true, status: 200, data: { success: true } });
    upsertKinUserByNullifier.mockResolvedValue({ id: 'kin-user-1' });
    createSessionForUser.mockResolvedValue('session-1');

    const response = await POST(buildEvent(payload));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(upsertKinUserByNullifier).toHaveBeenCalledWith('0xnullifier');
    expect(createSessionForUser).toHaveBeenCalled();
  });
});
