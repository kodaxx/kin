import { json } from '@sveltejs/kit';
import { ZodError } from 'zod';

import { getWorldConfig } from '$lib/server/config';
import { upsertKinUserByNullifier } from '$lib/server/repositories';
import { createSessionForUser } from '$lib/server/session';
import { parseWorldVerifyInput, verifyWorldProofCloud } from '$lib/server/world';

const cloudFailureDetails = (data: unknown): string | null => {
  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const body = data as Record<string, unknown>;
  const message =
    (typeof body.code === 'string' && body.code) ||
    (typeof body.detail === 'string' && body.detail) ||
    (typeof body.error === 'string' && body.error) ||
    null;

  return message;
};

export const POST = async ({ request, cookies }) => {
  try {
    const payload = parseWorldVerifyInput(await request.json());
    const world = getWorldConfig();

    if (payload.action !== world.action) {
      return json({ ok: false, error: 'invalid_action' }, { status: 400 });
    }

    const verification = await verifyWorldProofCloud(payload);
    if (!verification.ok) {
      const details = cloudFailureDetails(verification.data);
      if (details) {
        console.warn('world_verify_failed', details);
      } else {
        console.warn('world_verify_failed');
      }

      return json({ ok: false, error: 'invalid_proof', details }, { status: 400 });
    }

    const kinUser = await upsertKinUserByNullifier(payload.nullifier_hash);
    await createSessionForUser(cookies, kinUser.id);

    return json({ ok: true });
  } catch (error) {
    if (error instanceof ZodError) {
      return json({ ok: false, error: 'bad_request' }, { status: 400 });
    }

    console.error(error);
    return json({ ok: false, error: 'server_error' }, { status: 500 });
  }
};
