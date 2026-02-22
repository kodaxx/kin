import { hashSignal } from '@worldcoin/idkit-core/hashing';
import { z } from 'zod';

import { getWorldConfig } from '$lib/server/config';

const worldVerifyInputSchema = z.object({
  proof: z.union([
    z.string().min(1),
    z
      .object({
        proof: z.string().min(1),
        verification_level: z.string().optional()
      })
      .passthrough()
  ]),
  merkle_root: z.string().min(1),
  nullifier_hash: z.string().min(1),
  action: z.string().min(1),
  signal: z.string().optional().default(''),
  verification_level: z.string().optional()
});

export type WorldVerifyInput = z.infer<typeof worldVerifyInputSchema>;

export const parseWorldVerifyInput = (value: unknown): WorldVerifyInput =>
  worldVerifyInputSchema.parse(value);

const resolveProof = (
  proof: WorldVerifyInput['proof'],
  verificationLevel?: string
): { proof: string; verificationLevel?: string } => {
  if (typeof proof === 'string') {
    return { proof, verificationLevel };
  }

  return {
    proof: proof.proof,
    verificationLevel: proof.verification_level ?? verificationLevel
  };
};

const signalToHash = (signal: string): string => {
  return hashSignal(signal);
};

export const verifyWorldProofCloud = async (
  input: WorldVerifyInput,
  fetchImpl: typeof fetch = fetch
): Promise<{ ok: boolean; status: number; data: unknown }> => {
  const world = getWorldConfig();
  const endpoint = `https://developer.worldcoin.org/api/v2/verify/${world.appId}`;

  const { proof, verificationLevel } = resolveProof(input.proof, input.verification_level);
  const signalHash = signalToHash(input.signal ?? '');

  const payload: Record<string, string> = {
    proof,
    merkle_root: input.merkle_root,
    nullifier_hash: input.nullifier_hash,
    action: input.action
  };

  if (verificationLevel) {
    payload.verification_level = verificationLevel;
  }

  payload.signal_hash = signalHash;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${world.apiKey}`,
      'x-api-key': world.apiKey
    },
    body: JSON.stringify(payload)
  });

  const body = await response.json().catch(() => null);
  const explicitFailure =
    typeof body === 'object' &&
    body !== null &&
    (body as { success?: boolean; verified?: boolean }).success === false;
  const explicitNotVerified =
    typeof body === 'object' &&
    body !== null &&
    (body as { success?: boolean; verified?: boolean }).verified === false;

  return {
    ok: response.ok && !explicitFailure && !explicitNotVerified,
    status: response.status,
    data: body
  };
};
