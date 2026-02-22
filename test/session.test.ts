import { beforeEach, describe, expect, it, vi } from 'vitest';

const getValidSessionUser = vi.fn();

vi.mock('$lib/server/repositories', () => ({
  createSessionRecord: vi.fn(),
  deleteSession: vi.fn(),
  getValidSessionUser
}));

const { loadSessionFromCookies } = await import('../src/lib/server/session');

const makeCookies = (sessionId: string | undefined) => ({
  get: vi.fn((name: string) => (name === 'kin_session' ? sessionId : undefined)),
  set: vi.fn(),
  delete: vi.fn()
});

describe('session loading', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('clears non-uuid session cookies before querying db', async () => {
    const cookies = makeCookies('cmlpf3t3q0000g3y909kp95fv');

    const session = await loadSessionFromCookies(cookies as never);

    expect(session).toBeNull();
    expect(getValidSessionUser).not.toHaveBeenCalled();
    expect(cookies.delete).toHaveBeenCalledTimes(1);
  });

  it('clears cookie when db returns invalid uuid error', async () => {
    const cookies = makeCookies('2f4538af-bb78-4c04-b44f-df032f95fc35');
    getValidSessionUser.mockRejectedValueOnce({ code: '22P02' });

    const session = await loadSessionFromCookies(cookies as never);

    expect(session).toBeNull();
    expect(cookies.delete).toHaveBeenCalledTimes(1);
  });
});
