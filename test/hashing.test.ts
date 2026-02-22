import { describe, expect, it } from 'vitest';

import {
  normalizeRedditUsername,
  normalizeXHandle,
  redditIdentifierHash,
  xIdentifierHash
} from '$lib/server/crypto';

describe('x hash helpers', () => {
  it('normalizes handles and hashes x:<lowercase_handle>', () => {
    expect(normalizeXHandle('@JaCk')).toBe('jack');
    expect(xIdentifierHash('@JaCk')).toBe('e707c6bab7cf03949e89d6f9754078510b26b450c2ea85502256bd96974b7409');
  });

  it('rejects invalid handles', () => {
    expect(() => normalizeXHandle('bad-handle')).toThrow('invalid_handle');
  });
});

describe('reddit hash helpers', () => {
  it('normalizes usernames and hashes reddit:<lowercase_username>', () => {
    expect(normalizeRedditUsername('/u/SpEz')).toBe('spez');
    expect(redditIdentifierHash('/u/SpEz')).toBe(
      '0cae5d9b6bafe978e0a777b6f33ee328e06300ed377950e509a54e112f098b76'
    );
  });
});
