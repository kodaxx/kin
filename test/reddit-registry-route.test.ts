import { beforeEach, describe, expect, it, vi } from 'vitest';

const checkRateLimit = vi.fn();
const getFreshRegistrySnapshot = vi.fn();
const extractRegistryPayload = vi.fn();

vi.mock('$lib/server/rate-limit', () => ({
  checkRateLimit
}));

vi.mock('$lib/server/registry', () => ({
  getFreshRegistrySnapshot,
  extractRegistryPayload
}));

const { GET } = await import('../src/routes/kin/registry/reddit/+server');

const snapshot = {
  id: 'snapshot-1',
  platform: 'reddit',
  version: 1,
  generatedAt: new Date('2026-02-20T00:00:00.000Z'),
  etag: '"etag-value"',
  hashCount: 2,
  payloadJson: {}
};

const payload = {
  version: 1,
  platform: 'reddit',
  generated_at: '2026-02-20T00:00:00Z',
  hash_algo: 'sha256',
  namespace: 'reddit:',
  hashes: ['a', 'b']
};

describe('GET /kin/registry/reddit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimit.mockReturnValue({ allowed: true, retryAfterSeconds: 0 });
    getFreshRegistrySnapshot.mockResolvedValue(snapshot);
    extractRegistryPayload.mockReturnValue(payload);
  });

  it('returns schema-compliant payload with etag', async () => {
    const response = await GET({
      request: new Request('http://localhost/kin/registry/reddit'),
      getClientAddress: () => '127.0.0.1'
    } as never);

    expect(response.status).toBe(200);
    expect(response.headers.get('etag')).toBe('"etag-value"');
    await expect(response.json()).resolves.toEqual(payload);
  });

  it('returns 304 when if-none-match matches current etag', async () => {
    const response = await GET({
      request: new Request('http://localhost/kin/registry/reddit', {
        headers: {
          'if-none-match': '"etag-value"'
        }
      }),
      getClientAddress: () => '127.0.0.1'
    } as never);

    expect(response.status).toBe(304);
  });
});
