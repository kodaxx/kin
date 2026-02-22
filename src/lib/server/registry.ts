import { getRegistryConfig } from '$lib/server/config';
import { REGISTRY_STALE_MS } from '$lib/server/constants';
import { sha256Hex } from '$lib/server/crypto';
import {
  getLatestRegistrySnapshot,
  insertRegistrySnapshot,
  listActiveIdentityHashes,
  type SocialPlatform,
  type RegistrySnapshot
} from '$lib/server/repositories';

export type RegistryPayload = {
  version: number;
  platform: SocialPlatform;
  generated_at: string;
  hash_algo: 'sha256';
  namespace: `${SocialPlatform}:`;
  hashes: string[];
};

const timers = new Map<string, NodeJS.Timeout>();
const isoNoMs = (date: Date): string => date.toISOString().replace(/\.\d{3}Z$/, 'Z');
const namespaceForPlatform = (platform: SocialPlatform): `${SocialPlatform}:` =>
  `${platform}:` as `${SocialPlatform}:`;

const etagForPayload = (payload: RegistryPayload): string => `"${sha256Hex(JSON.stringify(payload))}"`;

const snapshotToPayload = (snapshot: RegistrySnapshot): RegistryPayload =>
  snapshot.payloadJson as RegistryPayload;

export const regenerateRegistrySnapshot = async (platform: SocialPlatform): Promise<RegistrySnapshot> => {
  const registryConfig = getRegistryConfig();
  const hashes = await listActiveIdentityHashes(platform);
  const generatedAt = new Date();

  const payload: RegistryPayload = {
    version: registryConfig.version,
    platform,
    generated_at: isoNoMs(generatedAt),
    hash_algo: 'sha256',
    namespace: namespaceForPlatform(platform),
    hashes
  };

  const etag = etagForPayload(payload);
  return insertRegistrySnapshot({
    platform,
    version: registryConfig.version,
    generatedAt,
    etag,
    hashCount: hashes.length,
    payloadJson: payload
  });
};

const needsRefresh = (snapshot: RegistrySnapshot | null): boolean => {
  if (!snapshot) {
    return true;
  }

  const ageMs = Date.now() - snapshot.generatedAt.getTime();
  return ageMs > REGISTRY_STALE_MS;
};

export const getFreshRegistrySnapshot = async (platform: SocialPlatform): Promise<RegistrySnapshot> => {
  const latest = await getLatestRegistrySnapshot(platform);
  if (needsRefresh(latest)) {
    return regenerateRegistrySnapshot(platform);
  }

  return latest as RegistrySnapshot;
};

export const scheduleRegistryRegeneration = (platform: SocialPlatform): void => {
  if (timers.has(platform)) {
    return;
  }

  const delayMs = Math.max(0, getRegistryConfig().debounceSeconds) * 1000;
  const timer = setTimeout(() => {
    regenerateRegistrySnapshot(platform)
      .catch((error) => {
        console.error('registry regeneration failed', error);
      })
      .finally(() => {
        timers.delete(platform);
      });
  }, delayMs);

  timers.set(platform, timer);
};

export const extractRegistryPayload = (snapshot: RegistrySnapshot): RegistryPayload =>
  snapshotToPayload(snapshot);
