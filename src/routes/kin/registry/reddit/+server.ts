import { json } from '@sveltejs/kit';

import { checkRateLimit } from '$lib/server/rate-limit';
import { extractRegistryPayload, getFreshRegistrySnapshot } from '$lib/server/registry';

const cacheControl = 'public, max-age=60, stale-while-revalidate=120';

export const GET = async ({ request, getClientAddress }) => {
  const rate = checkRateLimit(getClientAddress());
  if (!rate.allowed) {
    return json(
      { ok: false, error: 'rate_limited' },
      {
        status: 429,
        headers: {
          'retry-after': String(rate.retryAfterSeconds)
        }
      }
    );
  }

  const snapshot = await getFreshRegistrySnapshot('reddit');
  const payload = extractRegistryPayload(snapshot);
  const ifNoneMatch = request.headers.get('if-none-match');

  const headers = {
    etag: snapshot.etag,
    'cache-control': cacheControl,
    'content-type': 'application/json; charset=utf-8'
  };

  if (ifNoneMatch && ifNoneMatch === snapshot.etag) {
    return new Response(null, {
      status: 304,
      headers
    });
  }

  return json(payload, {
    headers
  });
};
