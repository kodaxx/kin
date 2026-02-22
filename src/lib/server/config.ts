import { config as loadDotenv } from 'dotenv';

loadDotenv();

const readRequired = (source: NodeJS.ProcessEnv, name: string): string => {
  const value = source[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
};

const readNumber = (source: NodeJS.ProcessEnv, name: string, fallback: number): number => {
  const raw = source[name];
  if (!raw || raw.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${name} must be a number`);
  }

  return parsed;
};

const readOptional = (source: NodeJS.ProcessEnv, name: string, fallback: string): string => {
  const value = source[name]?.trim();
  if (!value) {
    return fallback;
  }

  return value;
};

export const getDatabaseUrl = (source: NodeJS.ProcessEnv = process.env): string =>
  readRequired(source, 'DATABASE_URL');

export const getWorldConfig = (source: NodeJS.ProcessEnv = process.env): {
  appId: string;
  action: string;
  apiKey: string;
} => ({
  appId: readRequired(source, 'WORLD_APP_ID'),
  action: readRequired(source, 'WORLD_ACTION'),
  apiKey: readRequired(source, 'WORLD_API_KEY')
});

export const getXConfig = (source: NodeJS.ProcessEnv = process.env): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string;
} => ({
  clientId: readRequired(source, 'X_CLIENT_ID'),
  clientSecret: readRequired(source, 'X_CLIENT_SECRET'),
  redirectUri: readRequired(source, 'X_REDIRECT_URI'),
  scopes: readRequired(source, 'X_SCOPES')
});

export const getRedditConfig = (source: NodeJS.ProcessEnv = process.env): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string;
  userAgent: string;
} => ({
  clientId: readRequired(source, 'REDDIT_CLIENT_ID'),
  clientSecret: readRequired(source, 'REDDIT_CLIENT_SECRET'),
  redirectUri: readRequired(source, 'REDDIT_REDIRECT_URI'),
  scopes: readRequired(source, 'REDDIT_SCOPES'),
  userAgent: readOptional(source, 'REDDIT_USER_AGENT', 'kin-dashboard/0.1 by kin')
});

export const getRegistryConfig = (source: NodeJS.ProcessEnv = process.env): {
  version: number;
  debounceSeconds: number;
} => ({
  version: readNumber(source, 'REGISTRY_VERSION', 1),
  debounceSeconds: readNumber(source, 'REGISTRY_REGEN_DEBOUNCE_SECONDS', 30)
});
