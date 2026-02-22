type Bucket = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 60_000;
const LIMIT = 120;
const buckets = new Map<string, Bucket>();

export const checkRateLimit = (key: string): { allowed: boolean; retryAfterSeconds: number } => {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, {
      count: 1,
      resetAt: now + WINDOW_MS
    });

    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= LIMIT) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000)
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
};
