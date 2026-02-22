import type { PoolClient } from 'pg';

import { query, withTransaction } from '$lib/server/db/client';

export type SocialPlatform = 'x' | 'reddit';

export type KinUser = {
  id: string;
  worldNullifierHash: string;
};

export type SessionUser = {
  sessionId: string;
  kinUserId: string;
  worldNullifierHash: string;
  expiresAt: Date;
};

export type OAuthRequest = {
  id: string;
  kinUserId: string;
  platform: SocialPlatform;
  state: string;
  codeVerifier: string;
  expiresAt: Date;
};

export type LinkedAccount = {
  id: string;
  kinUserId: string;
  platform: SocialPlatform;
  platformUserId: string;
  handleNormalized: string;
  status: 'active' | 'revoked';
  createdAt: Date;
  updatedAt: Date;
  revokedAt: Date | null;
};

export type RegistrySnapshot = {
  id: string;
  platform: string;
  version: number;
  generatedAt: Date;
  etag: string;
  hashCount: number;
  payloadJson: unknown;
};

export const upsertKinUserByNullifier = async (worldNullifierHash: string): Promise<KinUser> => {
  const { rows } = await query<{ id: string; world_nullifier_hash: string }>(
    `
      INSERT INTO kin_users (world_nullifier_hash)
      VALUES ($1)
      ON CONFLICT (world_nullifier_hash)
      DO UPDATE SET updated_at = NOW()
      RETURNING id, world_nullifier_hash
    `,
    [worldNullifierHash]
  );

  return {
    id: rows[0].id,
    worldNullifierHash: rows[0].world_nullifier_hash
  };
};

export const createSessionRecord = async (
  sessionId: string,
  kinUserId: string,
  expiresAt: Date
): Promise<void> => {
  await query(
    `
      INSERT INTO sessions (id, kin_user_id, expires_at)
      VALUES ($1, $2, $3)
    `,
    [sessionId, kinUserId, expiresAt.toISOString()]
  );
};

export const getValidSessionUser = async (sessionId: string): Promise<SessionUser | null> => {
  const { rows } = await query<{
    session_id: string;
    kin_user_id: string;
    world_nullifier_hash: string;
    expires_at: Date;
  }>(
    `
      SELECT
        sessions.id AS session_id,
        sessions.kin_user_id,
        kin_users.world_nullifier_hash,
        sessions.expires_at
      FROM sessions
      INNER JOIN kin_users ON kin_users.id = sessions.kin_user_id
      WHERE sessions.id = $1
        AND sessions.expires_at > NOW()
      LIMIT 1
    `,
    [sessionId]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    sessionId: row.session_id,
    kinUserId: row.kin_user_id,
    worldNullifierHash: row.world_nullifier_hash,
    expiresAt: row.expires_at
  };
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  await query('DELETE FROM sessions WHERE id = $1', [sessionId]);
};

export const createOAuthRequest = async (
  kinUserId: string,
  platform: SocialPlatform,
  state: string,
  codeVerifier: string,
  expiresAt: Date
): Promise<void> => {
  await query(
    `
      INSERT INTO oauth_requests (kin_user_id, platform, state, code_verifier, expires_at)
      VALUES ($1, $2, $3, $4, $5)
    `,
    [kinUserId, platform, state, codeVerifier, expiresAt.toISOString()]
  );
};

export const consumeOAuthRequest = async (
  platform: SocialPlatform,
  state: string
): Promise<OAuthRequest | null> => {
  const { rows } = await query<{
    id: string;
    kin_user_id: string;
    platform: SocialPlatform;
    state: string;
    code_verifier: string;
    expires_at: Date;
  }>(
    `
      UPDATE oauth_requests
      SET consumed_at = NOW(), updated_at = NOW()
      WHERE platform = $1
        AND state = $2
        AND consumed_at IS NULL
        AND expires_at > NOW()
      RETURNING id, kin_user_id, platform, state, code_verifier, expires_at
    `,
    [platform, state]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    kinUserId: row.kin_user_id,
    platform: row.platform,
    state: row.state,
    codeVerifier: row.code_verifier,
    expiresAt: row.expires_at
  };
};

