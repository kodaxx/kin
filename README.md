# Kin (SvelteKit + Postgres)

Kin verifies unique humans with World ID, links social accounts (X and Reddit), and publishes hash-only platform registries for extension consumption.

## Stack

- Svelte 5 + SvelteKit (single frontend/backend project)
- PostgreSQL
- SQL migrations (`scripts/migrate.ts` + `migrations/*.sql`)
- World ID IDKit standalone on client + World Cloud Verification on server
- X OAuth 2.0 Authorization Code + PKCE
- Reddit OAuth 2.0 Authorization Code

## Quick Start

1. Copy env file and fill values:

```bash
cp .env.example .env
```

2. Start Postgres (Docker):

```bash
docker compose up -d db
```

3. Install dependencies, migrate, run app:

```bash
npm install
npm run migrate
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173)

## Docker Compose (App + DB)

Run the full stack:

```bash
docker compose up --build
```

App is available on `http://localhost:5173`.

## Environment Variables

Required:

- `DATABASE_URL`
- `WORLD_APP_ID`
- `WORLD_ACTION` (set to `kin_link` in this project)
- `WORLD_API_KEY`
- `X_CLIENT_ID`
- `X_CLIENT_SECRET`
- `X_REDIRECT_URI`
- `X_SCOPES`
- `REDDIT_CLIENT_ID`
- `REDDIT_CLIENT_SECRET`
- `REDDIT_REDIRECT_URI`
- `REDDIT_SCOPES`
- `REDDIT_USER_AGENT`
- `REGISTRY_VERSION` (default `1`)
- `REGISTRY_REGEN_DEBOUNCE_SECONDS` (default `30`)

## World Developer Portal Setup

1. Create an app in World Developer Portal.
2. Configure action `kin_link` (or another string, but keep `WORLD_ACTION` identical).
3. Copy your App ID into `WORLD_APP_ID`.
4. Create/copy server API credential into `WORLD_API_KEY`.
5. Use `/verify` page to launch IDKit and submit proof.

Server verification endpoint:

- `POST /api/worldid/verify`
- Proxies proof payload to `https://developer.worldcoin.org/api/v2/verify/{app_id}`
- Session is created only when Cloud Verification succeeds.

## X Developer App Setup

1. Create an X app with OAuth 2.0 enabled.
2. Set callback URL to your local callback route:
   - `http://localhost:5173/api/oauth/x/callback`
3. Configure scopes in `X_SCOPES` (example: `tweet.read users.read offline.access`).
4. Add client credentials to env:
   - `X_CLIENT_ID`
   - `X_CLIENT_SECRET`

Flow endpoints:

- `GET /api/oauth/x/start`
- `GET /api/oauth/x/callback`
- `POST /api/oauth/x/unlink`

## Reddit App Setup

1. Create a Reddit app (`script` type recommended for server-side token exchange).
2. Set callback URL:
   - `http://localhost:5173/api/oauth/reddit/callback`
3. Configure scopes in `REDDIT_SCOPES` (minimum: `identity`).
4. Add credentials/env:
   - `REDDIT_CLIENT_ID`
   - `REDDIT_CLIENT_SECRET`
   - `REDDIT_REDIRECT_URI`
   - `REDDIT_USER_AGENT`

Flow endpoints:

- `GET /api/oauth/reddit/start`
- `GET /api/oauth/reddit/callback`
- `POST /api/oauth/reddit/unlink`

## Registry Endpoint

- `GET /kin/registry/x`
- `GET /kin/registry/reddit`

Response format:

```json
{
  "version": 1,
  "platform": "x",
  "generated_at": "2026-02-20T00:00:00Z",
  "hash_algo": "sha256",
  "namespace": "x:",
  "hashes": ["<lowercase_hex_sha256>"]
}
```

Hashing rules:

- X input: `x:<lowercase_handle>`
- Reddit input: `reddit:<lowercase_username>`
- digest: SHA-256 lowercase hex

Caching behavior:

- Supports `ETag` + `If-None-Match` (`304 Not Modified`)
- `Cache-Control: public, max-age=60, stale-while-revalidate=120`

Registry endpoints are intended for extension/backend consumption and are not fetched by the dashboard UI.

## Migrations

Apply migrations:

```bash
npm run migrate
```

Show migration status:

```bash
npm run migrate:status
```

## Tests

Run tests:

```bash
npm test
```

Included tests:

- Hashing correctness (`x:<handle>`)
- `/api/worldid/verify` bad payload rejection + mocked success
- OAuth callback state/TTL rejection behavior
- Registry schema output + ETag `304`

## Routes

Pages:

- `/`
- `/verify`
- `/dashboard`

API:

- `POST /api/worldid/verify`
- `GET /api/oauth/x/start`
- `GET /api/oauth/x/callback`
- `POST /api/oauth/x/unlink`
- `GET /kin/registry/x`
- `GET /api/oauth/reddit/start`
- `GET /api/oauth/reddit/callback`
- `POST /api/oauth/reddit/unlink`
- `GET /kin/registry/reddit`
