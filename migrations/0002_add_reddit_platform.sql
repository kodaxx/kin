ALTER TABLE oauth_requests
  DROP CONSTRAINT IF EXISTS oauth_requests_platform_check;
ALTER TABLE oauth_requests
  ADD CONSTRAINT oauth_requests_platform_check CHECK (platform IN ('x', 'reddit'));

ALTER TABLE linked_accounts
  DROP CONSTRAINT IF EXISTS linked_accounts_platform_check;
ALTER TABLE linked_accounts
  ADD CONSTRAINT linked_accounts_platform_check CHECK (platform IN ('x', 'reddit'));

ALTER TABLE verified_identities
  DROP CONSTRAINT IF EXISTS verified_identities_platform_check;
ALTER TABLE verified_identities
  ADD CONSTRAINT verified_identities_platform_check CHECK (platform IN ('x', 'reddit'));