export const getLinkedAccountsForUser = async (kinUserId: string): Promise<LinkedAccount[]> => {
  const { rows } = await query<{
    id: string;
    kin_user_id: string;
    platform: SocialPlatform;
    platform_user_id: string;
    handle_normalized: string;
    status: 'active' | 'revoked';
    created_at: Date;
    updated_at: Date;
    revoked_at: Date | null;
  }>(
    `
      SELECT
        id,
        kin_user_id,
        platform,
        platform_user_id,
        handle_normalized,
        status,
        created_at,
        updated_at,
        revoked_at
      FROM linked_accounts
      WHERE kin_user_id = $1
      ORDER BY updated_at DESC
    `,
    [kinUserId]
  );

  return rows.map((row) => ({
    id: row.id,
    kinUserId: row.kin_user_id,
    platform: row.platform,
    platformUserId: row.platform_user_id,
    handleNormalized: row.handle_normalized,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    revokedAt: row.revoked_at
  }));
};

type UpsertLinkedAccountResult = {
  linked: LinkedAccount;
  previousHandle: string | null;
};

const loadCurrentLinkedAccount = async (
  client: PoolClient,
  kinUserId: string,
  platform: SocialPlatform
): Promise<{ handle_normalized: string; status: 'active' | 'revoked' } | null> => {
  const { rows } = await client.query<{
    handle_normalized: string;
    status: 'active' | 'revoked';
  }>(
    `
      SELECT handle_normalized, status
      FROM linked_accounts
      WHERE kin_user_id = $1 AND platform = $2
      LIMIT 1
    `,
    [kinUserId, platform]
  );

  return rows[0] ?? null;
};

const ensureHandleAvailable = async (
  client: PoolClient,
  kinUserId: string,
  platform: SocialPlatform,
  handleNormalized: string
): Promise<void> => {
  const { rows } = await client.query<{ kin_user_id: string }>(
    `
      SELECT kin_user_id
      FROM linked_accounts
      WHERE platform = $1
        AND handle_normalized = $2
        AND status = 'active'
      LIMIT 1
    `,
    [platform, handleNormalized]
  );

  if (rows.length > 0 && rows[0].kin_user_id !== kinUserId) {
    throw new Error('handle_already_linked');
  }
};

export const upsertLinkedAccount = async (params: {
  kinUserId: string;
  platform: SocialPlatform;
  platformUserId: string;
  handleNormalized: string;
}): Promise<UpsertLinkedAccountResult> =>
  withTransaction(async (client) => {
    await ensureHandleAvailable(client, params.kinUserId, params.platform, params.handleNormalized);

    const current = await loadCurrentLinkedAccount(client, params.kinUserId, params.platform);

    const { rows } = await client.query<{
      id: string;
      kin_user_id: string;
      platform: SocialPlatform;
      platform_user_id: string;
      handle_normalized: string;
      status: 'active' | 'revoked';
      created_at: Date;
      updated_at: Date;
      revoked_at: Date | null;
    }>(
      `
        INSERT INTO linked_accounts (
          kin_user_id,
          platform,
          platform_user_id,
          handle_normalized,
          status,
          revoked_at,
          updated_at
        )
        VALUES ($1, $2, $3, $4, 'active', NULL, NOW())
        ON CONFLICT (kin_user_id, platform)
        DO UPDATE SET
          platform_user_id = EXCLUDED.platform_user_id,
          handle_normalized = EXCLUDED.handle_normalized,
          status = 'active',
          revoked_at = NULL,
          updated_at = NOW()
        RETURNING
          id,
          kin_user_id,
          platform,
          platform_user_id,
          handle_normalized,
          status,
          created_at,
          updated_at,
          revoked_at
      `,
      [params.kinUserId, params.platform, params.platformUserId, params.handleNormalized]
    );

    const row = rows[0];

    return {
      previousHandle: current?.handle_normalized ?? null,
      linked: {
        id: row.id,
        kinUserId: row.kin_user_id,
        platform: row.platform,
        platformUserId: row.platform_user_id,
        handleNormalized: row.handle_normalized,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        revokedAt: row.revoked_at
      }
    };
  });

export const upsertLinkedXAccount = async (params: {
  kinUserId: string;
  platformUserId: string;
  handleNormalized: string;
}): Promise<UpsertLinkedAccountResult> => upsertLinkedAccount({ ...params, platform: 'x' });

export const upsertLinkedRedditAccount = async (params: {
  kinUserId: string;
  platformUserId: string;
  handleNormalized: string;
}): Promise<UpsertLinkedAccountResult> => upsertLinkedAccount({ ...params, platform: 'reddit' });

