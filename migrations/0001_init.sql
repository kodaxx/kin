CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'link_status') THEN
    CREATE TYPE link_status AS ENUM ('active', 'revoked');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS kin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  world_nullifier_hash TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kin_user_id UUID NOT NULL REFERENCES kin_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS oauth_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kin_user_id UUID NOT NULL REFERENCES kin_users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('x')),
  state TEXT UNIQUE NOT NULL,
  code_verifier TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS oauth_requests_state_platform_idx ON oauth_requests(state, platform);

CREATE TABLE IF NOT EXISTS linked_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kin_user_id UUID NOT NULL REFERENCES kin_users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('x')),
  platform_user_id TEXT NOT NULL,
  handle_normalized TEXT NOT NULL,
  status link_status NOT NULL DEFAULT 'active',
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (kin_user_id, platform)
);
CREATE UNIQUE INDEX IF NOT EXISTS linked_accounts_platform_handle_active_uidx
  ON linked_accounts(platform, handle_normalized)
  WHERE status = 'active';
CREATE UNIQUE INDEX IF NOT EXISTS linked_accounts_platform_user_active_uidx
  ON linked_accounts(platform, platform_user_id)
  WHERE status = 'active';

CREATE TABLE IF NOT EXISTS verified_identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kin_user_id UUID NOT NULL REFERENCES kin_users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('x')),
  identifier_hash TEXT NOT NULL,
  status link_status NOT NULL DEFAULT 'active',
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (platform, identifier_hash),
  UNIQUE (kin_user_id, platform)
);
CREATE INDEX IF NOT EXISTS verified_identities_platform_status_idx
  ON verified_identities(platform, status);

CREATE TABLE IF NOT EXISTS registry_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  version INTEGER NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL,
  etag TEXT UNIQUE NOT NULL,
  hash_count INTEGER NOT NULL,
  payload_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS registry_snapshots_platform_generated_idx
  ON registry_snapshots(platform, generated_at DESC);