export const revokeLinkedAccountForUser = async (
  kinUserId: string,
  platform: SocialPlatform
): Promise<LinkedAccount | null> => {
  const { rows } = await query<{
    id: string;
    kin_user_id: string;
    platform: SocialPlatform;
    platform_user_id: string;
    handle_normalized: string;
    status: 'active' | 'revoked';
    created_at: Date;
    updated_at: Date;
    revoked_at: Date | null;
  }>(
    `
      UPDATE linked_accounts
      SET status = 'revoked', revoked_at = NOW(), updated_at = NOW()
      WHERE kin_user_id = $1 AND platform = $2 AND status = 'active'
      RETURNING
        id,
        kin_user_id,
        platform,
        platform_user_id,
        handle_normalized,
        status,
        created_at,
        updated_at,
        revoked_at
    `,
    [kinUserId, platform]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    kinUserId: row.kin_user_id,
    platform: row.platform,
    platformUserId: row.platform_user_id,
    handleNormalized: row.handle_normalized,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    revokedAt: row.revoked_at
  };
};

export const revokeLinkedXForUser = async (kinUserId: string): Promise<LinkedAccount | null> =>
  revokeLinkedAccountForUser(kinUserId, 'x');

export const revokeLinkedRedditForUser = async (
  kinUserId: string
): Promise<LinkedAccount | null> => revokeLinkedAccountForUser(kinUserId, 'reddit');

export const upsertVerifiedIdentity = async (
  kinUserId: string,
  platform: SocialPlatform,
  identifierHash: string
): Promise<void> => {
  await query(
    `
      INSERT INTO verified_identities (
        kin_user_id,
        platform,
        identifier_hash,
        status,
        revoked_at,
        updated_at
      )
      VALUES ($1, $2, $3, 'active', NULL, NOW())
      ON CONFLICT (kin_user_id, platform)
      DO UPDATE SET
        identifier_hash = EXCLUDED.identifier_hash,
        status = 'active',
        revoked_at = NULL,
        updated_at = NOW()
    `,
    [kinUserId, platform, identifierHash]
  );
};

export const revokeVerifiedIdentity = async (
  kinUserId: string,
  platform: SocialPlatform,
  identifierHash: string
): Promise<void> => {
  await query(
    `
      UPDATE verified_identities
      SET status = 'revoked', revoked_at = NOW(), updated_at = NOW()
      WHERE kin_user_id = $1 AND platform = $2 AND identifier_hash = $3
    `,
    [kinUserId, platform, identifierHash]
  );
};

export const listActiveIdentityHashes = async (platform: SocialPlatform): Promise<string[]> => {
  const { rows } = await query<{ identifier_hash: string }>(
    `
      SELECT identifier_hash
      FROM verified_identities
      WHERE platform = $1 AND status = 'active'
      ORDER BY identifier_hash ASC
    `,
    [platform]
  );

  return rows.map((row) => row.identifier_hash);
};

export const insertRegistrySnapshot = async (params: {
  platform: string;
  version: number;
  generatedAt: Date;
  etag: string;
  hashCount: number;
  payloadJson: unknown;
}): Promise<RegistrySnapshot> => {
  const { rows } = await query<{
    id: string;
    platform: string;
    version: number;
    generated_at: Date;
    etag: string;
    hash_count: number;
    payload_json: unknown;
  }>(
    `
      INSERT INTO registry_snapshots (
        platform,
        version,
        generated_at,
        etag,
        hash_count,
        payload_json,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, NOW())
      RETURNING id, platform, version, generated_at, etag, hash_count, payload_json
    `,
    [
      params.platform,
      params.version,
      params.generatedAt.toISOString(),
      params.etag,
      params.hashCount,
      JSON.stringify(params.payloadJson)
    ]
  );

  const row = rows[0];
  return {
    id: row.id,
    platform: row.platform,
    version: row.version,
    generatedAt: row.generated_at,
    etag: row.etag,
    hashCount: row.hash_count,
    payloadJson: row.payload_json
  };
};

export const getLatestRegistrySnapshot = async (platform: string): Promise<RegistrySnapshot | null> => {
  const { rows } = await query<{
    id: string;
    platform: string;
    version: number;
    generated_at: Date;
    etag: string;
    hash_count: number;
    payload_json: unknown;
  }>(
    `
      SELECT id, platform, version, generated_at, etag, hash_count, payload_json
      FROM registry_snapshots
      WHERE platform = $1
      ORDER BY generated_at DESC
      LIMIT 1
    `,
    [platform]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    platform: row.platform,
    version: row.version,
    generatedAt: row.generated_at,
    etag: row.etag,
    hashCount: row.hash_count,
    payloadJson: row.payload_json
  };
};

export const cleanupExpiredRows = async (): Promise<void> => {
  await query('DELETE FROM oauth_requests WHERE expires_at <= NOW()');
  await query('DELETE FROM sessions WHERE expires_at <= NOW()');
};
